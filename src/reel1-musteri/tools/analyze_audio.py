# Anlatım sesinden konuşma bloklarını çıkarır, metin cümleleriyle eşler, kelime zamanlarını hece oranıyla tahmin eder -> timing.json
# kullanım: python3 analyze_audio.py <ses> <timing.json>
import subprocess, json, sys, re, numpy as np
src, out = sys.argv[1], sys.argv[2]
sr = 44100
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-ac', '1', '-ar', str(sr), '-'], capture_output=True).stdout, dtype=np.float32)
DUR = len(x) / sr
hop, win = int(sr * .005), int(sr * .015); n = (len(x) - win) // hop
db = 20 * np.log10(np.array([np.sqrt(np.mean(x[i*hop:i*hop+win]**2) + 1e-12) for i in range(n)]) + 1e-9)
t = np.arange(n) * hop / sr + win / sr / 2
def segs(thr, mingap):
    act = db > thr; s = []; i = 0
    while i < n:
        if act[i]:
            j = i
            while j < n and act[j]: j += 1
            s.append([float(t[i]), float(t[j-1])]); i = j
        else: i += 1
    m = [s[0]]
    for a, b in s[1:]:
        if a - m[-1][1] < mingap: m[-1][1] = b
        else: m.append([a, b])
    return m
# Metin: sahne -> konuşma blokları (sessizlikle ayrılan ifadeler)
SC = [
 ["İşletmenize gelen müşteri için her şey QR kodu okutmasıyla başlar."],
 ["Müşteriyi misafir karşılama ekranı karşılar:", "wifi şifresi, iletişim, rezervasyon, sosyal medya.", "Ve bu ekrandan direkt menüye geçebilir."],
 ["Menüde kampanyalarınızı müşteri anında görür.", "Dilerse dil seçeneğine dokunup 29 farklı dilden kendi dilini seçebilir."],
 ["Ürüne dokunur, içeriğini ve alerjenlerini görür.", "Aradığını kolayca bulur.", "İstediği içeriği filtreler:", "isterse karbonhidrat türüne, isterse protein türüne göre.", "Beğendiğini tek dokunuşla sepete ekler."],
 ["Aklına takılan olursa menüyü bilen asistan yanıtlar,", "önerdiği ürünü tek dokunuşla sepete ekler."],
 ["Ürün notunu yazar:", "acısız olsun.", "Siparişi gönderir,", "sipariş masa adıyla servis panelinize düşer."],
 ["Garson mu lazım?", "Tek dokunuş.", "Hesap mı?", "Bir dokunuş daha.", "İstek masa adıyla ekibinize iletilir."],
 ["Memnun kalan müşteri, hesabını istediği an puanlamaya yönlendirilir.", "Böylece puanlarınız artar.", "QR Menu Official."]]
PHR = [(si, p) for si, s in enumerate(SC) for p in s]
chunks = segs(-40, 0.25)
print('dur %.3f  blok=%d  ifade=%d' % (DUR, len(chunks), len(PHR)))
for c in chunks: print('  %.3f-%.3f' % tuple(c))
if len(chunks) != len(PHR):
    print('UYARI: blok sayısı ifade sayısıyla eşleşmiyor; timing.json elle gözden geçirilmeli'); sys.exit(2)
V = 'aeıioöuüAEIİOÖUÜ'
SPOKEN = {'29': 'yirmi dokuz', 'QR': 'kü ar', 'Menu': 'menü', 'Official': 'ofişıl', 'wifi': 'vay fay'}
def syl(w):
    w = SPOKEN.get(re.sub(r'[^\wçğıöşüÇĞİÖŞÜ]', '', w), w)
    return max(1, sum(ch in V for ch in w))
words = []; scenes = []
for (si, ph), (a, b) in zip(PHR, chunks):
    ws = ph.split(); ss = [syl(w) for w in ws]; tot = sum(ss); k = (b - a) / tot; c = a
    for w, s in zip(ws, ss): words.append({'w': w, 'a': round(c, 3), 'b': round(c + s * k, 3), 'scene': si + 1}); c += s * k
# sahne sınırı = sahneler arası sessizliğin ortası; son sınır = ses süresi + 0.5
first = {}; last = {}
for (si, ph), ch in zip(PHR, chunks): first.setdefault(si, ch[0]); last[si] = ch[1]
bounds = [0.0] + [round((last[i] + first[i+1]) / 2, 3) for i in range(7)] + [round(DUR + 0.5, 3)]
def wt(word, nth=1):
    k = 0
    for w in words:
        if re.sub(r'[^\wçğıöşüÇĞİÖŞÜ]', '', w['w']).lower().startswith(word):
            k += 1
            if k == nth: return w['a']
    raise KeyError(word)
W = {'wifi': wt('wifi'), 'iletisim': wt('iletişim'), 'rezervasyon': wt('rezervasyon'), 'sosyal': wt('sosyal'), 'menuye': wt('menüye'),
     'dokunup': wt('dokunup'), 'alerjen': wt('alerjen'), 'isterse1': wt('isterse', 1), 'karbonhidrat': wt('karbonhidrat'), 'protein': wt('protein'),
     'tek': wt('tek', 3), 'bir': wt('bir', 1), 'puanlama': wt('puanlamaya'), 'qrmenu': round(chunks[-1][0], 3)}
# Hece oranı tahminini 30.1-33.6 bloğundaki enerji vadileriyle (10 ms zarf) düzeltme: 'kar-' 30.62, 'pro-' 32.50
REFINE = {'karbonhidrat': 30.62, 'protein': 32.50}
W.update(REFINE)
res = {'source': src.split('/')[-1], 'duration': round(DUR, 3), 'video_duration': bounds[-1], 'bounds': bounds,
       'chunks': [[round(a, 3), round(b, 3)] for a, b in chunks], 'phrases': [p for _, p in PHR], 'phrase_scene': [si + 1 for si, _ in PHR],
       'words': W, 'word_list': words}
json.dump(res, open(out, 'w'), ensure_ascii=False, indent=1)
print('sınırlar', bounds); print('kelimeler', W)
