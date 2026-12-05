// Eksik SFX için prosedürel yedekler (ffmpeg) → public/sfx/_fallback/
// Kural: telefon hoparlöründe duyulsun — enerjinin çoğu 150 Hz–4 kHz; tek başına alt frekans yok.
// Gerçek dosya public/sfx/ altına gelince Root.calculateMetadata otomatik onu kullanır.
// Kullanım: node scripts/sfx-fallback.mjs [--force]
import {execSync} from 'node:child_process';
import fs from 'node:fs';

const OUT = 'public/sfx/_fallback';
fs.mkdirSync(OUT, {recursive: true});
const force = process.argv.includes('--force');
const SR = 44100;
const PI2 = '2*PI';
const ev = (expr, d) => `-f lavfi -t ${d} -i "aevalsrc='${expr}':s=${SR}:d=${d}"`;
const noise = (color, d, amp = 1) => `-f lavfi -t ${d} -i "anoisesrc=color=${color}:sample_rate=${SR}:amplitude=${amp}"`;

// [dosya, girişler, filter_complex (çıkış [o])]
const DEFS = {
  'drone_ambience.mp3': [12, (d) => [
    ev(`(0.5*sin(${PI2}*55*t)+0.25*sin(${PI2}*110*t)+0.158*sin(${PI2}*165*t)+0.1*sin(${PI2}*220*t))*(1+0.15*sin(${PI2}*0.25*t))`, d),
    noise('brown', d),
  ], '[1]bandpass=f=300:width_type=h:width=450,volume=-6dB[n];[0][n]amix=inputs=2:normalize=0[o]'],
  'heartbeat.mp3': [1.0, (d) => [
    ev(`(sin(${PI2}*180*t)+0.4*sin(${PI2}*360*t))*exp(-25*t)*lt(t,0.18)+0.75*(sin(${PI2}*200*(t-0.28))+0.4*sin(${PI2}*400*(t-0.28)))*exp(-30*(t-0.28))*between(t,0.28,0.42)`, d),
    noise('pink', d),
  ], `[1]bandpass=f=500:width_type=h:width=500,volume='0.25*exp(-40*t)+0.18*exp(-45*max(t-0.28,0))*gte(t,0.28)':eval=frame[n];[0][n]amix=inputs=2:normalize=0[o]`],
  'monitor_beep.mp3': [0.9, (d) => [ev(`0.6*sin(${PI2}*1000*t)*lt(t,0.12)*min(1,t/0.005)*min(1,max(0,(0.12-t)/0.005))`, d)], '[0]anull[o]'],
  'monitor_flatline_short.mp3': [0.4, (d) => [ev(`0.5*sin(${PI2}*1000*t)*min(1,t/0.005)*min(1,max(0,(0.4-t)/0.01))`, d)], '[0]anull[o]'],
  'bridge_barrier_slam.mp3': [0.9, (d) => [
    ev(`0.3*sin(${PI2}*420*t)*exp(-5*t)+0.2*sin(${PI2}*887*t)*exp(-6*t)+0.12*sin(${PI2}*1530*t)*exp(-9*t)`, d),
    noise('white', d),
  ], `[1]bandpass=f=1200:width_type=h:width=2300,volume='exp(-9*t)':eval=frame[n];[0][n]amix=inputs=2:normalize=0[o]`],
  'train_tunnel_rush.mp3': [4, (d) => [
    noise('pink', d),
    ev(`0.15*sin(${PI2}*160*t)+0.1*sin(${PI2}*320*t)`, d),
  ], '[0]bandpass=f=1400:width_type=h:width=2600,tremolo=f=6:d=0.35[n];[n][1]amix=inputs=2:normalize=0[o]'],
  'impact_low.mp3': [1.5, (d) => [
    ev(`0.6*sin(${PI2}*(220*t-43*t*t))*exp(-3*t)+0.35*sin(${PI2}*(440*t-86*t*t))*exp(-4*t)`, d),
    noise('pink', d),
  ], `[1]bandpass=f=600:width_type=h:width=900,volume='0.8*exp(-7*t)':eval=frame[n];[0][n]amix=inputs=2:normalize=0[o]`],
  'radio_static.mp3': [1.0, (d) => [noise('white', d)], '[0]bandpass=f=2200:width_type=h:width=3600,tremolo=f=13:d=0.7[o]'],
  'radio_tune_sweep.mp3': [3, (d) => [
    ev(`0.25*sin(${PI2}*(850*t-(550*3/(2*PI))*sin(${PI2}*t/3)))`, d),
    noise('white', d),
  ], '[1]bandpass=f=2200:width_type=h:width=3600,volume=-8dB,tremolo=f=9:d=0.5[n];[0][n]amix=inputs=2:normalize=0[o]'],
  'wind_cold.mp3': [6, (d) => [noise('pink', d)], '[0]bandpass=f=900:width_type=h:width=1200,tremolo=f=0.5:d=0.6[o]'],
  'walkie_squelch.mp3': [0.35, (d) => [
    noise('white', d),
    ev(`0.25*sin(${PI2}*1500*t)*lt(t,0.06)`, d),
  ], `[0]bandpass=f=2000:width_type=h:width=2000,volume='lt(t,0.25)':eval=frame[n];[n][1]amix=inputs=2:normalize=0[o]`],
  'drone_note_low.mp3': [3, (d) => [
    ev(`(0.5*sin(${PI2}*110*t)+0.25*sin(${PI2}*220*t)+0.158*sin(${PI2}*330*t)+0.1*sin(${PI2}*440*t))*min(1,t/0.3)*min(1,(3-t)/0.8)`, d),
  ], '[0]anull[o]'],
};

const made = [];
for (const [file, [d, inputs, fc]] of Object.entries(DEFS)) {
  if (fs.existsSync(`public/sfx/${file}`)) continue; // gerçek dosya var → yedek gereksiz
  const out = `${OUT}/${file}`;
  if (fs.existsSync(out) && !force) { made.push(file); continue; }
  const raw = `${OUT}/_tmp.wav`;
  execSync(`ffmpeg -hide_banner -v error -y ${inputs(d).join(' ')} -filter_complex "${fc}" -map "[o]" -ac 1 -t ${d} ${raw}`);
  // tepe −3 dBFS'e normalize
  const vd = execSync(`ffmpeg -hide_banner -i ${raw} -af volumedetect -f null - 2>&1`).toString();
  const max = parseFloat(/max_volume: (-?[\d.]+) dB/.exec(vd)[1]);
  execSync(`ffmpeg -hide_banner -v error -y -i ${raw} -af volume=${(-3 - max).toFixed(2)}dB -c:a libmp3lame -b:a 192k ${out}`);
  fs.unlinkSync(raw);
  made.push(file);
}
console.log(`yedek (_fallback) kullanılan: ${made.join(', ') || 'yok'}`);
