// Rounds and list parsing. Nothing here touches the page or browser storage.

export function shuffle(items, random = Math.random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// A session is one pass through a list. `queue` holds every word exactly once,
// and `results` holds true (knew it) or false (missed it) for the words
// answered so far, so the next word is always queue[results.length].
export function startRound(words, previous = null, random = Math.random) {
  const queue = shuffle(words, random);
  const lastSeen = previous?.queue.at(-1);
  // Don't open a round with the word that closed the one before it.
  if (queue.length > 1 && queue[0] === lastSeen) {
    const j = 1 + Math.floor(random() * (queue.length - 1));
    [queue[0], queue[j]] = [queue[j], queue[0]];
  }
  return { round: (previous?.round ?? 0) + 1, queue, results: [] };
}

export const currentWord = (session) => session.queue[session.results.length];
export const isRoundDone = (session) => session.results.length >= session.queue.length;
export const answer = (session, knew) => ({ ...session, results: [...session.results, knew] });

// Fit a saved session to a list whose words have changed since it was saved,
// which happens when a preset list is edited.
export function reconcile(session, words, random = Math.random) {
  const wanted = new Set(words);
  const queued = new Set(session.queue);
  const added = words.filter((w) => !queued.has(w));
  if (!added.length && session.queue.every((w) => wanted.has(w))) return session;

  const done = session.queue
    .slice(0, session.results.length)
    .map((word, i) => ({ word, knew: session.results[i] }))
    .filter(({ word }) => wanted.has(word));
  const left = session.queue.slice(session.results.length).filter((w) => wanted.has(w));
  return {
    round: session.round,
    queue: [...done.map((d) => d.word), ...shuffle([...left, ...added], random)],
    results: done.map((d) => d.knew),
  };
}

const SEPARATORS = ['\t', '|', ' - ', ' – ', ' — ', '=', ':', ';', ','];
const HEADER_WORDS = /^(words?|terms?|front|vocabulary|vocab)$/i;
const HEADER_MEANINGS = /^(meanings?|definitions?|translations?|back|answers?)$/i;

// Each line votes for the separator that appears first in it. Returns null when
// most lines have none, meaning the file is a plain list of words.
function findSeparator(lines) {
  const votes = new Map();
  for (const line of lines) {
    const from = line.startsWith('"') ? Math.max(line.indexOf('"', 1), 0) : 0;
    let best = null;
    let bestAt = Infinity;
    for (const sep of SEPARATORS) {
      const at = line.indexOf(sep, from);
      if (at > 0 && at < bestAt) [best, bestAt] = [sep, at];
    }
    if (best) votes.set(best, (votes.get(best) ?? 0) + 1);
  }
  const total = [...votes.values()].reduce((a, b) => a + b, 0);
  if (total < lines.length / 2) return null;
  return [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

// CSV-style rows: quoted fields may hold separators, line breaks and "" quotes.
function parseRows(text, sep) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const endField = () => { row.push(field.trim()); field = ''; };
  const endRow = () => { endField(); rows.push(row); row = []; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') { field += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && !field.trim()) { quoted = true; field = ''; }
    else if (c === sep) endField();
    else if (c === '\n') endRow();
    else field += c;
  }
  endRow();
  return rows;
}

function splitOnce(line, sep) {
  const at = sep ? line.indexOf(sep) : -1;
  return at < 0 ? [line.trim()] : [line.slice(0, at).trim(), line.slice(at + sep.length).trim()];
}

// Turn the text of a file into [{ word, meaning }], one entry per word.
export function parseList(raw) {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const lines = text.split('\n').filter((l) => l.trim());
  const sep = findSeparator(lines);
  const rows = ['\t', ';', ','].includes(sep)
    ? parseRows(text, sep)
    : lines.map((line) => splitOnce(line, sep));

  if (rows.length && HEADER_WORDS.test(rows[0][0]) && (!rows[0][1] || HEADER_MEANINGS.test(rows[0][1]))) {
    rows.shift();
  }

  const meanings = new Map();
  for (const [word, ...rest] of rows) {
    if (!word) continue;
    const meaning = rest.filter(Boolean).join(', ');
    const known = meanings.get(word);
    if (!known) meanings.set(word, meaning);
    else if (meaning && !known.split('; ').includes(meaning)) meanings.set(word, `${known}; ${meaning}`);
  }
  return [...meanings].map(([word, meaning]) => ({ word, meaning }));
}

// Spreadsheet programs save text as UTF-16 or Windows-1252 as well as UTF-8.
export function decodeText(buffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

// Combine the review log into one row per word, most recently reviewed first.
export function summarize(log, listId = null) {
  const byWord = new Map();
  for (const { time, list, word, knew } of log) {
    if (listId && list !== listId) continue;
    const key = JSON.stringify([list, word]);
    const row = byWord.get(key) ?? { list, word, seen: 0, knew: 0, last: 0, lastKnew: false };
    row.seen++;
    if (knew) row.knew++;
    if (time >= row.last) { row.last = time; row.lastKnew = knew; }
    byWord.set(key, row);
  }
  return [...byWord.values()].sort((a, b) => b.last - a.last);
}
