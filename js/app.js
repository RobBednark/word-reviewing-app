import * as core from './core.js';
import * as store from './store.js';
import { PRESETS } from './presets.js';

const view = document.getElementById('view');
const toast = document.getElementById('toast');

// Build an element. Text always goes in as text, never as HTML, because words
// and list names come from files.
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === false || value == null) continue;
    if (name.startsWith('on')) el.addEventListener(name.slice(2), value);
    else el.setAttribute(name, value === true ? '' : value);
  }
  el.append(...children.flat().filter((c) => c != null && c !== false));
  return el;
}

const plural = (n, noun) => `${n.toLocaleString()} ${noun}${n === 1 ? '' : 's'}`;
const allLists = () => [...PRESETS, ...store.getUploads()];
const link = (page, id) => `#/${page}/${encodeURIComponent(id)}`;

function loadSession(list) {
  const saved = store.getSession(list.id);
  return saved && core.reconcile(saved, list.words.map((w) => w.word));
}

let toastTimer;
function showUndo(message, undo) {
  clearTimeout(toastTimer);
  const close = () => toast.replaceChildren();
  toast.replaceChildren(message, h('button', { type: 'button', onclick: () => { close(); undo(); render(); } }, 'Undo'));
  toastTimer = setTimeout(close, 10000);
}

function ticks(session, showCurrent = false) {
  const { queue, results } = session;
  return h('div', { class: queue.length > 100 ? 'ticks dense' : 'ticks', 'aria-hidden': 'true' },
    queue.map((_, i) => {
      if (i < results.length) return h('i', { class: results[i] ? 't-knew' : 't-missed' });
      return h('i', { class: showCurrent && i === results.length && 't-now' });
    }));
}

// Lists

function listRow(list, uploaded) {
  const session = loadSession(list);
  const underway = session && !core.isRoundDone(session);
  const status = !session ? plural(list.words.length, 'word')
    : underway ? `Round ${session.round}, ${session.results.length} of ${session.queue.length} words reviewed`
      : `Round ${session.round} finished`;
  return h('li', {},
    h('div', { class: 'info' },
      h('h3', {}, list.name),
      list.about && h('p', { class: 'soft' }, list.about),
      h('p', { class: 'soft' }, status),
      session && ticks(session)),
    h('div', { class: 'actions' },
      uploaded && h('button', { type: 'button', class: 'quiet', 'aria-label': `Delete ${list.name}`, onclick: () => deleteList(list) }, 'Delete'),
      h('a', { class: 'button', href: link('review', list.id), 'aria-label': `${session ? 'Continue' : 'Start'} ${list.name}` }, session ? 'Continue' : 'Start')));
}

function deleteList(list) {
  const session = store.getSession(list.id);
  store.removeUpload(list.id);
  store.saveSession(list.id, null);
  render();
  showUndo(`Deleted "${list.name}".`, () => {
    store.addUpload(list);
    if (session) store.saveSession(list.id, session);
  });
}

function listsPage() {
  const uploads = store.getUploads();
  return [
    h('div', { class: 'heading' },
      h('h1', {}, 'Pick a list to review'),
      h('a', { class: 'button primary', href: '#/add' }, 'Add your own list')),
    uploads.length > 0 && [h('h2', {}, 'Your lists'), h('ul', { class: 'lists' }, uploads.map((l) => listRow(l, true)))],
    h('h2', {}, 'Preset lists'),
    h('ul', { class: 'lists' }, PRESETS.map((l) => listRow(l, false))),
  ];
}

// Review

let revealed = null; // the word whose meaning is showing

