// Everything the app remembers, kept in this browser's localStorage.
// Values are read again before each change so two open tabs don't undo each other.

const PREFIX = 'word-review:';
const unsaved = new Map(); // holds values the browser refused to store
let onSaveError = () => {};

export const whenSaveFails = (fn) => { onSaveError = fn; };

function read(key, fallback) {
  if (unsaved.has(key)) return unsaved.get(key);
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    unsaved.delete(key);
  } catch {
    unsaved.set(key, value);
    onSaveError();
  }
}

export const getUploads = () => read('lists', []);
export const addUpload = (list) => write('lists', [...getUploads(), list]);
export const removeUpload = (id) => write('lists', getUploads().filter((l) => l.id !== id));

export const getSession = (listId) => read('sessions', {})[listId] ?? null;
export function saveSession(listId, session) {
  const sessions = read('sessions', {});
  if (session) sessions[listId] = session;
  else delete sessions[listId];
  write('sessions', sessions);
}

// `names` keeps the name of each reviewed list, so history still reads well
// after a list is deleted. Log entries are stored as short arrays to save space.
const EMPTY = { names: {}, log: [] };
export function getHistory() {
  const { names, log } = read('history', EMPTY);
  return { names, log: log.map(([time, list, word, knew]) => ({ time, list, word, knew: knew === 1 })) };
}
export function recordReview(list, word, knew) {
  const { names, log } = read('history', EMPTY);
  write('history', {
    names: { ...names, [list.id]: list.name },
    log: [...log, [Date.now(), list.id, word, knew ? 1 : 0]],
  });
}
export const exportHistory = () => read('history', EMPTY);
export const replaceHistory = (history) => write('history', history);
export const clearHistory = () => write('history', EMPTY);
