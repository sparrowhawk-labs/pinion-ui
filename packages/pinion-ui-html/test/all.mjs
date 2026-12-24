// npm test: every check in Chromium, WebKit (the engine of Safari) and Firefox, then RESULTS.md.
import { spawn } from 'node:child_process';
import { rmSync } from 'node:fs';

// [engine, parts, pages open at once]. A page opens more slowly in the last two.
const ENGINES = [['chromium', 1, 4], ['webkit', 2, 3], ['firefox', 3, 2]];
const run = (script, env = {}, show = false) => new Promise((done) => {
  let log = '';
  const p = spawn('node', [`test/${script}`], { env: { ...process.env, ...env } });
  for (const s of [p.stdout, p.stderr]) s.on('data', (d) => { log += d; });
  p.on('close', (code) => { console.log(`== ${env.BROWSER ?? ''} ${script} ${env.SHARD ?? ''}: ${code ? 'FAILED' : 'ok'}`); if (code || show) console.log(log); done(code === 0); });
});
const extras = await Promise.all(ENGINES.map(([e]) => run('extras.mjs', { BROWSER: e })));
await Promise.all(ENGINES.flatMap(([e, parts, workers]) => Array.from({ length: parts }, (_, i) => {
  rmSync(`.cache/${e}-${i + 1}/results.json`, { force: true });
  return run('run.mjs', { BROWSER: e, WORKERS: workers, SHARD: `${i + 1}/${parts}` });
})));
// Phone widths last: it opens the most pages, and wants the machine to itself.
const narrow = await Promise.all(ENGINES.flatMap(([e, parts]) => Array.from({ length: Math.min(parts, 2) }, (_, i) => run('narrow.mjs', { BROWSER: e, WORKERS: 4, SHARD: `${i + 1}/${Math.min(parts, 2)}` }))));
const report = await run('report.mjs', {}, true); // decides: it checks the failures of the runs above once more
process.exit([...extras, ...narrow, report].every(Boolean) ? 0 : 1);
