# Anlatım + ffmpeg ile sentezlenmiş çok hafif SFX (tık / whoosh / bildirim), müzik yok -> loudnorm 2 geçiş (-14 LUFS, TP -1) -> 48 kHz stereo wav
# kullanım: python3 make_audio.py <anlatım> <timing.json> <kayıt/markers.json> <edit_report.json> <çıktı.wav>
import subprocess, json, sys, re, os
narr, tim, mk, er, out = sys.argv[1:6]
T = json.load(open(tim)); M = json.load(open(mk)); E = json.load(open(er)); B = T['bounds']; D = T['video_duration']
FF = ['ffmpeg', '-y', '-hide_banner', '-nostats']
def run(a):
    r = subprocess.run(a, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-1500:]); raise SystemExit(1)
    return r.stderr
def rec2audio(seg, r):   # kayıt zamanı -> video zamanı (kurgu eşlemesinin tersi)
    for s in E['segments']:
        sg, r0, r1 = s['rec']; a0, a1 = s['audio']
        if sg == seg and r0 - 1e-3 <= r <= r1 + 1e-3 and a1 - a0 > 0.01:
            sp = max(s['speed'], 0.8); fr = s['freeze_s'] if s['speed'] < 0.8 else 0
            return a0 + fr + (r - r0) / sp
    return None
ev = []
for m in M['markers']:
    if m['name'].startswith('tap:'):
        a = rec2audio(m['seg'], m['t'])
        if a is not None and a < T['words']['qrmenu'] - 0.4: ev.append(('tap', a))
ev.append(('tap', 3.15))                                              # sahne 1 bağlantı çipi
for b in B[1:8]: ev.append(('whoosh', b - 0.18))
ev.append(('whoosh', T['words']['qrmenu'] - 0.5))
# bildirimler: kayıtta görülen gerçek onay anları (kare incelemesi): sipariş bildirimi, garson ✓, hesap ✓, puanlama paneli
for seg, r in (('B', 31.70), ('B', 32.55), ('B', 64.45), ('B', 66.90)):
    a = rec2audio(seg, r)
    if a is not None: ev.append(('notify', a))
ev.sort(key=lambda x: x[1])
SRC = {
 'tap': "aevalsrc='0.9*sin(2*PI*1900*t)*exp(-t*95)+0.35*sin(2*PI*3400*t)*exp(-t*160)':s=48000:d=0.06",
 'whoosh': "anoisesrc=d=0.42:c=pink:r=48000:a=0.8:seed=7,highpass=f=350,lowpass=f=2600,afade=t=in:d=0.2:curve=qsin,afade=t=out:st=0.2:d=0.22:curve=qsin",
 'notify': "aevalsrc='0.6*sin(2*PI*880*t)*exp(-t*7)+0.45*sin(2*PI*1318.5*(t-0.11))*exp(-(t-0.11)*7)*gt(t,0.11)':s=48000:d=0.6",
}
GAIN = {'tap': -30, 'whoosh': -31, 'notify': -29}   # dBFS tepe hedefleri; doğrulama aşağıda (anlatımdan >=18 dB alçak)
inputs = []; fc = []
for i, (k, a) in enumerate(ev):
    inputs += ['-f', 'lavfi', '-i', SRC[k]]
    fc.append(f"[{i}:a]aformat=channel_layouts=mono,volume={GAIN[k]}dB,adelay={int(a*1000)}:all=1,apad=whole_dur={D}[e{i}]")
fc.append(''.join(f'[e{i}]' for i in range(len(ev))) + f"amix=inputs={len(ev)}:normalize=0:duration=longest,atrim=0:{D},pan=stereo|c0=c0|c1=c0[sfx]")
run(FF + inputs + ['-filter_complex', ';'.join(fc), '-map', '[sfx]', '-ar', '48000', '-c:a', 'pcm_f32le', out + '.sfx.wav'])
run(FF + ['-i', narr, '-af', f'aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur={D},atrim=0:{D}', '-c:a', 'pcm_f32le', out + '.narr.wav'])
def lufs(f):
    s = run(FF + ['-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', s)[-1]); mx = max(float(x) for x in re.findall(r'M:\s*(-?[\d.]+)', s) if float(x) > -120)
    return I, mx
In, Mn = lufs(out + '.narr.wav'); Is, Ms = lufs(out + '.sfx.wav')
print('anlatım I=%.1f LUFS maxM=%.1f | sfx maxM=%.1f  -> fark (anlatım I - sfx maxM) = %.1f dB' % (In, Mn, Ms, In - Ms))
assert In - Ms >= 18, 'SFX anlatıma göre fazla yüksek'
run(FF + ['-i', out + '.narr.wav', '-i', out + '.sfx.wav', '-filter_complex', '[0:a][1:a]amix=inputs=2:normalize=0[m]', '-map', '[m]', '-c:a', 'pcm_f32le', out + '.pre.wav'])
TP = -1.5
j = run(FF + ['-i', out + '.pre.wav', '-af', f'loudnorm=I=-14:TP={TP}:LRA=11:print_format=json', '-f', 'null', '-'])
m = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', j, re.S).group(0))
af = (f"loudnorm=I=-14:TP={TP}:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,"
      f"alimiter=limit=0.84:attack=3:release=60:level=false,afade=t=out:st={D-0.35}:d=0.35,aresample=48000")
run(FF + ['-i', out + '.pre.wav', '-af', af, '-ar', '48000', '-c:a', 'pcm_s24le', out])
json.dump({'events': [[k, round(a, 3)] for k, a in ev], 'narr_I': In, 'sfx_maxM': Ms, 'diff_dB': round(In - Ms, 1)}, open(out + '.events.json', 'w'), indent=1)
for f in ('.sfx.wav', '.narr.wav', '.pre.wav'): os.remove(out + f)
print('olay', len(ev), 'done', out)