function reviewPage(id) {
  const list = allLists().find((l) => l.id === id);
  if (!list) return missingPage('That list is no longer here.');

  let session = loadSession(list);
  if (!session) {
    session = core.startRound(list.words.map((w) => w.word));
    store.saveSession(id, session);
  }
  if (core.isRoundDone(session)) return roundDonePage(list, session);

  const word = core.currentWord(session);
  const { meaning } = list.words.find((w) => w.word === word);
  const open = !meaning || revealed === word;

  const grade = (knew) => {
    // Another tab may have moved this list on; if so, just show where it is now.
    const latest = loadSession(list);
    if (latest && !core.isRoundDone(latest) && latest.round === session.round && core.currentWord(latest) === word) {
      store.recordReview(list, word, knew);
      store.saveSession(id, core.answer(latest, knew));
    }
    revealed = null;
    render();
    (view.querySelector('.face') ?? view).focus();
  };
  const reveal = () => {
    revealed = word;
    render();
    view.querySelector('.face').focus();
  };

  return [
    h('div', { class: 'heading' },
      h('h1', {}, list.name),
      h('span', { class: 'soft' }, `Round ${session.round}, word ${session.results.length + 1} of ${session.queue.length}`)),
    ticks(session, true),
    h('div', { class: 'face', tabindex: '-1' },
      h('p', { class: 'word' }, word),
      open && meaning && h('p', { class: 'meaning' }, meaning)),
    h('div', { class: 'choices' }, open
      ? [
        h('button', { type: 'button', class: 'missed', 'data-key': 'missed', onclick: () => grade(false) }, 'Missed it ', h('kbd', {}, '1')),
        h('button', { type: 'button', class: 'knew', 'data-key': 'knew', onclick: () => grade(true) }, 'Knew it ', h('kbd', {}, '2')),
      ]
      : h('button', { type: 'button', class: 'primary', 'data-key': 'reveal', onclick: reveal }, 'Show meaning ', h('kbd', {}, 'Space'))),
  ];
}

function roundDonePage(list, session) {
  const missed = session.queue.filter((_, i) => !session.results[i]);
  const total = session.queue.length;
  const next = () => {
    const latest = loadSession(list);
    if (latest && core.isRoundDone(latest)) {
      store.saveSession(list.id, core.startRound(list.words.map((w) => w.word), latest));
    }
    render();
    view.querySelector('.face')?.focus();
  };
  return [
    h('div', { class: 'heading' },
      h('h1', {}, `Round ${session.round} of ${list.name} is done`)),
    ticks(session),
    h('p', {}, missed.length
      ? `You reviewed all ${plural(total, 'word')} and knew ${total - missed.length}.`
      : `You reviewed all ${plural(total, 'word')} and knew every one.`),
    h('div', { class: 'form-actions' },
      h('button', { type: 'button', class: 'primary', 'data-key': 'next', onclick: next }, `Start round ${session.round + 1}`),
      h('a', { class: 'button', href: '#/' }, 'Pick another list')),
    missed.length > 0 && [
      h('h2', {}, 'Words you missed'),
      h('dl', { class: 'missed-words' }, missed.map((word) =>
        h('div', {}, h('dt', {}, word), h('dd', {}, list.words.find((w) => w.word === word).meaning)))),
    ],
  ];
}

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const action = { ' ': 'reveal', Enter: 'reveal', 1: 'missed', 2: 'knew' }[e.key];
  // Space and Enter already press whichever button or link has focus.
  if (!action || (action === 'reveal' && e.target.closest('a, button'))) return;
  const button = view.querySelector(`[data-key="${action}"]`);
  if (!button) return;
  e.preventDefault();
  button.click();
});

// Add a list

function addPage() {
  const name = h('input', { id: 'name', type: 'text', maxlength: '80', autocomplete: 'off' });
  const file = h('input', { id: 'file', type: 'file', accept: '.txt,.csv,.tsv,text/plain,text/csv,text/tab-separated-values' });
  const text = h('textarea', { id: 'text', spellcheck: 'false', 'aria-describedby': 'format', placeholder: 'ephemeral, lasting a very short time' });
  const preview = h('div', { 'aria-live': 'polite' });
  const save = h('button', { type: 'submit', class: 'primary', disabled: true }, 'Save list');
  let words = [];

  const update = () => {
    words = core.parseList(text.value);
    save.disabled = words.length === 0;
    if (!words.length) return preview.replaceChildren();
    const bare = words.filter((w) => !w.meaning).length;
    preview.replaceChildren(
      h('h2', {}, `${plural(words.length, 'word')} found`),
      h('p', { class: 'soft' }, bare === words.length ? 'None have a meaning, so you will see just the word.'
        : bare ? `${plural(bare, 'word')} without a meaning.` : 'Check that the words and meanings are split correctly.'),
      h('dl', { class: 'missed-words' }, words.slice(0, 5).map((w) =>
        h('div', {}, h('dt', {}, w.word), h('dd', {}, w.meaning)))),
      words.length > 5 ? h('p', { class: 'soft' }, `And ${words.length - 5} more.`) : '');
  };

  file.addEventListener('change', async () => {
    const chosen = file.files[0];
    if (!chosen) return;
    const content = core.decodeText(await chosen.arrayBuffer());
    if (content.includes('\0')) {
      text.value = '';
      update();
      preview.replaceChildren(h('p', { class: 'missed' }, `${chosen.name} isn't a text file. If it's a spreadsheet, save it as CSV and choose that file.`));
      return;
    }
    text.value = content;
    if (!name.value.trim()) name.value = chosen.name.replace(/\.[^.]+$/, '');
    update();
  });
  text.addEventListener('input', update);

  const submit = (e) => {
    e.preventDefault();
    if (!words.length) return;
    store.addUpload({ id: `my-${Date.now().toString(36)}`, name: name.value.trim() || 'My list', words });
    location.hash = '#/';
  };

  return [
    h('h1', {}, 'Add your own list'),
    h('form', { onsubmit: submit },
      h('label', { for: 'file' }, 'Choose a text or CSV file'), file,
      h('label', { for: 'text' }, 'Or type or paste the words'), text,
      h('p', { id: 'format', class: 'soft' }, 'Put one word on each line. To add a meaning, put it after a comma, tab, colon or spaced dash.'),
      h('label', { for: 'name' }, 'List name'), name,
      preview,
      h('div', { class: 'form-actions' }, save, h('a', { class: 'button quiet', href: '#/' }, 'Cancel'))),
  ];
}

