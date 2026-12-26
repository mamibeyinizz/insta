#!/usr/bin/env python3
"""Telifsiz, döngüye uygun (seamless) 1080x1920 arka plan videoları üretir.
Kullanım: python3 scripts/arkaplan_uret.py [sis|marka|hepsi] [--sure 30]
Çıktı: arkaplan/sis.mp4, arkaplan/sis_mor.mp4, arkaplan/marka.mp4 (sessiz, H.264, 30fps)."""
import argparse, math, subprocess, tempfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

KOK = Path(__file__).resolve().parent.parent
W, H, FPS = 1080, 1920, 30


def periyodik_gurultu(w, h, beta, seed):
    """FFT tabanlı 1/f^beta gürültü; kenarları birbirine bağlı (yatayda kesintisiz döngü)."""
    rng = np.random.default_rng(seed)
    fx, fy = np.fft.fftfreq(w)[None, :], np.fft.fftfreq(h)[:, None]
    f = np.sqrt(fx**2 + fy**2); f[0, 0] = 1
    spek = (rng.normal(size=(h, w)) + 1j * rng.normal(size=(h, w))) / f**beta
    n = np.real(np.fft.ifft2(spek))
    return (n - n.min()) / (n.max() - n.min())


def renklendir(n, renkler):
    xs = np.linspace(0, 1, len(renkler)); r = np.array(renkler, float)
    return np.stack([np.interp(n, xs, r[:, i]) for i in range(3)], -1)


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args], check=True)


def cikis(sure):
    return ["-t", str(sure), "-r", str(FPS), "-an", "-c:v", "libx264", "-preset", "slow",
            "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart"]


