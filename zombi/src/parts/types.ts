// Ortak bölüm şeması. Tüm zamanlamalar `subtitles[]` cümle başlangıçlarından türetilir (Ref).
// Ref: 's7' (cümle başı) | 's7.end' (cümle sonu) | 's7+1.5' / 's7.end-0.4' (ofset, sn) | 'end' (video sonu)
export type Ref = string;

export type Sentence = {id: string; text: string; start: number; end: number; gizli?: boolean};

export type FocusName = 'turkiye' | 'mamak' | 'ankara' | 'istanbul' | 'kizilay' | 'asti' | 'istanbulAnkara';
// CamKf.scale = 0 → odak 'istanbulAnkara' gibi iki noktalı odaklarda fit-to-bounds
export type CamKf = {at: Ref; scale: number; focus: FocusName; sure?: number /* sn; verilmezse bir sonraki kf'ye kadar */};

export type SceneKind = 'hook' | 'call' | 'ambulance' | 'ankara' | 'spread' | 'collapse' | 'child' | 'endcard' | 'generic';
export type Scene = {id: string; kind: SceneKind; from: Ref; to: Ref; camera: CamKf[]};

export type ProvinceEvent = {
  il: string;
  gun: number; // hangi gün beat'ine bağlı (bilgi + varsayılan zaman)
  at?: Ref; // verilmezse gün beat'i
  stil?: 'kenar' | 'merkez' | 'nokta'; // kenar: kenardan içe damar · merkez: Mamak'tan radyal · nokta: dolgu yok
  kayip?: number; // hedef enfeksiyon oranı (senaryo parametresi); `hedefAt` anına kadar eased artar
  hedefAt?: Ref;
};

export type CounterValue = number | {oran: number}; // oran: Ankara nüfusuna oran
export type Counter = {id: string; tur: 'step' | 'lineer' | 'duz'; kf: {at: Ref; v: CounterValue}[]};

export type Sfx = {file: string; at: Ref; to?: Ref; volume?: number; loop?: boolean; rate?: number};

export type EndCard = {baslik: string; alt: string; flashlar: Ref[]; flashKare: number; sayacAtlama: {from: string; to: string; at: Ref}};

export type PartData = {
  part: 1 | 2 | 3;
  beats: Record<string, Ref>; // anlamsal beat adı → cümle ref'i (bileşenler isimle okur)
  fallbackSaniye: number;
  sesBosluklari?: {id: string; at: number; sure: number}[]; // ham ses saniyesinde eklenen tam sessizlik (sonrası kayar)
  intentionalSilences?: Ref[]; // QA: yalnız bu ref'lerde başlayan sessizliklere izin (−60 dB, 0.3 sn)
  sfxFallback?: boolean; // eksik sfx → public/sfx/_fallback/ (scripts/sfx-fallback.mjs)
  sessizlikler: {at: Ref; sure: number; sfxOnly?: boolean; haric?: string[]}[]; // haric: bu pencerede susmayan sfx dosyaları
  ambiyans?: {file: string; volume: number; fadeIn: number; duckDb: number}; // konuşmada ducking // sesin kesildiği pencereler (sfxOnly: anlatıcı susmaz)
  saatler: {from: Ref; to: Ref; text: string}[];
  glitchler: Ref[];
  scenes: Scene[];
  provinceTimeline: ProvinceEvent[];
  subtitles: Sentence[];
  counters: Counter[];
  sfx: Sfx[];
  endCard: EndCard | null;
};
