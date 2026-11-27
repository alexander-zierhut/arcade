// scripts/pool-to-plan.mjs: turns a pool of scripts/gen-pool.mjs into a plan file and its level file (dev only).
//   node scripts/pool-to-plan.mjs --pool .pool/501-750.jsonl --range 501-750
// The pool holds more certified levels than the range needs. Kept are the ones neither the tapping bot nor the limited
// planner ever won, the hardest of them by grip (generator.grip, the structural score that orders Alex's rated codes),
// and they are numbered by grip: the range starts with its mildest level and ends with its hardest.
// Written: scripts/level-plans/<range>.json (id, tier, allow, layout, seed, note) and the level file of that range
// (FILES of scripts/gen-levels.mjs). `node scripts/gen-levels.mjs --range <range>` rebuilds the same levels from the plan.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { FILES, levelsText, writeIfChanged, planText } from './gen-levels.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name) => { const i = process.argv.indexOf('--' + name); return i >= 0 ? process.argv[i + 1] : null; };
const pool = arg('pool'), range = (arg('range') || '').split('-').map(Number);
const file = FILES.find((f) => f.from === range[0] && f.to === range[1]);
if (!pool || !file) { console.log('usage: --pool <file.jsonl> --range <from-to> (a range of FILES in scripts/gen-levels.mjs)'); process.exit(1); }

const rows = readFileSync(pool, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const seen = new Set();          // two table seeds can derive the same deal: one of them is enough
const fresh = (r) => { const k = JSON.stringify(r.level.boxes); if (seen.has(k)) return false; seen.add(k); return true; };
const good = rows.filter((r) => r.level && r.level.bot === 0 && r.level.planner === 0 && typeof r.level.grip === 'number').sort((a, b) => a.task - b.task).filter(fresh);
const need = file.to - file.from + 1;
console.log(rows.length + ' tasks in the pool, ' + rows.filter((r) => r.fail).length + ' failed, ' + good.length + ' different deals never won by bot or planner, ' + need + ' needed');
if (good.length < need) { console.log('not enough levels'); process.exit(1); }
const kept = good.sort((a, b) => b.level.grip - a.level.grip || a.task - b.task).slice(0, need).reverse();
const plan = [], levels = [];
kept.forEach((r, i) => {
  const id = file.from + i;
  plan.push({ id, tier: r.level.tier, allow: [], layout: r.layout, seed: r.seed, note: 'after hours: a tight deal, grip ' + r.level.grip });
  levels.push(Object.assign({}, r.level, { id }));
});
const grips = kept.map((r) => r.level.grip);
console.log('grip ' + grips[0] + ' to ' + grips[grips.length - 1] + ', median ' + grips[grips.length >> 1] + '; dropped ' + (good.length - need) + ' below ' + grips[0]);
writeIfChanged(join(root, 'scripts', 'level-plans', file.from + '-' + file.to + '.json'), planText(plan));
writeIfChanged(join(root, 'src', 'levels', file.name), levelsText(levels, file, new Date().toISOString().slice(0, 10)), true);
