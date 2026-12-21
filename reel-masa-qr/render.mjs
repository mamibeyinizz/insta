// Kullanım: node render.mjs            → out/reel.mp4 + out/kapak.png
//           node render.mjs --stills   → out/kare-1..6.png (kontrol kareleri)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { once } from 'node:events';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const dir = path.dirname(fileURLToPath(import.meta.url));
const out = (f) => path.join(dir, 'out', f);
const FPS = 30;
const COVER_AT = 2.05;
mkdirSync(path.join(dir, 'out'), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', (e) => { console.error(e); process.exit(1); });
await page.goto(pathToFileURL(path.join(dir, 'index.html')).href + '?render');
await page.waitForFunction(() => window.ready);
const { SCENES, VOICE, DURATION } = await page.evaluate(() => ({ SCENES, VOICE, DURATION }));
const starts = SCENES.map((_, i) => SCENES.slice(0, i).reduce((a, b) => a + b, 0));
const shot = async (t, opts) => { await page.evaluate((t) => window.seek(t), t); return page.screenshot(opts); };

if (process.argv.includes('--stills')) {
	const at = [2.05, 1.4, 3.3, 4.6, 4.5, 2.4];
	for (let i = 0; i < SCENES.length; i++) await shot(starts[i] + at[i], { path: out(`kare-${i + 1}.png`) });
	await browser.close();
	process.exit(0);
}

await shot(COVER_AT, { path: out('kapak.png') });

const audio = path.join(dir, 'ses.mp3');
const args = ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-'];
if (existsSync(audio)) {
	const n = VOICE.length;
	const split = `[1:a]asplit=${n}` + VOICE.map((_, i) => `[s${i}]`).join('');
	const parts = VOICE.map(([a, b, off], i) =>
		`[s${i}]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,adelay=${Math.round((starts[i] + off) * 1000)}[d${i}]`);
	const mix = VOICE.map((_, i) => `[d${i}]`).join('') + `amix=inputs=${n}:normalize=0,apad,loudnorm=I=-16:TP=-1.5,aresample=48000[a]`;
	args.push('-i', audio, '-filter_complex', [split, ...parts, mix].join(';'), '-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '192k');
}
args.push('-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
	'-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-r', String(FPS), '-t', String(DURATION),
	'-movflags', '+faststart', out('reel.mp4'));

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
console.log(`out/reel.mp4: ${total} kare, ${DURATION} sn`);
