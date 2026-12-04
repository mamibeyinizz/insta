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
export const MAP_BOX: [[number, number], [number, number]] = [[40, 450], [960, 1350]];
export const SAFE = {bottom: 250, right: 140};