// History

let historyList = '';
let historyRows = 100;

function historyPage() {
  const { names, log } = store.getHistory();
  if (!log.length) {
    return [
      h('div', { class: 'heading' }, h('h1', {}, 'History')),
      h('p', { class: 'empty' }, 'Words you review will show up here. ', h('a', { href: '#/' }, 'Pick a list to start.')),
    ];
  }
  if (!names[historyList]) historyList = '';
  const rows = core.summarize(log, historyList || null);
  const reviews = rows.reduce((n, r) => n + r.seen, 0);
  const when = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

  const filter = h('select', { 'aria-label': 'Show words from', onchange: (e) => { historyList = e.target.value; historyRows = 100; render(); view.querySelector('select').focus(); } },
    h('option', { value: '' }, 'All lists'),
    Object.entries(names).map(([id, name]) => h('option', { value: id, selected: id === historyList }, name)));

  const clear = () => {
    const backup = store.exportHistory();
    store.clearHistory();
    render();
    showUndo('Cleared your history.', () => store.replaceHistory(backup));
  };

  return [
    h('div', { class: 'heading' },
      h('div', {}, h('h1', {}, 'History'),
        h('p', { class: 'soft' }, `${plural(rows.length, 'word')} reviewed, ${plural(reviews, 'review')} in all`)),
      filter),
    h('div', { class: 'scroll' }, h('table', {},
      h('thead', {}, h('tr', {}, ['Word', 'Last answer', 'Knew it', 'Last reviewed', 'List'].map((t) => h('th', { scope: 'col' }, t)))),
      h('tbody', {}, rows.slice(0, historyRows).map((r) => h('tr', {},
        h('td', {}, r.word),
        h('td', { class: r.lastKnew ? 'knew' : 'missed' }, r.lastKnew ? 'Knew' : 'Missed'),
        h('td', {}, `${r.knew} of ${r.seen}`),
        h('td', { class: 'when' }, when.format(r.last)),
        h('td', { class: 'soft' }, names[r.list])))))),
    h('div', { class: 'after-table' },
      h('button', { type: 'button', class: 'quiet', onclick: clear }, 'Clear history'),
      rows.length > historyRows && h('button', { type: 'button', onclick: () => { historyRows += 200; render(); } }, 'Show more')),
  ];
}

function missingPage(message) {
  return [h('h1', {}, message), h('p', {}, h('a', { href: '#/' }, 'See all lists'))];
}

// Navigation

const PAGES = { '': listsPage, review: reviewPage, add: addPage, history: historyPage };

function route() {
  const [page = '', id = ''] = location.hash.replace(/^#\/?/, '').split('/');
  return { page, id: decodeURIComponent(id) };
}

function render() {
  const { page, id } = route();
  const content = PAGES[page] ? PAGES[page](id) : missingPage("That page doesn't exist.");
  view.replaceChildren(...content.flat().filter(Boolean));
  for (const a of document.querySelectorAll('nav a')) {
    const current = a.hash === (page === 'history' ? '#/history' : '#/');
    if (current) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
}

addEventListener('hashchange', () => {
  revealed = null;
  render();
  view.focus();
  scrollTo(0, 0);
});
// Another tab changed something. The add page is left alone so typing isn't lost.
addEventListener('storage', () => { if (route().page !== 'add') render(); });
store.whenSaveFails(() => { document.getElementById('warning').hidden = false; });
render();
