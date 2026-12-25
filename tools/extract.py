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
# two game modes: a second set of encounter tables beside the first
second=None
if 'DATA_G=' in s:
    D_=json.JSONDecoder()
    data['DATA']=D_.raw_decode(s,s.index('let DATA=')+9)[0]
    second=D_.raw_decode(s,s.index('DATA_G=')+7)[0]
for n in ('FALT','FNAME','GEN'): data[n]=data[n] or {}
mf=re.search(r'^const FOVR=(.*);\s*$',s,re.M)   # moves and stats that differ by form
if mf: data['FALT']={**data['FALT'],**json.loads(mf[1])}
data['INFO']=data['INFO'] or []
for n in ('ITEMS','ITIMG','DAYPARTS'): data[n]=data[n] or []   # no Items tab, no times of day   # a hack with no Info tab
def png(b):
    raw=base64.b64decode(b); h=hashlib.sha1(raw).hexdigest()[:14]
    d=ROOT/'sprites'; d.mkdir(exist_ok=True); (d/(h+'.png')).write_bytes(raw); return h
data['IM']=[png(b) for b in data['IM']]; data['ITIMG']=[png(b) for b in data['ITIMG']]
# an Info tab written straight into the page: carry its markup and the styles that dress it
def own_info():
    a=s.find('<div id="info" hidden>')
    if a<0 or data['INFO']: return
    inner=s[a+len('<div id="info" hidden>'):s.index('<script',a)].rstrip()
    depth=0
    for m in re.finditer(r'<(/?)div\b',inner):
        depth+=-1 if m[1] else 1
        if depth<0: inner=inner[:m.start()]; break
    if not inner.strip(): return
    names={c for x in re.findall(r'class="([^"]+)"',inner) for c in x.split()}
    css=re.sub(r'/\*.*?\*/|@font-face\{[^}]*\}','','\n'.join(re.findall(r'<style[^>]*>(.*?)</style>',s[:s.index('</head>')],re.S)),flags=re.S)
    def rules(text):
        out,i='',0
        while (j:=text.find('{',i))>=0:
            sel=text[i:j].strip(); d=1; k=j+1
            while d and k<len(text): d+={'{':1,'}':-1}.get(text[k],0); k+=1
            body=text[j+1:k-1]; i=k
            if sel.startswith('@media'):
                inside=rules(body); out+=sel+'{'+inside+'}' if inside else ''
                continue
            if sel.startswith('@'): continue
            keep=[x.strip() for x in sel.split(',') if '#info' in x or set(re.findall(r'\.([\w-]+)',x))&names]
            if keep: out+=','.join(x if '#info' in x else '#info '+x for x in keep)+'{'+body+'}'
        return out
    data['INFOHTML']=inner; data['INFOCSS']=rules(css); data['INFO']=[{'k':'about','t':'Info','b':[]}]
    GROUPS['info']=['INFO','INFOHTML','INFOCSS']
own_info()
# two versions of the game in one guide: the second one is a set of changes laid over the first
ma=re.search(r'^const ALT=(\{.*\});\s*$',s,re.M)
if ma and 'id="vsw"' in s:
    data['ALT']=json.loads(ma[1]); data['ALT']['IM']=[png(b) for b in data['ALT']['IM']]
    box=s[s.index('id="vsw"'):]; box=box[:box.index('</div>')]
    data['VERSIONS']=[list(x) for x in re.findall(r'data-v="(\w+)"[^>]*>([^<]+)<',box)]
    GROUPS['alt']=['ALT','VERSIONS']
mR=re.search(r'\bconst ROAM=(\{[^}]*\});',s)
if second is not None:
    box=s[s.index('const MODEBAR='):]; box=box[:box.index('</div>')]
    data['ALT']={'DATA':second}
    data['VERSIONS']=[['c' if n=='0' else 'g',l] for n,l in re.findall(r'setMode\((\d)\)"[^>]*>([^<]+)</button>',box)]
    GROUPS['alt']=['ALT','VERSIONS']
mg=re.search(r'\bconst ALT=(\[.*?\]);',s)
if mg:
    data['FGROUPS']=json.loads(mg[1]); GROUPS['dex']=['DX','EDGES','FGROUPS']
