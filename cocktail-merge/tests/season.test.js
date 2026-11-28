// The looks' seasons, the player's choice of look and the per-look collections in the save
// (docs/amendments/winter.md, section 4).
'use strict';
var assert = require('assert');
var season = require('../src/game/season.js');
var save = require('../src/game/save.js');
var config = require('../src/config.js');

test('season: winter runs 1 December to 15 January every year, and the first one from 28 November 2026', function () {
  var W = function (y, m, d) { return season.seasonal(y, m, d) === 'winter'; };
  assert.strictEqual(W(2026, 11, 27), false);
  assert.strictEqual(W(2026, 11, 28), true, 'the first winter starts early');
  assert.strictEqual(W(2026, 11, 30), true);
  assert.strictEqual(W(2026, 12, 1), true);
  assert.strictEqual(W(2026, 12, 31), true);
  assert.strictEqual(W(2027, 1, 1), true);
  assert.strictEqual(W(2027, 1, 15), true);
  assert.strictEqual(W(2027, 1, 16), false);
  assert.strictEqual(season.seasonal(2027, 7, 1), 'summer');
  assert.strictEqual(W(2027, 11, 28), false, 'only the first winter starts in November');
  assert.strictEqual(W(2027, 11, 30), false);
  assert.strictEqual(W(2027, 12, 1), true);
  assert.strictEqual(W(2031, 1, 15), true);
  assert.strictEqual(season.seasonal(NaN, 12, 24), 'summer');
  assert.strictEqual(season.seasonal(2026, 13, 1), 'summer');
  assert.strictEqual(season.inSeason('winter', 2026, 12, 24), true);
  assert.strictEqual(season.inSeason('winter', 2027, 7, 1), false);
  assert.strictEqual(season.inSeason('easter', 2027, 4, 1), false, 'a look that does not exist is never in season');
});

test('season: a winter is one period across New Year, the months after it another', function () {
  assert.strictEqual(season.period(2026, 11, 27), 'summer2026-0115');
  assert.strictEqual(season.period(2026, 11, 28), 'winter2026');
  assert.strictEqual(season.period(2026, 12, 24), 'winter2026');
  assert.strictEqual(season.period(2027, 1, 15), 'winter2026');
  assert.strictEqual(season.period(2027, 1, 16), 'summer2027-0115');
  assert.strictEqual(season.period(2027, 11, 30), 'summer2027-0115');
  assert.strictEqual(season.period(2027, 12, 1), 'winter2027');
  assert.strictEqual(season.period(2028, 1, 1), 'winter2027');
});

test('season: a choice holds for the period it was made in, then the season decides again', function () {
  assert.strictEqual(season.current(null, 2026, 12, 24), 'winter');
  assert.strictEqual(season.current(null, 2027, 7, 1), 'summer');
  var off = season.choose('summer', 2026, 12, 24);                  // "no winter, please" at Christmas
  assert.deepStrictEqual(off, { look: 'summer', p: 'winter2026' });
  assert.strictEqual(season.current(off, 2026, 12, 25), 'summer');
  assert.strictEqual(season.current(off, 2027, 1, 15), 'summer', 'the same winter, after New Year');
  assert.strictEqual(season.current(off, 2027, 1, 16), 'summer', 'summer anyway');
  assert.strictEqual(season.current(off, 2027, 12, 1), 'winter', 'the next winter starts on again');
  var on = season.choose('winter', 2027, 7, 1);                     // winter in July
  assert.deepStrictEqual(on, { look: 'winter', p: 'summer2027-0115' });
  assert.strictEqual(season.current(on, 2027, 11, 30), 'winter');
  assert.strictEqual(season.current(on, 2027, 12, 1), 'winter', 'winter anyway');
  assert.strictEqual(season.current(on, 2028, 1, 16), 'summer', 'the next summer starts off again');
  assert.strictEqual(season.choose('winter', 2026, 12, 24), null, 'choosing what the season does anyway stores nothing');
  assert.strictEqual(season.choose('summer', 2027, 7, 1), null);
  assert.strictEqual(season.choose('easter', 2027, 7, 1), null, 'an unknown look cannot be chosen');
});

