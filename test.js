// Run with: node test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const read = (file) => fs.readFileSync(__dirname + '/' + file, 'utf8');
const { GAME, LANG, serialize, parseSave, count, percent, fill, guideUrl } = vm.runInThisContext(
  '(() => {' + ['data/tooie.js', 'lang/en.js', 'app.js'].map(read).join('\n') +
  '\nreturn { GAME, LANG, serialize, parseSave, count, percent, fill, guideUrl }; })()');

// Data
const ids = GAME.items.map((i) => i.id);
assert.equal(new Set(ids).size, ids.length, 'duplicate IDs');
for (const i of GAME.items) {
  assert.ok(GAME.worlds.includes(i.world) && GAME.categories.includes(i.category), i.id);
}
const totals = {};
for (const c of GAME.categories) totals[c] = count(GAME.items.filter((i) => i.category === c), new Set()).total;
assert.deepEqual(totals, {
  jiggy: 90, note: 900, jinjo: 45, glowbo: 18, page: 25, honeycomb: 25, quest: 60, move: 27,
  humba: 10, mumbo: 9, silo: 7, world: 9, boss: 13, game: 17, item: 14,
});
for (const w of GAME.worlds.filter((w) => !['sm', 'ck'].includes(w))) {
  assert.equal(count(GAME.items.filter((i) => i.world === w && i.category === 'note'), new Set()).total, 100, w + ' notes');
}

// Text: nothing missing, nothing left over
assert.deepEqual(Object.keys(LANG.items).sort(), [...ids].sort());
for (const [id, text] of Object.entries(LANG.items)) assert.ok(text.length === 2 && text[0] && text[1], id);
assert.deepEqual(Object.keys(LANG.worlds), GAME.worlds);
assert.deepEqual(Object.keys(GAME.guides), GAME.worlds);
assert.deepEqual(Object.keys(LANG.categories), GAME.categories);
for (const [, key] of read('index.html').matchAll(/data-(?:text|label|alt)="(\w+)"/g)) assert.ok(LANG.ui[key], key);
for (const [, key] of read('app.js').matchAll(/\bT\.(\w+)/g)) assert.ok(LANG.ui[key], key);

// Artwork: every category and world has its pictures
for (const c of GAME.categories) assert.ok(fs.existsSync(__dirname + '/img/icons/' + c + '.webp'), c);
for (const w of GAME.worlds) {
  for (const dir of ['worlds', 'backgrounds', ...(w === 'sm' ? [] : ['titles'])]) {
    assert.ok(fs.existsSync(__dirname + '/img/' + dir + '/' + w + '.webp'), dir + '/' + w);
  }
}

// Saves
const done = new Set([ids[0], ids[5]]);
assert.deepEqual(parseSave(GAME, serialize(GAME, done)), [...done], 'round trip');
const good = { app: 'banjo-completionist', version: 1, game: 'tooie', done: [] };
for (const bad of ['', '{', 'null', '[]', '"x"', ...[
  { app: 'other' }, { version: 2 }, { game: 'kazooie' }, { done: 'x' }, { done: [1] }, { done: undefined },
].map((change) => JSON.stringify({ ...good, ...change }))]) {
  assert.throws(() => parseSave(GAME, bad), undefined, bad);
}

// Progress
assert.equal(percent(GAME.items, new Set()), 0);
assert.equal(percent(GAME.items, new Set(ids)), 100);
assert.equal(percent(GAME.items, new Set(ids.slice(1))), 99, 'never 100% early');
assert.equal(fill('{a}/{b}', { a: 1, b: 2 }), '1/2');

// Guide links
assert.equal(guideUrl('mt'), 'https://strategywiki.org/wiki/Banjo-Tooie/Mayahem_Temple');
assert.equal(guideUrl('mt', 'Mini-Sub, x'), guideUrl('mt') + '#:~:text=Mini%2DSub%2C%20x');
console.log('ok', ids.length, 'items');
