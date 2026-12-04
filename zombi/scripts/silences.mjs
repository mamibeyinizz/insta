// parts/bX.ts intentionalSilences → video zamanında "başlangıç:bitiş" listesi (qa.sh için)
import {build} from 'esbuild';
import {execSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const part = Number(process.argv[2] ?? 1);
const out = 'out/qa/timing.mjs';
await build({entryPoints: ['src/lib/timing.ts'], bundle: true, platform: 'node', format: 'esm', outfile: out, external: ['react', 'remotion'], loader: {'.json': 'json'}, logLevel: 'silent'});
const {resolvePart} = await import(pathToFileURL(out).href);
let sec = null;
try { sec = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 public/b${part}/voiceover.mp3`).toString()); } catch {}
const R = resolvePart(part, sec);
const end = (r) => { try { return R.t(`${r}.end`); } catch { return R.t(r) + 0.3; } };
console.log((R.data.intentionalSilences ?? []).map((r) => `${R.t(r).toFixed(2)}:${end(r).toFixed(2)}`).join(' '));
