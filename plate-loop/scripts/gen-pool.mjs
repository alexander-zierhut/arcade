// scripts/gen-pool.mjs: builds table entries on every core (dev only). scripts/gen-levels.mjs runs one level after the
// other, which is fine for a range of easy levels and takes hours for the tight ones (two to three minutes each).
//   node scripts/gen-pool.mjs --id 501 --count 280 --seed 43800 --out pool.jsonl [--jobs 16]
// Every task is one table entry { id, seed, allow: [], layout } built exactly as gen-levels.mjs builds it (build() and
// problem() of that script, seed bumped up to BUMPS times), under the curve target of --id. The layouts alternate.
// One JSON line per finished task goes to --out: { task, seed, layout, ms, level } or { task, seed, layout, ms, fail }.
// The seed written is the one that worked, so build({ id, seed, layout }) reproduces the level. Finished tasks of an
// earlier run are skipped (the file is appended to), so a stopped run continues where it was.
// scripts/pool-to-plan.mjs turns the pool into a plan file and a level file.
import { fork } from 'node:child_process';
import { appendFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { availableParallelism } from 'node:os';

const BUMPS = 6, STEP = 37, LAYOUTS = ['counter', 'ring-2col'];
const arg = (name, dflt) => { const i = process.argv.indexOf('--' + name); return i >= 0 ? process.argv[i + 1] : dflt; };

if (process.argv.indexOf('--worker') >= 0) {
  const { build, problem } = await import(pathToFileURL(fileURLToPath(new URL('./gen-levels.mjs', import.meta.url))).href);
  process.on('message', (t) => {
    const t0 = Date.now();
    let why = '';
    for (let b = 0; b < BUMPS; b++) {
      const e = { id: t.id, seed: t.seed + b, allow: [], layout: t.layout };
      const g = build(e);
      if (!g) { why = 'generator gave up'; continue; }
      const p = problem(e, g);
      if (p) { why = p; continue; }
      process.send({ task: t.task, seed: e.seed, layout: t.layout, ms: Date.now() - t0, level: g.level });
      return;
    }
    process.send({ task: t.task, seed: t.seed, layout: t.layout, ms: Date.now() - t0, fail: why });
  });
  process.send({ ready: true });
} else {
  const id = Number(arg('id')), count = Number(arg('count')), seed0 = Number(arg('seed')), out = arg('out');
  const jobs = Number(arg('jobs', availableParallelism()));
  if (!id || !count || !seed0 || !out) { console.log('usage: --id <level id of the curve target> --count <tasks> --seed <first seed> --out <file.jsonl> [--jobs n]'); process.exit(1); }
  const done = new Set();
  if (existsSync(out)) for (const line of readFileSync(out, 'utf8').split('\n')) if (line) done.add(JSON.parse(line).task);
  const tasks = [];
  for (let i = 0; i < count; i++) if (!done.has(i)) tasks.push({ task: i, id, seed: seed0 + i * STEP, layout: LAYOUTS[i % LAYOUTS.length] });
  console.log(tasks.length + ' tasks (' + done.size + ' already in ' + out + '), ' + jobs + ' workers');
  let running = 0;
  for (let w = 0; w < Math.min(jobs, tasks.length); w++) {
    const child = fork(fileURLToPath(import.meta.url), ['--worker']);
    running++;
    child.on('message', (m) => {
      if (!m.ready) {
        appendFileSync(out, JSON.stringify(m) + '\n');
        console.log('task ' + m.task + ' ' + (m.fail ? 'FAIL ' + m.fail : 'grip ' + m.level.grip + ' planner ' + m.level.planner + ' bot ' + m.level.bot) + ' ' + Math.round(m.ms / 1000) + ' s');
      }
      const next = tasks.shift();
      if (next) child.send(next); else { child.disconnect(); if (--running === 0) console.log('done'); }
    });
  }
}