def sis(sure, tmp, mor=False, palet=None, cikti=None):
    tw = W * 2  # doku genişliği = bir döngüde kat edilen mesafe
    katmanlar = []
    for i, (beta, seed) in enumerate([(1.6, 7), (1.9, 21)]):
        n = periyodik_gurultu(tw // 2, H // 2, beta, seed) ** 1.6
        # dikeyde üstten alta hafif aydınlık (ufuk hissi)
        n = n * (0.55 + 0.45 * np.linspace(1, 0.35, H // 2)[:, None])
        img = renklendir(n, palet or [(4, 16, 22), (14, 48, 56), (52, 92, 96), (150, 170, 165)])
        im = Image.fromarray(img.astype(np.uint8)).resize((tw, H), Image.BICUBIC)
        p = Path(tmp, f"sis{i}.png")
        Image.fromarray(np.tile(np.asarray(im), (1, 2, 1))).save(p)  # 2x yan yana -> crop taşmaz
        katmanlar.append(p)
    hiz = tw / sure
    # mor: blend'i YUV düzleminde yapar -> petrol mavisi mora/eflatuna kayar (bilinçli efekt)
    fmt = "" if mor else "format=gbrp,"
    fc = (f"[0]{fmt}crop={W}:{H}:x='mod(t*{hiz},{tw})':y=0[a];"
          f"[1]{fmt}crop={W}:{H}:x='{tw}-mod(t*{hiz},{tw})':y=0[b];"
          "[a][b]blend=all_mode=screen:all_opacity=0.55,vignette=PI/4.5,format=yuv420p")
    ffmpeg("-loop", "1", "-framerate", str(FPS), "-i", str(katmanlar[0]),
           "-loop", "1", "-framerate", str(FPS), "-i", str(katmanlar[1]),
           "-filter_complex", fc, *cikis(sure), str(KOK / (cikti or f"arkaplan/{'sis_mor' if mor else 'sis'}.mp4")))


def yildiz(d, cx, cy, R, r, renk, kalinlik):
    pts = [(cx + (R if i % 2 == 0 else r) * math.sin(math.radians(i * 22.5)),
            cy - (R if i % 2 == 0 else r) * math.cos(math.radians(i * 22.5))) for i in range(16)]
    d.line(pts + [pts[0]], fill=renk, width=kalinlik, joint="curve")


def marka(sure, tmp):
    # zemin: profil resmiyle aynı zümrüt radyal geçiş
    yy, xx = np.mgrid[0:H, 0:W]
    dist = np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H * 0.45) / H) ** 2) / 0.62
    zemin = renklendir(np.clip(dist, 0, 1), [(20, 87, 79), (9, 50, 45), (4, 28, 26)])
    Image.fromarray(zemin.astype(np.uint8)).save(Path(tmp, "zemin.png"))
    # desen: iç içe sekiz köşeli yıldızlar, soluk altın (şeffaf PNG)
    S = 2400
    desen = Image.new("RGBA", (S, S)); d = ImageDraw.Draw(desen)
    altin = (212, 169, 79)
    for k, (R, a, w) in enumerate([(1150, 38, 4), (900, 55, 5), (650, 70, 6), (420, 55, 5)]):
        yildiz(d, S / 2, S / 2, R, R * 0.7654, altin + (a,), w)
        d.ellipse([S/2 - R*0.72, S/2 - R*0.72, S/2 + R*0.72, S/2 + R*0.72], outline=altin + (a // 2,), width=3)
    desen = desen.filter(ImageFilter.GaussianBlur(1.2))
    desen.save(Path(tmp, "desen.png"))
    # 45° / döngü -> 8 katlı simetri sayesinde kesintisiz döngü
    fc = (f"[1]rotate=a='PI/4*t/{sure}':c=none:ow={S}:oh={S}[r];"
          f"[0][r]overlay=x=(W-w)/2:y=(H-h)/2*0.9,vignette=PI/5,format=yuv420p")
    ffmpeg("-loop", "1", "-framerate", str(FPS), "-i", str(Path(tmp, "zemin.png")),
           "-loop", "1", "-framerate", str(FPS), "-i", str(Path(tmp, "desen.png")),
           "-filter_complex", fc, *cikis(sure), str(KOK / "arkaplan/marka.mp4"))


def nur(sure, tmp):
    """Koyu turkuaz zeminde yükselen altın ışık taneleri (kesintisiz döngü, sure = döngü)."""
    rng = np.random.default_rng(5)
    yy = np.linspace(0, 1, H)[:, None, None]
    zemin = Image.fromarray((np.array([2, 14, 24]) * (1 - yy) + np.array([8, 62, 74]) * yy
                             + np.zeros((H, W, 3))).astype(np.uint8))
    taneler = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(3, 11), int(rng.integers(1, 3)),
                rng.uniform(0, 6.28)) for _ in range(110)]
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", *cikis(sure),
                          str(KOK / "arkaplan/nur.mp4")], stdin=subprocess.PIPE)
    for k in range(sure * FPS):
        f = k / (sure * FPS)
        isik = Image.new("RGB", (W // 2, H // 2))
        d = ImageDraw.Draw(isik)
        for x, y, r, tur, faz in taneler:
            cy = (y - f * H * tur) % H
            cx = x + 30 * math.sin(2 * math.pi * f * tur + faz)
            a = 0.45 + 0.35 * math.sin(2 * math.pi * f * 3 + faz)
            d.ellipse([(cx - r) / 2, (cy - r) / 2, (cx + r) / 2, (cy + r) / 2],
                      fill=(int(230 * a), int(190 * a), int(100 * a)))
        isik = isik.filter(ImageFilter.GaussianBlur(3)).resize((W, H), Image.BILINEAR)
        p.stdin.write(ImageChops.screen(zemin, isik).tobytes())
    p.stdin.close()
    if p.wait():
        raise SystemExit("ffmpeg hatası")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("tur", nargs="?", default="hepsi", choices=["sis", "mor", "gece", "sabah", "gumus", "bordo", "nur", "marka", "hepsi"])
    ap.add_argument("--sure", type=int, default=30, help="döngü süresi (sn)")
    a = ap.parse_args()
    (KOK / "arkaplan").mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        if a.tur in ("sis", "hepsi"): sis(a.sure, tmp)
        if a.tur in ("mor", "hepsi"): sis(a.sure, tmp, mor=True)
        if a.tur == "nur": nur(12, tmp)
        if a.tur == "bordo":
            # bordo-gül: Kevser (bolluk, Havz-ı Kevser); önceki paletlerden farklı sıcak-koyu ton
            sis(a.sure, tmp, palet=[(30, 6, 8), (92, 18, 22), (172, 52, 52), (236, 132, 118)], cikti="arkaplan/bordo.mp4")
        if a.tur == "gumus":
            # gümüş-gri sis: Nâs (sakin, koruyucu ton); diğer sürümlerden farklı nötr palet
            sis(a.sure, tmp, palet=[(20, 26, 34), (66, 78, 94), (142, 156, 170), (236, 240, 244)], cikti="arkaplan/gumus.mp4")
        if a.tur == "sabah":
            # şafak: koyu mor-lacivert zeminden sıcak kehribar ufka (Felak: "sabahın Rabbi")
            sis(a.sure, tmp, palet=[(14, 8, 26), (46, 24, 52), (128, 70, 52), (232, 168, 96)], cikti="arkaplan/sabah.mp4")
        if a.tur == "gece":
            # gece mavisi + altın: mor paletten tamamen farklı
            sis(a.sure, tmp, palet=[(3, 6, 18), (10, 18, 48), (26, 40, 84), (110, 96, 58)], cikti="arkaplan/gece.mp4")
        if a.tur in ("marka", "hepsi"): marka(a.sure, tmp)