out=ROOT/'hacks'/slug/'data'; out.mkdir(parents=True,exist_ok=True)
for f,ns in GROUPS.items():
    (out/(f+'.json')).write_text(json.dumps({n:data[n] for n in ns},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
def one(p): m=re.search(p,s,re.S); return m[1] if m else ''
links=one(r'<span class="by">Hack created by <b>.*?</b></span>(.*?)</div><div class="tools">')
# the Atlas: one format, whichever way the guide wrote it
def atlas():
    blob=lambda i:re.search(r'<script id="%s" type="application/json">(.*?)</script>'%i,s,re.S)
    if not blob('atlasdata'): return
    A=json.loads(blob('atlasdata')[1]); js=s[s.index('function atlasBoot'):]
    def save(b64,ext):
        raw=base64.b64decode(b64); h=hashlib.sha1(raw).hexdigest()[:14]; (ROOT/'sprites'/(h+'.'+ext)).write_bytes(raw); return h
    A['imgs']=[save(x,'webp') for x in json.loads(blob('atlasimgs')[1])]
    P=A.get('portraits') or []
    A['portraits']={k:save(v,'png') for k,v in P.items()} if isinstance(P,dict) else [save(v,'png') for v in P]
    m=re.search(r"REGIONS=\[[^\]]*\],RNAME=\{([^}]*)\}",js)
    if m: A['regions']=[list(x) for x in re.findall(r"(\w+):'([^']*)'",m[1])]
    elif "REGION==='Johto'" in js or "['Johto','Kanto']" in js: A['regions']=[['Johto','Johto'],['Kanto','Kanto']]
    else:
        w=re.search(r"viewNames=\{world:'([^']*)'\}",js); A['regions']=[['world',w[1] if w else 'Overview']]
    if len(A['regions'])==1:
        for x in A['maps']: x['region']=A['regions'][0][0]
    e=re.search(r'<div class="eyebrow">(.*?)</div>',s); A['eyebrow']=html.unescape(e[1]) if e else ''
    area={a['name']:a for a in data['DATA']}
    subs=lambda x:{r.get('sub') or '' for r in area.get(x['name'],{}).get('rows',[])}
    # which of an area's tables belong to which map
    if 'const floors=' in js:
        for x in A['maps']: x['ws']=sorted(t for t in subs(x) if x.get('roomLabel') in t.split(', '))
    # item pins that only point at the Items list get their kind and note written in
    if 'l[2]===p[5]' in js:
        items={o['k']:o for o in data['ITEMS']}
        for x in A['maps']:
            pins=[]
            for p in x['pins']:
                if p[0]!='item': pins.append(p); continue
                l=next((l for l in items.get(p[3],{}).get('loc',[]) if l[0]==x['name'] and (p[5]=='?' or l[2]==p[5])),None)
                if not l: continue
                note=' · '.join(n for n in ('inside the building at this door' if len(p)>6 and p[6]=='in' else '',l[3] if len(l)>3 else '') if n)
                pins.append(p[:5]+[l[2],note])
            x['pins']=pins
    (out/'atlas.json').write_text(json.dumps({'ATLAS':A},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
atlas()
def lit(n,src):
    m=re.search(r'^const %s=\{(.*?)\};'%n,src,re.M); return dict(re.findall(r"'?([\w ]+?)'?:'([^']*)'",m[1])) if m else {}
over={n:lit(n,s) for n in ('KIND','KINDL','rodCls')}
app=(ROOT/'src/app.js').read_text(encoding='utf-8')
over={n:{k:v for k,v in d.items() if lit(n,app).get(k)!=v} for n,d in over.items()}
over={n:d for n,d in over.items() if d}
mc=re.search(r'^const ITCATS\s*=(\[.*\]);\s*$',s,re.M); ma=re.search(r'^const ITCATS\s*=(\[.*?\]);',app,re.M)
if mc and ma and json.loads(mc[1])!=json.loads(ma[1]): over['ITCATS']=json.loads(mc[1])
mr=re.search(r'\bROAMONLY=(\[[^\]]*\])',s)
if mr: over['ROAMONLY']=json.loads(mr[1])
def cst(n,alt):
    v=one(r'\nconst %s=(.*?);\n'%n); return json.loads(v) if v else alt
if not links: links=one(r'Hack created by <b>.*?</b></span>(<a class="dl".*?</a>)')
if mR: over['ROAM']=json.loads(mR[1])
cfg={'slug':slug,'name':cst('HACKNAME',html.unescape(one(r'<h1>Pokémon ([^<]+?)<'))),'region':cst('REGION',''),
 'version':html.unescape(one(r'<span class="ver">(.*?)</span>')),'creator':html.unescape(one(r'Hack created by <b>(.*?)</b>')),'links':links}
if "' ft '" in s: cfg['units']='imperial'
if over: cfg['over']=over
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
