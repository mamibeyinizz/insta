export const FPS = 30;
export const DURATION_FRAMES = 1800; // 60 sn
export const W = 1080;
export const H = 1920;
export const sec = (s: number) => Math.round(s * FPS);

export const COLORS = {
  bg: '#0a0a0a',
  border: '#2a2a2a',
  healthy: '#1a1a1a',
  infected: '#b00000',
  signal: '#3dff7a',
};
// Haritanın oturduğu alan (sağda Instagram UI payı bırakılarak)
// Sabit grid: harita kutusu y 360–1160, içinde 40px padding ile fit
export const BOX = {x: 0, y: 360, w: 1080, h: 800, pad: 40};
export const MAP_BOX: [[number, number], [number, number]] = [[BOX.x + BOX.pad, BOX.y + BOX.pad], [BOX.x + BOX.w - BOX.pad, BOX.y + BOX.h - BOX.pad]];
export const BOX_CENTER: [number, number] = [BOX.x + BOX.w / 2, BOX.y + BOX.h / 2];
export const SAFE = {bottom: 250, right: 140};

export const SPREAD_BUS_SEC = 3.2;
