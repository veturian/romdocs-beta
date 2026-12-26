import base64
#!/usr/bin/env python3
"""Build the whole site into _site/ from src/ (shared) and hacks/<slug>/ (data)."""
import json,re,html,shutil,hashlib,pathlib
import story
R=pathlib.Path(__file__).resolve().parent.parent; OUT=R/'_site'
shutil.rmtree(OUT,ignore_errors=True); (OUT/'assets').mkdir(parents=True)
site=json.loads((R/'site.json').read_text())
E_=lambda x:html.escape(str(x))
import unicodedata
def slugify(t):
    t=''.join(c for c in unicodedata.normalize('NFD',t) if not '\u0300'<=c<='\u036f').replace('♀','-f').replace('♂','-m')
    return re.sub(r'[^a-z0-9]+','-',t.lower()).strip('-')
body=(R/'src/body.html').read_text(encoding='utf-8')
# Runs before the first paint: the saved theme and text size, and nothing on screen until the page
# asked for is drawn. Without JavaScript none of this applies, so the plain text version still shows.
EARLY=("<script>(function(d){var t,s;try{t=localStorage.getItem('theme');s=localStorage.getItem('fsIdx')}catch(e){}"
  "if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;"
  "s=[14,15.5,17,19,21,24][s];if(s)d.style.fontSize=s+'px';d.classList.add('booting');"
  "setTimeout(function(){d.classList.remove('booting')},12000)})(document.documentElement)</script>")
h=hashlib.sha1()
for f in sorted(p for p in (R/'src').rglob('*') if p.is_file()): h.update(f.read_bytes())
av=h.hexdigest()[:8]
for f in ('app.css','app.js','trainers.js','team.js','atlas.js','router.js','loader.js'): shutil.copy(R/'src'/f,OUT/'assets'/f)
shutil.copy(R/'src/sw.js',OUT/'sw.js'); shutil.copytree(R/'sprites',OUT/'sprites'); shutil.copytree(R/'src/img',OUT/'assets/img')
urls=[]; guides=[]
# Every guide looks the same. A hack may only switch things off, with "hide" in its hack.json.
HIDE_TABS={'trainers','items','info','team'}
HIDE_MON={'moves':2,'held':3,'ability':4,'nature':5,'evs':6,'ivs':8}   # position in a trainer's Pokémon
ROLES={'','gym','elite','rival','boss'}                        # the only card styles (see app.css)
def apply_hide(D,hide,slug):
    bad=[h for h in hide if h not in HIDE_TABS and h.removeprefix('trainer.') not in HIDE_MON]
    assert not bad,'%s: unknown "hide" value %s'%(slug,bad)
    if 'trainers' in hide: D['TRN']=None
    if 'team' in hide: D['TY']=None
    if 'items' in hide: D['ITEMS'],D['ITIMG']=[],[]
    if 'info' in hide: D['INFO']=[]
    for h in hide:
        i=HIDE_MON.get(h.removeprefix('trainer.'))
        if h.startswith('trainer.') and D['TRN']:
            for team in D['TRN']['teams']:
                for m in team: m[i]=[] if i==2 else None
    return hide
def report(D,cfg,slug):
    """What a guide is still missing, printed on every build."""
    nk=D['NAMEKEY'];seen=set()
    def walk(x):
        if isinstance(x,str):
            if x in nk: seen.add(nk[x])
        elif isinstance(x,dict):
            for v in x.values(): walk(v)
        elif isinstance(x,list):
            for v in x: walk(v)
    walk([r for a in D['DATA'] for r in a['rows']])
    link={}
    for e in D['EDGES']:
        link.setdefault(e['a'],set()).add(e['b']);link.setdefault(e['b'],set()).add(e['a'])
    if 'manaphy' in seen: seen.add('phione')
    done=set();lost=[]
    for c in D['DX']:
        if c['k'] in done: continue
        fam=set();q=[c['k']]
        while q:
            k=q.pop()
            if k not in fam: fam.add(k);q+=link.get(k,())
        done|=fam
        if not fam&seen: lost.append(c['n'])
    if lost: print('%s: %d families have no way to be obtained: %s%s'%(slug,len(lost),', '.join(lost[:8]),' …' if len(lost)>8 else ''))
    if 'breeding' not in cfg: print('%s: "breeding" not set in hack.json (false, or {"incense": true|false})'%slug)
    if not D.get('TRN'): print('%s: no trainer data'%slug)
    if not D.get('TY'): print('%s: no type chart, so no Team tab'%slug)
    if not any(o['n']=='Poké Ball' for o in D['ITEMS']): print('%s: no Poké Ball icon, the Dex tracker shows a tick'%slug)

