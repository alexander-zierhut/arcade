// src/game/season.js: a part of CM.game. Pure: which look the game wears on a date (docs/amendments/winter.md, 4).
// The base look ('summer') is on unless a special look of config.LOOKS is in season: each has SEASON.FROM / TO
// ([month, day], every year; a season may wrap over New Year) and optionally FIRST ([year, month, day]: its first
// season begins early). A player can choose a look with the settings switches at any time; the choice holds for the
// PERIOD it was made in (this winter, or the months between two seasons) and is forgotten when a season starts or
// ends, so nobody stays on the beach in December because of a switch flipped in July.
// The calendar date comes in as numbers (year, month 1-12, day): this file never reads the clock.
(function (root, factory) {
  'use strict';
  var isNode = typeof module === 'object' && module && module.exports;
  var deps = isNode ? { config: require('../config.js') } : { config: root.CM.config };
  var api = factory(deps);
  if (isNode) module.exports = api;
  else { root.CM = root.CM || {}; root.CM.gameParts = root.CM.gameParts || {}; root.CM.gameParts.season = api; }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (deps) {
  'use strict';
  /* @pure-begin */
  var BASE = 'summer';
  var LOOKS = ((deps.config && deps.config.LOOKS) || []).filter(function (l) { return l && l.key && l.SEASON && l.SEASON.FROM && l.SEASON.TO; });

  function md(m, d) { return m * 100 + d; }
  function int(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n; }
  function valid(y, m, d) { return int(y) && int(m) && int(d) && m >= 1 && m <= 12 && d >= 1 && d <= 31; }
  function known(key) { return key === BASE || LOOKS.some(function (l) { return l.key === key; }); }

  /** A look's first season started early (SEASON.FIRST): the days from then to SEASON.FROM in that year. */
  function early(S, y, m, d) {
    var F = S.FIRST;
    return !!F && y === F[0] && md(m, d) >= md(F[1], F[2]) && md(m, d) < md(S.FROM[0], S.FROM[1]);
  }
  function within(S, y, m, d) {
    var v = md(m, d), a = md(S.FROM[0], S.FROM[1]), b = md(S.TO[0], S.TO[1]);
    return (a <= b ? (v >= a && v <= b) : (v >= a || v <= b)) || early(S, y, m, d);
  }
  /** seasonal(year, month, day) -> the key of the look that is in season (the first of LOOKS that is), else 'summer'. */
  function seasonal(y, m, d) {
    if (!valid(y, m, d)) return BASE;
    for (var i = 0; i < LOOKS.length; i++) if (within(LOOKS[i].SEASON, y, m, d)) return LOOKS[i].key;
    return BASE;
  }
  /** inSeason(key, year, month, day) -> is that special look's own season running? */
  function inSeason(key, y, m, d) {
    return valid(y, m, d) && LOOKS.some(function (l) { return l.key === key && within(l.SEASON, y, m, d); });
  }
  /**
   * period(year, month, day) -> an id for the stretch of the calendar the date lies in: 'winter2026' (the winter that
   * began in 2026, across New Year) while a look is in season, else 'summer2027-0115' (the months of 2027 after the
   * season that ended on 15 January; '-0000' before the year's first season end).
   */
  function period(y, m, d) {
    var key = seasonal(y, m, d), v = md(m, d), i, S, last = 0, e;
    if (!valid(y, m, d)) return BASE + '0';
    if (key !== BASE) {
      for (i = 0; i < LOOKS.length; i++) if (LOOKS[i].key === key) S = LOOKS[i].SEASON;
      return key + ((md(S.FROM[0], S.FROM[1]) > md(S.TO[0], S.TO[1]) && v <= md(S.TO[0], S.TO[1])) ? y - 1 : y);
    }
    for (i = 0; i < LOOKS.length; i++) { e = md(LOOKS[i].SEASON.TO[0], LOOKS[i].SEASON.TO[1]); if (e < v && e > last) last = e; }
    return BASE + y + '-' + ('000' + last).slice(-4);
  }
  /** A stored choice: {look: a known key, p: period id} or null. Anything else is null (the season decides). */
  function normalizeChoice(c) {
    if (!c || typeof c !== 'object' || typeof c.look !== 'string' || !known(c.look) || typeof c.p !== 'string' || !/^[a-z]+\d{1,4}(-\d{4})?$/.test(c.p)) return null;
    return { look: c.look, p: c.p };
  }
  /** current(choice, year, month, day) -> the look to wear: the player's choice while its period lasts, else the season's. */
  function current(choice, y, m, d) {
    var c = normalizeChoice(choice);
    if (c && c.p === period(y, m, d)) return c.look;
    return seasonal(y, m, d);
  }
  /** choose(look, year, month, day) -> the choice to store; null when it is what the season does anyway. */
  function choose(look, y, m, d) {
    if (!known(look) || look === seasonal(y, m, d)) return null;
    return { look: look, p: period(y, m, d) };
  }
  /* @pure-end */
  return { BASE: BASE, seasonal: seasonal, inSeason: inSeason, period: period, normalizeChoice: normalizeChoice, current: current, choose: choose };
});
