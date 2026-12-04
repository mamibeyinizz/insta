import {geoMercator, geoPath, geoArea} from 'd3-geo';
import raw from '../data/tr-cities.json';
import {MAP_BOX} from './config';
import {ASTI, ORIGIN, ROTALAR} from '../data/timeline';

type Ring = number[][];
// d3 saat yönü ister; GeoJSON ters sarılıysa halkaları çevir (yoksa fit tüm küreyi alır).
const rewind = (geom: any): Ring[][] => {
  const polys: Ring[][] = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  return polys.map((rings) => {
    const area = geoArea({type: 'Polygon', coordinates: rings} as any);
    return area > 2 * Math.PI ? rings.map((r) => [...r].reverse()) : rings;
  });
};

const features: any[] = (raw as any).features.map((f: any) => ({
  type: 'Feature',
  properties: {name: f.properties.name as string},
  geometry: {type: 'MultiPolygon', coordinates: rewind(f.geometry)},
}));
const collection: any = {type: 'FeatureCollection', features};

export const projection = geoMercator().fitExtent(MAP_BOX, collection);
const path = geoPath(projection).digits(1);

export type Province = {name: string; d: string; cx: number; cy: number; bounds: [[number, number], [number, number]]};
export const PROVINCES: Province[] = features.map((f) => {
  const [cx, cy] = path.centroid(f);
  return {name: f.properties.name, d: path(f) as string, cx, cy, bounds: path.bounds(f) as any};
});
export const PROV = Object.fromEntries(PROVINCES.map((p) => [p.name, p])) as Record<string, Province>;

export const pt = (lon: number, lat: number): [number, number] => projection([lon, lat]) as [number, number];
export const MAMAK = pt(ORIGIN.lon, ORIGIN.lat);
export const ASTI_PT = pt(ASTI.lon, ASTI.lat);

export type Route = {il: string; basla: number; sure: number; vurgulu: boolean; a: [number, number]; c: [number, number]; b: [number, number]; d: string};
export const ROUTES: Route[] = ROTALAR.map((r) => {
  const a = ASTI_PT;
  const b = r.hedef ? pt(r.hedef[0], r.hedef[1]) : ([PROV[r.il].cx, PROV[r.il].cy] as [number, number]);
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const k = 0.14; // perpendicular bükülme
  const c: [number, number] = [mx - dy * k, my + dx * k];
  return {il: r.il, basla: r.basla, sure: r.sure, vurgulu: !!r.vurgulu, a, b, c, d: `M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`};
});
export const bezier = (r: Route, t: number): [number, number] => {
  const u = 1 - t;
  return [u * u * r.a[0] + 2 * u * t * r.c[0] + t * t * r.b[0], u * u * r.a[1] + 2 * u * t * r.c[1] + t * t * r.b[1]];
};
