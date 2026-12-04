// Kullanım: node scripts/transcribe.mjs 1   (public/b1/voiceover.mp3 → src/parts/b1.captions.json)
// ÖNEMLİ: Bu betik bu oturumda ÇALIŞTIRILMADI (b1 sesi yoktu; whisper.cpp derleme/model indirmesi gerekir).
import {installWhisperCpp, downloadWhisperModel, transcribe, toCaptions} from '@remotion/install-whisper-cpp';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const part = process.argv[2] ?? '1';
const src = path.resolve(`public/b${part}/voiceover.mp3`);
if (!fs.existsSync(src)) throw new Error(`Ses yok: ${src}`);
const wav = path.resolve(`out/b${part}-16k.wav`);
fs.mkdirSync('out', {recursive: true});
execSync(`ffmpeg -y -i "${src}" -ar 16000 -ac 1 "${wav}"`, {stdio: 'inherit'});

const whisperPath = path.resolve('.whisper');
await installWhisperCpp({to: whisperPath, version: '1.5.5'});
await downloadWhisperModel({model: 'medium', folder: whisperPath});
const out = await transcribe({inputPath: wav, whisperPath, whisperCppVersion: '1.5.5', model: 'medium', language: 'tr', tokenLevelTimestamps: true});
const {captions} = toCaptions({whisperCppOutput: out});
fs.writeFileSync(`src/parts/b${part}.captions.json`, JSON.stringify(captions, null, 1));
console.log(`${captions.length} kelime → src/parts/b${part}.captions.json`);