def check_trainers(T,slug):
    if not T: return
    for a in T['areas']:
        for t in a['tr']:
            assert t.get('k','') in ROLES,'%s: %s has unknown card style %r'%(slug,t['n'],t['k'])
            assert len(t['d'])==4 or len(t['d'])>max(x[1] for x in T['diffs']),'%s: %s difficulty list'%(slug,t['n'])
def table(head,rows):
    return '<table><tr>'+''.join('<th>%s</th>'%E_(x) for x in head)+'</tr>'+''.join('<tr>'+''.join('<td>%s</td>'%x for x in r)+'</tr>' for r in rows)+'</table>' if rows else ''
for hd in sorted((R/'hacks').iterdir()):
    cfg=json.loads((hd/'hack.json').read_text(encoding='utf-8')); slug=cfg['slug']; name='Pokémon '+cfg['name']
    if (hd/'legacy.html').exists():
        t=(hd/'legacy.html').read_text(encoding='utf-8')
        t=re.sub(r'<script[^>]*data-goatcounter[^>]*></script>','',t).replace('https://romdocs.app/"','../"')
        if site['noindex']: t=t.replace('<head>','<head><meta name="robots" content="noindex,nofollow">',1)
        (OUT/slug).mkdir(); (OUT/slug/'index.html').write_text(t,encoding='utf-8')
        print(slug,'published as its own page (not yet converted)'); urls.append(site['url']+slug+'/'); guides.append((slug,name,cfg['version'])); continue
    D={}; dh=hashlib.sha1(av.encode())
    for f in sorted((hd/'data').glob('*.json')): D.update(json.loads(f.read_text(encoding='utf-8'))); dh.update(f.read_bytes())
    dh.update((hd/'hack.json').read_bytes()); v=dh.hexdigest()[:10]
    D.setdefault('TRN',None); D.setdefault('TY',None)
    hide=apply_hide(D,cfg.get('hide',[]),slug)
    if D["TRN"] and cfg.get("storyOrder",True): D["TRN"]=story.order(D["TRN"])
    check_trainers(D['TRN'],slug)
    report(D,cfg,slug)
    out=OUT/slug; (out/'data').mkdir(parents=True)
    for f in (hd/'data').glob('*.json'):
        part=json.loads(f.read_text(encoding='utf-8'))
        (out/'data'/f.name).write_text(json.dumps({k:D[k] for k in part},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    if not (out/'data/trainers.json').exists(): (out/'data/trainers.json').write_text('{"TRN":null}')
    if not (out/'data/types.json').exists(): (out/'data/types.json').write_text('{"TY":null}')
    if not (out/'data/alt.json').exists(): (out/'data/alt.json').write_text('{"ALT":null}')
    for f in ('extra.js','extra.css'):
        if (hd/f).exists(): shutil.copy(hd/f,out/f); dh.update((hd/f).read_bytes())
    v=dh.hexdigest()[:10]
    MV=D['MV']; DX=D['DX']; DATA=D['DATA']; ITEMS=D['ITEMS']
    seen={}; aslug=[]
    for a in DATA:
        s=slugify(a['name'])
        if s in seen: seen[s]+=1; s+='-%d'%seen[s]
        else: seen[s]=1
        aslug.append(s)
    mslug={c['k']:c['k'].replace('_','-') for c in DX}
    def page(rel,title,desc,content):
        depth=rel.count('/'); up='../'*(depth+1); url=site['url']+slug+'/'+rel
        head=['<meta charset="utf-8">','<meta name="viewport" content="width=device-width, initial-scale=1">',
          '<title>%s</title>'%E_(title),'<meta name="description" content="%s">'%E_(desc),'<link rel="canonical" href="%s">'%url,
          '<meta property="og:title" content="%s">'%E_(title),'<meta property="og:description" content="%s">'%E_(desc),'<meta property="og:url" content="%s">'%url,
          '<meta property="og:image" content="https://romdocs.app/og-romdocs.png">',
          '<link rel="stylesheet" href="%sassets/app.css?v=%s">'%(up,av),EARLY]
        if (hd/'extra.css').exists(): head.insert(-1,'<link rel="stylesheet" href="%s%s/extra.css?v=%s">'%(up,slug,v))
        if site['noindex']: head.append('<meta name="robots" content="noindex,nofollow">')
        if site['goatcounter']: head.append('<script data-goatcounter="%s" async src="//gc.zgo.at/count.js"></script>'%site['goatcounter'])
        b=body
        for k,x in {'UP':up,'HOME':up,'NAME':E_(cfg['name']),'VERSION':E_(cfg['version']),'CREATOR':E_(cfg['creator']),'LINKS':cfg['links'],'REGION':E_(cfg['region'])}.items():
            b=b.replace('{{%s}}'%k,x)
        boot='<script>window.RD_CFG=%s</script>'%json.dumps({'name':cfg['name'],'region':cfg['region'],'breeding':cfg.get('breeding'),'stats':cfg.get('stats'),'levels':cfg.get('levels'),'atlas':(out/'data/atlas.json').exists(),'units':cfg.get('units'),'over':cfg.get('over'),'extra':(hd/'extra.js').exists()}).replace('</','<\\/')
        doc='<!DOCTYPE html>\n<html lang="en"><head>\n%s\n</head><body>\n%s\n<div id="seo" class="card">%s</div>\n%s\n<script src="%sassets/loader.js?v=%s" onerror="document.documentElement.classList.remove(\'booting\')" data-slug="%s" data-v="%s"></script>\n</body></html>\n'%('\n'.join(head),b,content,boot,up,av,slug,v)
        p=out/rel/'index.html'; p.parent.mkdir(parents=True,exist_ok=True); p.write_text(doc,encoding='utf-8'); urls.append(url)
    link=lambda rel,depth,text:'<a href="%s%s">%s</a>'%('../'*depth,rel,E_(text))
    page('', '%s Documentation & Wiki – Pokédex, Locations, Items'%name,'Documentation and wiki for %s: Pokédex, wild encounter locations and items.'%name,
         '<h2>%s Pokédex</h2><p>%s</p>'%(E_(name),' · '.join(link('pokemon/%s/'%mslug[c['k']],0,c['n']) for c in DX)))
    page('encounters/','Wild Encounters – '+name,'Where to find wild Pokémon in %s, area by area.'%name,
         '<h2>Areas</h2><p>%s</p>'%' · '.join(link('encounters/%s/'%aslug[i],1,a['name']) for i,a in enumerate(DATA)))
    where={}
    nk=D['NAMEKEY']
    for i,a in enumerate(DATA):
        rows=[]
        for r in a['rows']:
            cells=[x[1] for x in r['g']] if 'g' in r else [r.get('d')]+([r['n']] if r.get('n') not in (None,'same') else [])
            names=[]
            for c in cells:
                if not c: continue
                lst=[s for _,l,*_ in c['fish'] for s in ([l] if False else [])] if isinstance(c,dict) else c
                if isinstance(c,dict): lst=[s for rod in c['fish'] for s in rod[1]]
                names+=[s[0] for s in lst if s[0] not in names]
            rows.append([E_(r['m']+(' · '+r['sub'] if r.get('sub') else '')),', '.join(link('pokemon/%s/'%mslug[nk[n]],2,n) if n in nk else E_(n) for n in names)])
            for n in names:
                if n in nk: where.setdefault(nk[n],{})[i]=r['m']
        page('encounters/%s/'%aslug[i],'%s wild Pokémon – %s'%(a['name'],name),'Wild Pokémon at %s in %s.'%(a['name'],name),
             '<h2>%s</h2>%s'%(E_(a['name']),table(['Method','Pokémon'],rows)))
    for c in DX:
        stats=table(['HP','Attack','Defense','Sp. Atk','Sp. Def','Speed'],[c['s']])
        lv=table(['Level','Move'],[[r[0] or 'Evo',E_(MV[r[1]]['n'])] for r in c['lv']])
        loc=table(['Area','Method'],[[link('encounters/%s/'%aslug[i],2,DATA[i]['name']),E_(m)] for i,m in where.get(c['k'],{}).items()])
        ty='/'.join(t.title() for t in c['t']); ab=', '.join(a[0] for a in c['ab'])
        page('pokemon/%s/'%mslug[c['k']],'%s – %s'%(c['n'],name),'%s in %s: %s type, stats, abilities, moves and where to find it.'%(c['n'],name,ty),
             '<h2>%s</h2><p>%s type. Abilities: %s.</p>%s%s%s'%(E_(c['n']),E_(ty),E_(ab),stats,loc,lv))
    if D['TRN']:
        TRN=D['TRN']; dn={c['k']:c['n'] for c in DX}
        dn.update({k:m['n'] for k,m in TRN.get('mons',{}).items()})
        rel=TRN.get('rel')
        sign=lambda v:('+%d'%v if v>0 else '−%d'%-v if v<0 else '±0')
        lvt=lambda m:'your top %s to %s'%(sign(m[1]),sign(m[1]+rel['spread'])) if rel else 'Lv%d'%m[1]
        for a in TRN['areas']:
            for t in a['tr']:
                if 'if' in t: t['n']+=' – if you chose '+t['if']
        page('trainers/','Trainers – '+name,'Every trainer in %s, area by area, with their teams.'%name,
             '<h2>Trainers</h2><p>%s</p>'%' · '.join(link('trainers/%s/'%slugify(a['name']),1,'%d. %s'%(a['no'],a['name'])) for a in TRN['areas']))
        order=[TRN['def']]+[x[1] for x in TRN['diffs']]
        for a in TRN['areas']:
            s=slugify(a['name']); teams=[TRN['teams'][next(t['d'][d] for d in order if t['d'][d] is not None)] for t in a['tr']]
            page('trainers/%s/'%s,'%s trainers – %s'%(a['name'],name),'Trainers at %s in %s.'%(a['name'],name),
                 '<h2>%s trainers</h2>%s'%(E_(a['name']),table(['Trainer','Team'],[[link('trainers/%s/%d/'%(s,j),2,t['n']),E_(', '.join('%s %s'%(dn[m[0]],lvt(m)) for m in teams[j]))] for j,t in enumerate(a['tr'])])))
            for j,t in enumerate(a['tr']):
                page('trainers/%s/%d/'%(s,j),'%s – %s – %s'%(t['n'],a['name'],name),'%s at %s in %s: team and moves.'%(t['n'],a['name'],name),
                     '<h2>%s</h2>%s'%(E_(t['n']),table(['Pokémon','Level','Moves'],[[E_(dn[m[0]]),lvt(m) if rel else m[1],E_(', '.join(TRN['mv'].get(k,MV.get(k))['n'] for k in m[2] or []))] for m in teams[j]])))
    page('items/','Items – '+name,'Item locations in %s.'%name,'<h2>Items</h2><p>%s</p>'%' · '.join(link('items/%s/'%o['k'],1,o['n']) for o in ITEMS))
    for o in ITEMS:
        page('items/%s/'%o['k'],'%s location – %s'%(o['n'],name),'Where to get %s in %s.'%(o['n'],name),
             '<h2>%s</h2><p>%s</p>%s'%(E_(o['n']),E_(o['d']),table(['Area','Details'],[[E_(l[0]),E_(l[3])] for l in o['loc']])))
    if D['INFO']: page('info/','Info – '+name,'Game information for %s.'%name,'<h2>Info</h2><p>%s</p>'%', '.join(E_(x['t']) for x in D['INFO']))
    atl=json.loads((out/'data/atlas.json').read_text())['ATLAS'] if (out/'data/atlas.json').exists() else None
    if atl:
        page('atlas/','Atlas – '+name,'A zoomable map of every area in %s.'%name,'<h2>Atlas</h2><p>%s</p>'%', '.join(E_(n) for n in dict.fromkeys(m['name'] for m in atl['maps'])))
    if D['TY']:
        for rel in ['','checks/']+(['vs/'] if D['TRN'] else [])+['%s%d/'%(k,i) for k in 'sp' for i in range(6)]:
            page('team/'+rel,'Team builder – '+name,'Build a team for %s and check its matchups.'%name,'<h2>Team builder</h2>')
    used=set((D.get('ALT') or {}).get('IM',[]))|set(D['IM'])|set(D['ITIMG'])|{t['img'] for a in (D['TRN'] or {}).get('areas',[]) for t in a['tr'] if t.get('img')}
    if atl:
        por=atl['portraits']; used|=set(por.values() if isinstance(por,dict) else por)
    files=[slug+'/index.html']+[slug+'/data/%s?v=%s'%(f.name,v) for f in (out/'data').glob('*.json')]+['assets/%s?v=%s'%(f,av) for f in ('app.css','app.js','trainers.js','team.js','router.js','loader.js')+(('atlas.js',) if atl else ())]+[slug+'/%s?v=%s'%(f,v) for f in ('extra.js','extra.css') if (hd/f).exists()]
    # every picture travels in one bundle, so saving a guide for offline is a handful of requests, not thousands
    pics=['assets/img/'+p.name for p in sorted((R/'src/img').iterdir())]+['sprites/%s.png'%x for x in sorted(used)]+['sprites/%s.webp'%x for x in (atl['imgs'] if atl else [])]
    (out/'pack.json').write_text(json.dumps({x:base64.b64encode((OUT/x).read_bytes()).decode() for x in pics if (OUT/x).exists()}))
    print(slug,'offline bundle: %d pictures, %.1f MB'%(len(pics),(out/'pack.json').stat().st_size/1e6),'; missing',sum(not (OUT/x).exists() for x in pics))
    (out/'files.json').write_text(json.dumps({'v':v,'files':files,'pack':slug+'/pack.json?v='+v}))
    guides.append((slug,name,cfg['version']))
home='<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>ROMDocs beta</title></head><body style="font-family:system-ui;padding:2rem"><h1>ROMDocs beta</h1><ul>%s</ul></body></html>'%''.join('<li><a href="%s/">%s</a> %s</li>'%(s,E_(n),E_(vv)) for s,n,vv in guides)
(OUT/'index.html').write_text(home,encoding='utf-8')
if (R/'home').exists():
    shutil.copytree(R/'home',OUT,dirs_exist_ok=True)
    t=(OUT/'index.html').read_text(encoding='utf-8')
    t=re.sub(r'<script[^>]*data-goatcounter[^>]*></script>','',t)
    if site['noindex']: t=t.replace('<head>','<head><meta name="robots" content="noindex,nofollow">',1)
    (OUT/'index.html').write_text(t,encoding='utf-8')
(OUT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>%s</loc></url>\n'%u for u in urls)+'</urlset>\n')
(OUT/'.nojekyll').write_text('')
print(len(urls),'pages')
