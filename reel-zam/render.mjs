// Kullanım: node render.mjs → out/reel-v4.mp4 + out/kapak-v4.png
import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { once } from 'node:events';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const dir = path.dirname(fileURLToPath(import.meta.url));
const out = (f) => path.join(dir, 'out', f);
const FPS = 30;
const COVER_AT = 1.4;
mkdirSync(path.join(dir, 'out'), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', (e) => { console.error(e); process.exit(1); });
await page.goto(pathToFileURL(path.join(dir, 'index.html')).href + '?render');
await page.waitForFunction(() => window.ready);
const { VOICE, DURATION, ONSET, SFX } = await page.evaluate(() => ({ VOICE, DURATION, ONSET, SFX }));
const shot = async (t, opts) => { await page.evaluate((t) => window.seek(t), t); return page.screenshot(opts); };

await shot(COVER_AT, { path: out('kapak-v4.png') });

// Ses: boşlukları kırpılmış konuşma → -14 LUFS (iki geçiş), üstüne sentezlenmiş kısık efektler (tepe ≤ -26 dBFS).
const audio = path.join(dir, 'ses.mp3');
const wav = out('.ses.wav');
const ffm = (a) => {
	const r = spawnSync('ffmpeg', ['-y', '-hide_banner', ...a], { encoding: 'utf8' });
	if (r.status) { console.error(r.stderr); process.exit(1); }
	return r.stderr;
};
if (existsSync(audio)) {
	const PAD = 0.04;
	const n = VOICE.length;
	const voice = `[0:a]asplit=${n}` + VOICE.map((_, i) => `[s${i}]`).join('') + ';' +
		VOICE.map(([a, b], i) => `[s${i}]atrim=${Math.max(0, a - PAD)}:${b + PAD},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,` +
			`areverse,afade=t=in:d=0.03,areverse,adelay=${Math.round((ONSET[i] - Math.min(a, PAD)) * 1000)}[d${i}]`).join(';') + ';' +
		VOICE.map((_, i) => `[d${i}]`).join('') + `amix=inputs=${n}:normalize=0,aresample=48000,apad,atrim=0:${DURATION}`;
	const norm = 'loudnorm=I=-14:TP=-2:LRA=11';
	const m = JSON.parse(ffm(['-i', audio, '-filter_complex', `${voice},${norm}:print_format=json`, '-f', 'null', '-']).match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
	// Çıngırak: melodisiz, uyumsuz tiz kısmi sesler; BELL_GAIN ile 0–1.5 sn ortalaması -26 dBFS (RMS).
	const BELL_GAIN = 0.119;
	const shake = 'mod(t,0.19)';
	const fx = {
		bells: [`${BELL_GAIN}*(0.7+0.3*sin(2*PI*2.63*t))*exp(-8*${shake})*(1-exp(-900*${shake}))*(sin(2*PI*3730*t)+0.8*sin(2*PI*4610*t)+0.7*sin(2*PI*5870*t)+0.5*sin(2*PI*7190*t))*min(1,t/0.03)*min(1,(1.5-t)/0.25)`, 1.5],
		drop: ['(random(0)*2-1)*0.03*exp(-t*40)+0.02*sin(2*PI*130*t)*exp(-t*25)', 0.18],
		scan: ['0.045*sin(2*PI*1760*t)*(lt(t,0.07)+between(t,0.11,0.18))', 0.2],
		notify: ['0.045*sin(2*PI*if(lt(t,0.13),880,1320)*t)*exp(-6*if(lt(t,0.13),t,t-0.13))', 0.45],
	};
	const sfx = SFX.map(([k, t], i) => `aevalsrc='${fx[k][0]}':s=48000:d=${fx[k][1]},adelay=${Math.round(t * 1000)}[f${i}]`).join(';');
	ffm(['-i', audio, '-filter_complex',
		`${voice},${norm}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset},aresample=48000[v];` +
		`${sfx};[v]${SFX.map((_, i) => `[f${i}]`).join('')}amix=inputs=${SFX.length + 1}:normalize=0:duration=first,alimiter=limit=0.79:level=false[a]`,
		'-map', '[a]', '-ac', '2', wav]);
	// loudnorm hedefin birkaç desibel altında kalabiliyor: ölçüp farkı kazanç olarak ekle.
	const lufs = Number(ffm(['-i', wav, '-af', 'ebur128', '-f', 'null', '-']).match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s+-)/)[1]);
	const fixed = out('.ses2.wav');
	ffm(['-i', wav, '-af', `volume=${(-14 - lufs).toFixed(2)}dB,alimiter=limit=0.79:level=false`, fixed]);
	renameSync(fixed, wav);
}
const args = ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-'];
if (existsSync(audio)) args.push('-i', wav, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k');
args.push('-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-maxrate', '10M', '-bufsize', '20M',
	'-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-r', String(FPS), '-t', String(DURATION),
	'-movflags', '+faststart', out('reel-v4.mp4'));

const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
const closed = once(ff, 'close');
const total = Math.round(DURATION * FPS);
for (let f = 0; f < total; f++) {
	if (!ff.stdin.write(await shot(f / FPS, { type: 'png' }))) await once(ff.stdin, 'drain');
}
ff.stdin.end();
const [code] = await closed;
await browser.close();
if (code) process.exit(code);
rmSync(wav, { force: true });
console.log(`${args.at(-1)}: ${total} kare, ${DURATION.toFixed(2)} sn`);
