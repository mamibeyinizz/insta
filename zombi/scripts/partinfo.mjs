// parts/bX.ts → JSON {total, silences:[[a,b]], scenes:[{id,from,to}]} (video zamanı; qa.sh ve stiller için)
import {build} from 'esbuild';
import {execSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
const part = Number(process.argv[2] ?? 1);
fs.mkdirSync('out/qa', {recursive: true});
const out = `out/qa/timing${part}.mjs`;
await build({entryPoints: ['src/lib/timing.ts'], bundle: true, platform: 'node', format: 'esm', outfile: out, external: ['react', 'remotion'], loader: {'.json': 'json'}, logLevel: 'silent'});
const {resolvePart} = await import(pathToFileURL(out).href);
let sec = null;
try { sec = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 public/b${part}/voiceover.mp3`).toString()); } catch {}
const R = resolvePart(part, sec);
const end = (r) => { try { return R.t(`${r}.end`); } catch { return R.t(r) + 0.3; } };
console.log(JSON.stringify({
  total: R.totalSec,
  silences: (R.data.intentionalSilences ?? []).map((r) => [+R.t(r).toFixed(3), +end(r).toFixed(3)]),
  scenes: R.data.scenes.map((s) => ({id: s.id, from: +R.t(s.from).toFixed(3), to: +R.t(s.to).toFixed(3)})),
}));
