import subprocess,re,urllib.parse,sys
K='font/'; UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
def g(u,o=None):
    for _ in range(4):
        r=subprocess.run(['curl','-s','-m','25','-A',UA,u]+(['-o',o] if o else []),capture_output=True)
        if r.returncode==0: return r.stdout.decode('utf8','ignore') if not o else 1
    print('olmadı',u)
def blok(css): return re.findall(r'/\* ([\w-]+) \*/\s*@font-face \{(.*?)\}',css,re.S)
css=[]
for fam,wg,subs,ad in [('Manrope','200..800',['latin','latin-ext','cyrillic','greek','vietnamese'],'manrope'),('Plus Jakarta Sans','200..800',['latin','latin-ext'],'jakarta')]:
    c=g('https://fonts.googleapis.com/css2?family='+fam.replace(' ','+')+':wght@'+wg+'&display=block')
    for s,b in blok(c):
        if s in subs:
            u=re.search(r'url\((.*?)\)',b)[1]; r=re.search(r'unicode-range: (.*?);',b)[1]; f=f'{ad}-{s}.woff2'; g(u,K+f); css.append(f'@font-face{{font-family:"{fam}";font-weight:200 800;src:url(varlik/font/{f}) format("woff2");unicode-range:{r}}}')
T={'Noto Sans Arabic':'العربيةفارسیكباب أضنة تقليدي ولذيذ دقيقة','Noto Sans Hebrew':'עברית','Noto Sans Thai':'ไทย','Noto Sans Devanagari':'हिन्दी','Noto Sans SC':'中文','Noto Sans JP':'日本語','Noto Sans KR':'한국어'}
for fam,t in T.items():
    c=g('https://fonts.googleapis.com/css2?family='+fam.replace(' ','+')+':wght@400;700&display=block&text='+urllib.parse.quote(t))
    for i,(u) in enumerate(re.findall(r'url\((.*?)\)',c)):
        w=re.findall(r'font-weight: (\d+)',c)[i]; f=fam.lower().replace('noto sans ','noto-').replace(' ','')+f'-{w}.woff2'; g(u,K+f); css.append(f'@font-face{{font-family:"{fam}";font-weight:{w};src:url(varlik/font/{f}) format("woff2")}}')
open(K+'font.css','w').write('\n'.join(css)+'\n'); print(len(css))
