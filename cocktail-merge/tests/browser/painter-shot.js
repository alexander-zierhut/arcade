// tests/browser/painter-shot.js: renders one or more winter painters for review (docs/amendments/winter.md).
//   node tests/browser/painter-shot.js src/art/winter/tier3-gluehwein.js [more files] [--out shot.png]
// Opens tests/browser/painter-shot.html in the system Chrome and writes a PNG (default docs/preview/winter-drinks.png):
// every painter the files registered, on the snow table, in front of the night scene, as icons and as a silhouette.
// Prints one line per painter with what it uses of its sprite bounds. Exits 1 when a painter throws, a file does not
// load, the console shows an error or something is painted outside the bounds. A review tool, never needed to play.
'use strict';
var fs = require('fs');
var path = require('path');
var url = require('url');
var chrome = require('./chrome.js');

var ROOT = path.resolve(__dirname, '..', '..');

async function main() {
  var args = process.argv.slice(2), out = path.join(ROOT, 'docs', 'preview', 'winter-drinks.png'), files = [], i;
  for (i = 0; i < args.length; i++) { if (args[i] === '--out') out = path.resolve(args[++i]); else files.push(args[i]); }
  if (!files.length) { console.error('usage: node tests/browser/painter-shot.js <painter.js> [more] [--out shot.png]'); process.exit(1); }
  files = files.map(function (f) { return path.relative(ROOT, path.resolve(f)).split(path.sep).join('/'); });
  files.forEach(function (f) { if (!fs.existsSync(path.join(ROOT, f))) { console.error('no such file: ' + f); process.exit(1); } });
  var browser, errors = [];
  try { browser = await chrome.launchChrome(); } catch (e) { console.error(e && e.message || e); process.exit(1); }
  try {
    var page = await browser.newPage({ viewport: { width: 1500, height: 700 }, deviceScaleFactor: 1 });
    page.on('console', function (m) { if (m.type() === 'error' || m.type() === 'warning') errors.push('[console ' + m.type() + '] ' + m.text()); });
    page.on('pageerror', function (e) { errors.push('[pageerror] ' + (e && e.message || e)); });
    await page.goto(url.pathToFileURL(path.join(__dirname, 'painter-shot.html')).href + '?files=' + encodeURIComponent(files.join(',')), { waitUntil: 'load' });
    await page.waitForSelector('body[data-done="1"]', { timeout: 20000 });
    var rep = await page.evaluate('window.REPORT');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await page.locator('#root').screenshot({ path: out });
    rep.errors.forEach(function (e) { errors.push(e); });
    rep.painters.forEach(function (p) {
      if (p.error) { errors.push('tier ' + p.tier + ': ' + p.error); return; }
      console.log('tier ' + p.tier + ' "' + p.name + '" key ' + p.key + ' top ' + p.top + ': uses top ' + p.extent.top + ', bottom ' + p.extent.bottom +
        ', left ' + p.extent.left + ', right ' + p.extent.right + (p.ok ? '  (inside the bounds: x -1.45..1.45, y -top..0.6)' : ''));
      if (!p.ok) errors.push('tier ' + p.tier + ' paints outside its bounds by ' + JSON.stringify(p.outside) + ' R (raise `top`, or move the art)');
    });
    console.log('wrote ' + out);
  } catch (e) { errors.push('shot failed: ' + (e && e.stack || e)); }
  finally { await browser.close(); }
  if (errors.length) { console.error('PROBLEMS (' + errors.length + '):\n  ' + errors.join('\n  ')); process.exit(1); }
}
main();
