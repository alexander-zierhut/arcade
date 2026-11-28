// tests/browser/prop-shot.js: renders one or more props of the winter scene for review (docs/amendments/winter.md, section 5).
//   node tests/browser/prop-shot.js src/art/winter/prop-hut.js [more files] [--out shot.png]
// Opens tests/browser/prop-shot.html in the system Chrome and writes a PNG (default docs/preview/winter-props.png): every
// prop the files registered, at three sizes and in every variant, on the night sky and the snow, with its box.
// Exits 1 when a prop throws, a file does not load, the console shows an error or a prop paints outside its box.
'use strict';
var fs = require('fs');
var path = require('path');
var url = require('url');
var chrome = require('./chrome.js');

var ROOT = path.resolve(__dirname, '..', '..');

async function main() {
  var args = process.argv.slice(2), out = path.join(ROOT, 'docs', 'preview', 'winter-props.png'), files = [], i;
  for (i = 0; i < args.length; i++) { if (args[i] === '--out') out = path.resolve(args[++i]); else files.push(args[i]); }
  if (!files.length) { console.error('usage: node tests/browser/prop-shot.js <prop.js> [more] [--out shot.png]'); process.exit(1); }
  files = files.map(function (f) { return path.relative(ROOT, path.resolve(f)).split(path.sep).join('/'); });
  files.forEach(function (f) { if (!fs.existsSync(path.join(ROOT, f))) { console.error('no such file: ' + f); process.exit(1); } });
  var browser, errors = [];
  try { browser = await chrome.launchChrome(); } catch (e) { console.error(e && e.message || e); process.exit(1); }
  try {
    var page = await browser.newPage({ viewport: { width: 1440, height: 500 }, deviceScaleFactor: 1 });
    page.on('console', function (m) { if (m.type() === 'error' || m.type() === 'warning') errors.push('[console ' + m.type() + '] ' + m.text()); });
    page.on('pageerror', function (e) { errors.push('[pageerror] ' + (e && e.message || e)); });
    await page.goto(url.pathToFileURL(path.join(__dirname, 'prop-shot.html')).href + '?files=' + encodeURIComponent(files.join(',')), { waitUntil: 'load' });
    await page.waitForSelector('body[data-done="1"]', { timeout: 20000 });
    var rep = await page.evaluate('window.REPORT');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await page.locator('#root').screenshot({ path: out });
    rep.errors.forEach(function (e) { errors.push(e); });
    rep.props.forEach(function (p) {
      if (p.error) { errors.push(p.name + ': ' + p.error); return; }
      console.log('prop "' + p.name + '": aspect ' + p.aspect + ', ' + p.variants + ' variant(s), ' + p.lights + ' light spots' + (p.ok ? '  (inside its box)' : ''));
      if (!p.ok) errors.push(p.name + ' paints outside its box (x 0..w, y -h..0): ' + p.outside + ' px');
    });
    console.log('wrote ' + out);
  } catch (e) { errors.push('shot failed: ' + (e && e.stack || e)); }
  finally { await browser.close(); }
  if (errors.length) { console.error('PROBLEMS (' + errors.length + '):\n  ' + errors.join('\n  ')); process.exit(1); }
}
main();
