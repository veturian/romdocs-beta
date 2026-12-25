#!/usr/bin/env python3
"""Turn a single-file guide into per-hack data.  extract.py <page.html> <slug> [--shared]
--shared also (re)writes src/ (design and code) from that page."""
import sys,re,json,base64,hashlib,pathlib,html
ROOT=pathlib.Path(__file__).resolve().parent.parent
page,slug=sys.argv[1],sys.argv[2]; shared='--shared' in sys.argv
s=open(page,encoding='utf-8').read()
GROUPS={'dex':['DX','EDGES'],'moves':['MV'],'sprites':['IM','PL','SPR','FORMS','GEN'],
 'encounters':['DATA','DAYPARTS','DEX','NAMEKEY','FALT','FNAME'],'items':['ITEMS','ITIMG'],'info':['INFO']}
NAMES=[n for g in GROUPS.values() for n in g]
def const(n):
    m=list(re.finditer(r'^const %s=(.*);\s*$'%n,s,re.M)); assert len(m)<=1,n
    if not m: return None,None
    return m[0],json.loads(m[0][1])
data={n:const(n)[1] for n in NAMES}
for n in ('FALT','FNAME','GEN'): data[n]=data[n] or {}
def png(b):
    raw=base64.b64decode(b); h=hashlib.sha1(raw).hexdigest()[:14]
    d=ROOT/'sprites'; d.mkdir(exist_ok=True); (d/(h+'.png')).write_bytes(raw); return h
data['IM']=[png(b) for b in data['IM']]; data['ITIMG']=[png(b) for b in data['ITIMG']]
out=ROOT/'hacks'/slug/'data'; out.mkdir(parents=True,exist_ok=True)
for f,ns in GROUPS.items():
    (out/(f+'.json')).write_text(json.dumps({n:data[n] for n in ns},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
def one(p): m=re.search(p,s,re.S); return m[1] if m else ''
links=one(r'<span class="by">Hack created by <b>.*?</b></span>(.*?)</div><div class="tools">')
cfg={'slug':slug,'name':json.loads(one(r'\nconst HACKNAME=(.*?);\n')),'region':json.loads(one(r'\nconst REGION=(.*?);\n')),
 'version':html.unescape(one(r'<span class="ver">(.*?)</span>')),'creator':html.unescape(one(r'Hack created by <b>(.*?)</b>')),'links':links}
(ROOT/'hacks'/slug/'hack.json').write_text(json.dumps(cfg,ensure_ascii=False,indent=1)+'\n',encoding='utf-8')
if not shared: print('data written for',slug); sys.exit()

# ---------- shared design and code ----------
css='\n'.join(re.findall(r'<style[^>]*>(.*?)</style>',s[:s.index('</head>')],re.S))
(ROOT/'src'/'app.css').write_text(css,encoding='utf-8')
b0=s.index('<body>')+6; b1=s.index('<script>\n',b0)
body=s[b0:b1]
def sub(a,b):
    global body; assert a in body,a[:60]; body=body.replace(a,b)
sub('<a class="hb" href="https://romdocs.app/">','<a class="hb" href="{{HOME}}">')
sub('<h1>Pokémon %s<span class="ver">%s</span>'%(html.escape(cfg['name']),html.escape(cfg['version'])),'<h1>Pokémon {{NAME}}<span class="ver">{{VERSION}}</span>')
sub('Hack created by <b>%s</b>'%html.escape(cfg['creator']),'Hack created by <b>{{CREATOR}}</b>')
sub(links,'{{LINKS}}')
body=body.replace('>%s</button><button type="button" data-m="nat"'%html.escape(cfg['region']),'>{{REGION}}</button><button type="button" data-m="nat"')
def img(m):
    raw=base64.b64decode(m[2]); n=hashlib.sha1(raw).hexdigest()[:10]+'.'+m[1].split('+')[0]
    d=ROOT/'src'/'img'; d.mkdir(exist_ok=True); (d/n).write_bytes(raw); return '{{UP}}assets/img/'+n
body=re.sub(r'data:image/([a-z+]+);base64,([A-Za-z0-9+/=]{100,})',img,body)
(ROOT/'src'/'body.html').write_text(body,encoding='utf-8')
main_end=s.index('</script>',b1); main=s[b1+9:main_end]
tidy=one(r'<script id="rd-tidyjs">(.*?)</script>')
for n in NAMES+['HACKNAME','REGION']:
    main,c=re.subn(r'^const %s=.*;\s*$'%n,'',main,flags=re.M)
def rep(a,b,count=None):
    global main
    k=main.count(a); assert k and (count is None or k==count),(a,k); main=main.replace(a,b)
# sprites become shared files instead of inline text
rep("const U=b=>'data:image/png;base64,'+(typeof b==='number'?IM[b]:b);","const U=b=>typeof b==='number'?RD.site+'sprites/'+IM[b]+'.png':'data:image/png;base64,'+b;",1)
rep("const iU=i=>'data:image/png;base64,'+ITIMG[i];","const iU=i=>RD.site+'sprites/'+ITIMG[i]+'.png';",1)
main=main.replace('<img alt="" src="${U(SPR','<img loading="lazy" alt="" src="${U(SPR').replace('<img alt="" src="${iU(','<img loading="lazy" alt="" src="${iU(')
# the router reads and writes real addresses instead of #
rep("if(location.hash===h)window.dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=h;","RT.go(h);",1)
rep("closest('a[href^=\"#\"]')","closest('a[data-h],a[href^=\"#\"]')",1)
rep("const h=a.getAttribute('href');","const h=a.dataset.h||a.getAttribute('href');",1)
main=main.replace('location.hash.slice(1)','RT.hash().slice(1)').replace('location.hash.split(','RT.hash().split(')
main=re.sub(r"location\.hash=('#[\w/]*'(\+[\w.]+)?)",r"RT.go(\1)",main)
assert 'location.hash' not in main,[main[m.start()-80:m.end()+40] for m in re.finditer('location.hash',main)]
(ROOT/'src'/'app.js').write_text(main.strip()+'\n'+tidy.strip()+'\n',encoding='utf-8')
print('data and shared files written')
