// Kullanım: node render.mjs            → out/reel-asistan/reel-asistan-v2.mp4 + kapak.png
//           node render.mjs --ses      → yalnız sesi yeniden kur, var olan kareleri kullan
// Gerekli: playwright, ffmpeg, python3 (numpy, scipy)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const dir = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(dir, '../../out/reel-asistan'), TMP = path.join(OUT, '.gecici'), FR = path.join(TMP, 'kare');
const AUDIO_ONLY = process.argv.includes('--ses');
if (!AUDIO_ONLY) rmSync(FR, { recursive: true, force: true });
mkdirSync(FR, { recursive: true });
const run = (c, a) => new Promise((ok) => { let e = ''; const p = spawn(c, a, { stdio: ['ignore', 'ignore', 'pipe'] }); p.stderr.on('data', (d) => { e += d; }); p.on('close', (n) => { if (n) { console.error(e); process.exit(1); } ok(e); }); });
const ff = (...a) => run('ffmpeg', ['-y', '-hide_banner', '-nostats', ...a]);
const tmp = (f) => path.join(TMP, f);
const lufs = async (f) => { const s = (await ff('-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-')).split('Summary:').pop(); return [Number(s.match(/I:\s+(-?[\d.]+)/)[1]), Number(s.match(/Peak:\s+(-?[\d.]+)/)[1])]; };

const browser = await chromium.launch();
const open = async () => {
	const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
	p.on('pageerror', (e) => { console.error(e); process.exit(1); });
	await p.goto(pathToFileURL(path.join(dir, 'index.html')).href + '?render');
	await p.waitForFunction(() => window.ready);
	return p;
};
const first = await open();
const Z = await first.evaluate(() => ({ DURATION, FPS, SFX, LIGHT0, FLIP }));
const total = Math.round(Z.DURATION * Z.FPS);

// Kareler: 4 sekme paralel
const frames = async () => {
	if (AUDIO_ONLY) return browser.close();
	const pages = [first, await open(), await open(), await open()];
	await Promise.all(pages.map(async (p, w) => {
		for (let f = w; f < total; f += pages.length) {
			await p.evaluate((t) => window.seek(t), f / Z.FPS);
			await p.screenshot({ path: path.join(FR, String(f).padStart(5, '0') + '.png') });
		}
	}));
	await first.evaluate(() => window.kapak());
	await first.screenshot({ path: path.join(OUT, 'kapak.png') });
	await browser.close();
};

// Ses: konuşma hızına/zamanına dokunulmaz; yalnız kazanç, hafif sıkıştırma ve tepe sınırlama
const audio = async () => {
	writeFileSync(tmp('zaman.json'), JSON.stringify(Z));
	await run('python3', [path.join(dir, 'muzik.py'), tmp('zaman.json'), tmp('fon.wav'), tmp('efekt.wav')]);
	const VOICE = -17.2, MUSIC = -14 - 16, SFX = -30; // LUFS, LUFS, dBFS tepe
	await ff('-i', path.join(dir, 'assets/ses.mp3'), '-af', `aresample=48000,highpass=f=70,acompressor=threshold=-24dB:ratio=2.5:attack=4:release=90:makeup=1,apad,atrim=0:${Z.DURATION}`, '-ac', '1', tmp('v0.wav'));
	let gain = VOICE - (await lufs(tmp('v0.wav')))[0];
	const limit = 'aresample=192000,alimiter=limit=0.70:attack=2:release=60:level=false,aresample=48000'; // -3,1 dBFS, 4× örneklemede
	for (let i = 0; i < 4; i++) {
		await ff('-i', tmp('v0.wav'), '-af', `volume=${gain}dB,${limit}`, tmp('konusma.wav'));
		gain += VOICE - (await lufs(tmp('konusma.wav')))[0];
	}
	await ff('-i', tmp('fon.wav'), '-af', `volume=${MUSIC - (await lufs(tmp('fon.wav')))[0]}dB`, tmp('fon1.wav'));
	await ff('-i', tmp('efekt.wav'), '-af', `volume=${SFX + 3.1}dB`, tmp('efekt1.wav'));
	let trim = 0;
	for (let i = 0; i < 4; i++) {
		await ff('-i', tmp('konusma.wav'), '-i', tmp('fon1.wav'), '-i', tmp('efekt1.wav'), '-filter_complex',
			`[0:a]pan=stereo|c0=c0|c1=c0[v];[v][1:a][2:a]amix=inputs=3:normalize=0:duration=first,volume=${trim}dB,${limit}`, tmp('mix.wav'));
		trim += -14 - (await lufs(tmp('mix.wav')))[0];
	}
};
await Promise.all([frames(), audio()]);
const mp4 = path.join(OUT, 'reel-asistan-v2.mp4');
await ff('-framerate', String(Z.FPS), '-i', path.join(FR, '%05d.png'), '-i', tmp('mix.wav'),
	'-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high',
	'-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
	'-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', String(Z.DURATION), '-movflags', '+faststart', mp4);
await ff('-i', tmp('fon1.wav'), '-c', 'copy', path.join(OUT, 'fon-muzik.wav'));
console.log(`${mp4}: ${total} kare, ${Z.DURATION.toFixed(3)} sn, ses ${(await lufs(mp4)).join(' LUFS / ')} dBTP`);
