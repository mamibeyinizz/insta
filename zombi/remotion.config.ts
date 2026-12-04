import {Config} from '@remotion/cli/config';
import fs from 'fs';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
// Sandbox'ta önceden kurulu Chromium varsa onu kullan (indirme gerekmesin)
const local = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-linux/headless_shell';
if (fs.existsSync(local)) Config.setBrowserExecutable(local);
