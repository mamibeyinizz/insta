import {geoMercator, geoPath, geoArea, geoContains} from 'd3-geo';
import raw from '../data/tr-cities.json';
import {MAP_BOX} from './config';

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
export const MAMAK = pt(32.915, 39.9275);
export const KIZILAY = pt(32.8541, 39.9208);
export const ULUS = pt(32.8545, 39.9425);
export const ASTI_PT = pt(32.8285, 39.9189);
export const ESENLER = pt(28.89, 41.04);
// Ankara içi şema: gerçek mesafeler haritada birkaç piksel olduğundan istasyonlar Kızılay çevresinde 40x büyütülmüş STİLİZE diyagramdır.
const STY = (p: [number, number]): [number, number] => [KIZILAY[0] + (p[0] - KIZILAY[0]) * 40, KIZILAY[1] + (p[1] - KIZILAY[1]) * 40];
export const KIZILAY_S = KIZILAY;
export const ULUS_S = STY(ULUS);
export const ASTI_S = STY(ASTI_PT);

export const ROUTE_TARGETS = ['İstanbul', 'İzmir', 'Antalya', 'Adana', 'Konya', 'Kayseri', 'Eskişehir', 'Samsun', 'Trabzon', 'Diyarbakır'];
export type Route = {il: string; a: [number, number]; c: [number, number]; b: [number, number]; d: string};
export const ROUTES: Route[] = ROUTE_TARGETS.map((il) => {
  const a = ASTI_S;
  const b = il === 'İstanbul' ? ESENLER : ([PROV[il].cx, PROV[il].cy] as [number, number]);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const c: [number, number] = [(a[0] + b[0]) / 2 - dy * 0.14, (a[1] + b[1]) / 2 + dx * 0.14];
  return {il, a, b, c, d: `M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`};
});
export const bezier = (r: Route, t: number): [number, number] => {
  const u = 1 - t;
  return [u * u * r.a[0] + 2 * u * t * r.c[0] + t * t * r.b[0], u * u * r.a[1] + 2 * u * t * r.c[1] + t * t * r.b[1]];
};
export const bezierAngle = (r: Route, t: number): number => {
  const dx = 2 * (1 - t) * (r.c[0] - r.a[0]) + 2 * t * (r.b[0] - r.c[0]);
  const dy = 2 * (1 - t) * (r.c[1] - r.a[1]) + 2 * t * (r.b[1] - r.c[1]);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};

// Esenler noktası İstanbul poligonunun içinde mi? (çocuk sahnesindeki nokta)
const istF = features.find((f) => f.properties.name === 'İstanbul');
if (!istF || !geoContains(istF, [28.89, 41.04])) throw new Error('Esenler noktası İstanbul poligonunun dışında');
