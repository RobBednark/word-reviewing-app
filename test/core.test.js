import test from 'node:test';
import assert from 'node:assert/strict';
import { startRound, currentWord, isRoundDone, answer, reconcile, parseList, decodeText, summarize } from '../js/core.js';
import { PRESETS } from '../js/presets.js';

const letters = [...'abcdefghij'];

test('every round shows each word exactly once before the next begins', () => {
  let session = null;
  for (let round = 1; round <= 50; round++) {
    session = startRound(letters, session);
    assert.equal(session.round, round);
    const seen = [];
    while (!isRoundDone(session)) {
      seen.push(currentWord(session));
      session = answer(session, true);
    }
    assert.deepEqual([...seen].sort(), letters);
  }
});

test('a round never opens with the word that ended the last one', () => {
  let session = startRound(['a', 'b']);
  for (let i = 0; i < 200; i++) {
    const next = startRound(['a', 'b'], session);
    assert.notEqual(next.queue[0], session.queue.at(-1));
    session = next;
  }
});

test('a one-word list works', () => {
  const first = startRound(['a']);
  assert.deepEqual(startRound(['a'], first).queue, ['a']);
});

test('every position is reachable for every word', () => {
  const firsts = new Set(Array.from({ length: 1000 }, () => startRound(letters).queue[0]));
  assert.equal(firsts.size, letters.length);
});

test('a saved round survives changes to its list', () => {
  const saved = { round: 3, queue: ['a', 'b', 'c', 'd'], results: [true, false] };
  assert.equal(reconcile(saved, ['d', 'c', 'b', 'a']), saved);
  const changed = reconcile(saved, ['b', 'c', 'd', 'e']);
  assert.equal(changed.round, 3);
  assert.deepEqual(changed.results, [false]);
  assert.equal(changed.queue[0], 'b');
  assert.deepEqual([...changed.queue].sort(), ['b', 'c', 'd', 'e']);
});

const pairs = (text) => parseList(text).map(({ word, meaning }) => [word, meaning]);

test('parses common list formats', () => {
  const expected = [['hola', 'hello, hi'], ['pan', 'bread']];
  assert.deepEqual(pairs('hola\thello, hi\npan\tbread'), expected);
  assert.deepEqual(pairs('hola - hello, hi\npan - bread'), expected);
  assert.deepEqual(pairs('hola;hello, hi\r\npan;bread\r\n'), expected);
  assert.deepEqual(pairs('hola: hello, hi\npan: bread'), expected);
  assert.deepEqual(pairs('hola,hello, hi\npan,bread'), expected);
  assert.deepEqual(pairs('\uFEFFWord,Definition\n"hola","hello, hi"\n"pan","bread"\n'), expected);
});

test('parses quoted CSV fields', () => {
  assert.deepEqual(pairs('"a, b","say ""hi""\nnow"\nc,d'), [['a, b', 'say "hi"\nnow'], ['c', 'd']]);
});

test('parses plain word lists', () => {
  assert.deepEqual(pairs('one\n\ntwo\n  three  \nwell-known'), [['one', ''], ['two', ''], ['three', ''], ['well-known', '']]);
  assert.deepEqual(pairs(''), []);
});

test('merges repeated words', () => {
  assert.deepEqual(pairs('bank,river edge\nbank,money place\nbank,river edge\ncat,animal'), [
    ['bank', 'river edge; money place'], ['cat', 'animal']]);
});

test('decodes files saved by spreadsheet programs', () => {
  assert.equal(decodeText(new TextEncoder().encode('año').buffer), 'año');
  assert.equal(decodeText(Uint8Array.from([0x61, 0xf1, 0x6f]).buffer), 'año');
  assert.equal(decodeText(Uint8Array.from([0xff, 0xfe, 0x61, 0, 0xf1, 0, 0x6f, 0]).buffer), 'año');
});

test('summarizes history per word, newest first', () => {
  const log = [
    { time: 1, list: 'x', word: 'a', knew: false },
    { time: 2, list: 'x', word: 'b', knew: true },
    { time: 3, list: 'x', word: 'a', knew: true },
    { time: 4, list: 'y', word: 'a', knew: false },
  ];
  assert.deepEqual(summarize(log, 'x'), [
    { list: 'x', word: 'a', seen: 2, knew: 1, last: 3, lastKnew: true },
    { list: 'x', word: 'b', seen: 1, knew: 1, last: 2, lastKnew: true },
  ]);
  assert.equal(summarize(log).length, 3);
});

test('preset lists are complete', () => {
  assert.equal(new Set(PRESETS.map((p) => p.id)).size, PRESETS.length);
  for (const { name, words } of PRESETS) {
    assert.ok(words.length >= 30, name);
    for (const { word, meaning } of words) {
      assert.ok(meaning, `${name}: ${word} has no meaning`);
      assert.ok(!meaning.includes('|'), `${name}: ${word}`);
    }
  }
});