test('season: a broken stored choice is ignored', function () {
  [undefined, 5, 'on', {}, { look: 5, p: 'winter2026' }, { look: 'winter' }, { look: 'easter', p: 'winter2026' }, { look: 'winter', p: 'w' },
    { on: true, p: 'w2026' }].forEach(function (c) {
    assert.strictEqual(season.normalizeChoice(c), null);
    assert.strictEqual(season.current(c, 2027, 7, 1), 'summer');
  });
  assert.deepStrictEqual(season.normalizeChoice({ look: 'summer', p: 'winter2026', junk: 1 }), { look: 'summer', p: 'winter2026' });
});

test('save: every special look has its own collection and wins, and the chosen look is a setting', function () {
  var s = save.normalizeSave({ discovered: 7, looks: { winter: { found: 24, wins: 2 }, bogus: { found: 1023 } }, look: { look: 'summer', p: 'winter2026' } });
  assert.strictEqual(s.discovered, 7);
  assert.deepStrictEqual(s.looks, { winter: { found: 24, wins: 2 } }, 'only the looks of config.LOOKS are kept');
  assert.deepStrictEqual(s.look, { look: 'summer', p: 'winter2026' });
  assert.deepStrictEqual(save.normalizeSave({ discovered: 7 }).looks, { winter: { found: 0, wins: 0 } }, 'a save from before 1.3.0 has an empty winter collection');
  assert.strictEqual(save.normalizeSave({ looks: { winter: { found: -1, wins: 'x' } } }).looks.winter.found, 0);
  assert.strictEqual(save.normalizeSave({ looks: { winter: { found: 1e9 } } }).looks.winter.found, (1e9 >>> 0) & 0x3FF);
  assert.strictEqual(save.normalizeSave({ look: 'winter' }).look, null);
  var m = save.mergeSave({ discovered: 1, looks: { winter: { found: 2, wins: 5 } }, look: { look: 'winter', p: 'summer2027-0115' } },
    { discovered: 4, looks: { winter: { found: 8, wins: 3 } }, look: null });
  assert.strictEqual(m.discovered, 5);
  assert.deepStrictEqual(m.looks.winter, { found: 10, wins: 5 }, 'collections are ORed and wins take the max, per look');
  assert.strictEqual(m.look, null, 'the chosen look takes the newer value, like every setting');
});

test('config: every special look names and colours every tier, and no two of its drinks share a colour', function () {
  assert.ok(config.LOOKS.length >= 1);
  config.LOOKS.forEach(function (L) {
    var seen = {};
    assert.ok(/^[a-z]+$/.test(L.key) && L.key !== 'summer', 'a look key is lower-case letters and not the base look');
    assert.ok(L.SEASON && L.SEASON.FROM.length === 2 && L.SEASON.TO.length === 2 && L.LABEL && L.TEXT && L.TEXT.collection);
    assert.strictEqual(L.TIERS.length, config.TIERS.length);
    for (var t = 1; t < L.TIERS.length; t++) {
      assert.ok(L.TIERS[t].name && L.TIERS[t].name !== config.TIERS[t].name, L.key + ' tier ' + t + ' has its own name');
      assert.ok(/^#[0-9A-F]{6}$/.test(L.TIERS[t].color), L.key + ' tier ' + t + ' colour');
      assert.ok(!seen[L.TIERS[t].color], 'colour ' + L.TIERS[t].color + ' is used twice'); seen[L.TIERS[t].color] = true;
    }
  });
  assert.ok(config.LOOKS_KEY.indexOf(config.STORAGE_KEY) === 0, 'the looks are stored under the game\'s prefix');
});
