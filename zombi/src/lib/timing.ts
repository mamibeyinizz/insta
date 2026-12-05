import React, {createContext, useContext} from 'react';
import {FPS} from './config';
import type {PartData, Ref, Sentence} from '../parts/types';
import {B1} from '../parts/b1';
import {B2} from '../parts/b2';
import {B3} from '../parts/b3';
import captionsB1 from '../parts/b1.captions.json';
import captionsB2 from '../parts/b2.captions.json';

export type Caption = {text: string; startMs: number; endMs: number};
export type Word = {w: string; start: number; end: number};
export type RSentence = Sentence & {words: Word[]};
export type Resolved = {
  data: PartData;
  sentences: RSentence[];
  totalSec: number;
  gaps: {id: string; at: number; sure: number; vStart: number}[];
  aligned: boolean;
  t: (ref: Ref) => number; // saniye
  f: (ref: Ref) => number; // kare
};

const PARTS: Record<number, {data: PartData; captions: Caption[]}> = {
  1: {data: B1, captions: captionsB1 as Caption[]},
  2: {data: B2, captions: captionsB2 as Caption[]},
  3: {data: B3, captions: []},
};

const norm = (s: string) =>
  s.toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]/gu, '');
const lev = (a: string, b: string) => {
  const d = Array.from({length: a.length + 1}, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};

// whisper kelime damgalarını altyazı cümlelerine sırayla hizala (ses yoksa captions boş → tahmini zamanlar).
const align = (sents: Sentence[], caps: Caption[]): {out: RSentence[]; ok: boolean} => {
  const spoken = sents; // gizli yalnızca görünürlük; konuşulan cümleler hizalanır
  // whisper token'larını kelimelere birleştir (boşlukla başlayan token yeni kelime)
  const merged: Caption[] = [];
  for (const c of caps) {
    if (!merged.length || /^\s/.test(c.text)) merged.push({...c}); else { const l = merged[merged.length - 1]; l.text += c.text; l.endMs = c.endMs; }
  }
  const cw = merged.map((c) => ({n: norm(c.text), s: c.startMs / 1000, e: c.endMs / 1000})).filter((c) => c.n);
  let ci = 0, matched = 0, total = 0;
  const words = new Map<string, Word[]>();
  for (const s of spoken) {
    const ws = s.text.split(/\s+/);
    const res: (Word | null)[] = ws.map((w) => {
      total++;
      const n = norm(w);
      if (!n) return null;
      for (let k = ci; k < Math.min(cw.length, ci + 6); k++) {
        if (cw[k].n === n || (n.length > 3 && lev(cw[k].n, n) <= 1)) { ci = k + 1; matched++; return {w, start: cw[k].s, end: cw[k].e}; }
      }
      return null;
    });
    words.set(s.id, res as any);
  }
  if (!cw.length || matched / Math.max(1, total) < 0.6) return {out: sents.map((s) => ({...s, words: proportional(s)})), ok: false};
  const out = sents.map((s): RSentence => {
    const r = words.get(s.id) as (Word | null)[] | undefined;
    if (!r) return {...s, words: proportional(s)};
    const known = r.filter(Boolean) as Word[];
    if (!known.length) return {...s, words: proportional(s)};
    const start = known[0].start, end = known[known.length - 1].end;
    const ws = s.text.split(/\s+/);
    const filled: Word[] = ws.map((w, i) => {
      const k = r[i];
      if (k) return k;
      const prev = [...r.slice(0, i)].reverse().find(Boolean) as Word | undefined;
      const t0 = prev ? prev.end : start;
      return {w, start: t0, end: t0 + 0.2};
    });
    return {...s, start, end, words: filled};
  });
  return {out, ok: true};
};

const proportional = (s: Sentence): Word[] => {
  const ws = s.text.split(/\s+/);
  const tot = ws.reduce((a, w) => a + w.length + 1, 0);
  const span = Math.max(0.3, (s.end - s.start) * 0.92);
  let acc = 0;
  return ws.map((w) => {
    const st = s.start + (acc / tot) * span;
    acc += w.length + 1;
    return {w, start: st, end: s.start + (acc / tot) * span};
  });
};

const cache: Record<number, Resolved> = {};
export const resolvePart = (part: number, audioSec?: number | null): Resolved => {
  const key = part * 1000 + Math.round((audioSec ?? 0) * 10);
  if (cache[key]) return cache[key];
  const {data, captions: raw} = PARTS[part];
  // ses boşlukları: ham ses zamanı → video zamanı (boşluktan sonrası kayar)
  const gaps = [...(data.sesBosluklari ?? [])].sort((a, b) => a.at - b.at);
  const shift = (s: number, end = false) => s + gaps.reduce((a, g) => a + ((end ? s > g.at : s >= g.at) ? g.sure : 0), 0);
  const captions = raw.map((c: any) => ({...c, startMs: shift(c.startMs / 1000) * 1000, endMs: shift(c.endMs / 1000, true) * 1000}));
  const subs = data.subtitles.map((x) => ({...x, start: shift(x.start), end: shift(x.end, true)}));
  const gapsV = gaps.map((g) => ({...g, vStart: shift(g.at) - g.sure}));
  const {out, ok} = align(subs, captions);
  const byId = Object.fromEntries(out.map((s) => [s.id, s]));
    const estEnd = out.length ? out[out.length - 1].end : data.fallbackSaniye;
  // süre = son konuşma bitişi + 2.5 sn
  const totalSec = audioSec ? estEnd + 2.5 : Math.max(data.fallbackSaniye, estEnd);
  const t = (ref: Ref): number => {
    if (ref === 'end') return totalSec;
    const me = /^end([+-])(\d+(?:\.\d+)?)$/.exec(ref);
    if (me) return totalSec + (me[1] === '-' ? -1 : 1) * parseFloat(me[2]);
    // kelime ref'i: 's9@60' → s9 cümlesindeki "60" kelimesinin whisper başlangıcı
    const mw = /^([A-Za-z0-9_]+)@([^+-]+)(?:([+-])(\d+(?:\.\d+)?))?$/.exec(ref);
    if (mw) {
      const w = byId[mw[1]]?.words.find((x) => x.w.toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]/gu, '') === mw[2].toLocaleLowerCase('tr'));
      if (!w) throw new Error(`Kelime bulunamadı: ${ref}`);
      return w.start + (mw[3] ? (mw[3] === '-' ? -1 : 1) * parseFloat(mw[4]) : 0);
    }
    const m = /^([A-Za-z0-9_]+)(\.end)?(?:([+-])(\d+(?:\.\d+)?))?$/.exec(ref);
    if (!m) throw new Error(`Geçersiz ref: ${ref}`);
    const off = m[3] ? (m[3] === '-' ? -1 : 1) * parseFloat(m[4]) : 0;
    const g = gapsV.find((x) => x.id === m[1]);
    if (g) return (m[2] ? g.vStart + g.sure : g.vStart) + off;
    const bref = data.beats[m[1]];
    if (bref) return t(bref) + off; // anlamsal beat adı
    const s = byId[m[1]];
    if (!s) throw new Error(`Bilinmeyen cümle id/beat: ${m[1]} (${ref})`);
    return (m[2] ? s.end : s.start) + off;
  };
  return (cache[key] = {data, sentences: out, totalSec, gaps: gapsV, aligned: ok, t, f: (r) => Math.round(t(r) * FPS)});
};

export const TimingCtx = createContext<Resolved>(null as any);
export const useTiming = () => useContext(TimingCtx);
