import React from 'react';
import {PROV, PROVINCES} from '../lib/geo';

// Paylaşılan harita: odak illerin sınırlarına fit-to-bounds (viewBox + meet) → hiçbir karede kesilmez.
// Koordinatlar lib/geo projeksiyonundadır; children aynı koordinat sisteminde çizilir.
export type MapProps = {
  x: number; y: number; w: number; h: number;
  focus?: string[]; // boş → tüm Türkiye
  pad?: number; // odak sınırına oransal pay
  rate: (il: string) => number;
  highlight?: (il: string) => string | null; // özel dolgu (ör. yanıp sönen il)
  fillOpacity?: (il: string) => number;
  children?: React.ReactNode;
  defs?: React.ReactNode;
  opacity?: number;
};
export const boundsOf = (names?: string[]) => {
  const ps = names?.length ? names.map((n) => PROV[n]) : PROVINCES;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of ps) { x0 = Math.min(x0, p.bounds[0][0]); y0 = Math.min(y0, p.bounds[0][1]); x1 = Math.max(x1, p.bounds[1][0]); y1 = Math.max(y1, p.bounds[1][1]); }
  return {x0, y0, x1, y1};
};
const lerp = (a: number, b: number, k: number) => Math.round(a + (b - a) * k);
export const rateColor = (r: number) => {
  if (r <= 0.002) return '#1a1a1a';
  const k = Math.pow(Math.min(1, r), 0.6);
  return `rgb(${lerp(40, 190, k)},${lerp(26, 0, k)},${lerp(26, 0, k)})`;
};
export const Map: React.FC<MapProps> = ({x, y, w, h, focus, pad = 0.04, rate, highlight, fillOpacity, children, defs, opacity = 1}) => {
  const b = boundsOf(focus);
  const bw = b.x1 - b.x0, bh = b.y1 - b.y0, p = Math.max(bw, bh) * pad;
  const vb = `${b.x0 - p} ${b.y0 - p} ${bw + 2 * p} ${bh + 2 * p}`;
  return (
    <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid meet" style={{position: 'absolute', left: x, top: y, opacity, overflow: 'hidden'}}>
      {defs && <defs>{defs}</defs>}
      {PROVINCES.map((pr) => (
        <path key={pr.name} d={pr.d} fill={highlight?.(pr.name) ?? rateColor(rate(pr.name))} fillOpacity={fillOpacity?.(pr.name) ?? 1}
          stroke="#333" strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
      ))}
      {children}
    </svg>
  );
};
