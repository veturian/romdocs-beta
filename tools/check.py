#!/usr/bin/env python3
"""Rules every guide must pass before it is published. Run after tools/build.py:
    python3 tools/check.py [slug ...]
Opens the built site in a browser. Any broken rule fails the run, which stops the publish.
Each correction that can be tested belongs here, so it can't come back."""
import functools, http.server, json, pathlib, sys, threading
from playwright.sync_api import sync_playwright

R = pathlib.Path(__file__).resolve().parent.parent
SITE = R / '_site'
# the rival is "Rival" wherever the player can name them; a hack with fixed rivals lists them in hack.json "rivals"
ORDER = r"""()=>{const bad=[];for(const x of TRN.diffs){trSetDiff(x[1]);trRender();
  document.querySelectorAll('#trlist section').forEach(s=>{
    const seq=[...s.querySelectorAll('.tr1')].map(c=>{const m=c.querySelector('small').textContent.match(/Lv\s*(\d+)(?:\s*[–-]\s*(\d+))?/);
      return {lv:m?+(m[2]||m[1]):null,k:/\bk-/.test(c.className),gym:c.classList.contains('k-gym'),n:c.querySelector('b').textContent}});
    for(let i=1;i<seq.length;i++){const a=seq[i-1],b=seq[i];if(a.lv===null||b.lv===null)continue;
      if((a.lv>b.lv&&!b.gym)||(a.lv===b.lv&&a.k&&!b.k))bad.push(`${x[0]}, ${s.querySelector('h2').textContent}: ${a.n} (${a.lv}) is listed before ${b.n} (${b.lv})`)}})}
  trSetDiff(TRN.def);trRender();return bad}"""
PAGES = r"""()=>{const bad=[];let empty=0;for(const x of TRN.diffs){trSetDiff(x[1]);TRN.areas.forEach((a,i)=>a.tr.forEach((t,j)=>{if(t.d[x[1]]==null)return;
  const where=`${x[0]}, ${a.name}, ${t.n}`;
  const team=trTeam(t,x[1]);
  if(!team.length)bad.push(where+': team is empty');
  team.forEach(m=>{if(!m[2])return bad.push(where+': '+m[0]+' has no moves');if(!BYKEY[m[0]])bad.push(where+': unknown Pokémon '+m[0]);m[2].forEach(id=>{if(!MV[id])bad.push(where+': unknown move '+id)})});
  try{trShow(i,j);if(/\bundefined\b|\bNaN\b/.test(trPage.textContent))bad.push(where+': page shows a blank value')}catch(e){bad.push(where+': '+e.message)}}))}
  trSetDiff(TRN.def);return bad}"""
RIVALS = r"""ok=>{const bad=new Set();TRN.areas.forEach(a=>a.tr.forEach(t=>{if(t.k==='rival'&&!ok.includes(t.n))bad.add(`${a.name}: rival is called "${t.n}"`)}));return [...bad]}"""
EDITOR = r"""()=>{const rows=[...document.querySelectorAll('#teamview .tmst')],bad=[];if(rows.length<5)bad.push('stat editor is missing rows');
  rows.forEach(r=>{const n=r.querySelector('.tmsn').textContent,a=r.querySelectorAll('input[type=range]').length,b=r.querySelectorAll('input[type=number]').length;
    if(a!==2||b!==2)bad.push(`${n} has ${a} sliders and ${b} number boxes, not 2 and 2`)});return bad}"""
WIDE = "document.documentElement.scrollWidth-innerWidth"


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(SITE)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/' % s.server_address[1]


def check(browser, base, slug):
    cfg = json.loads((R / 'hacks' / slug / 'hack.json').read_text(encoding='utf-8'))
    fails, pending = [], []
    page = browser.new_page(viewport={'width': 390, 'height': 844}, service_workers='block')
    page.set_default_timeout(20000)
    page.on('pageerror', lambda e: fails.append('page error: %s' % e))
    page.on('response', lambda r: r.status >= 400 and r.url.startswith(base) and fails.append('missing file: %s (on %s)' % (r.url[len(base):], page.url[len(base):])))

    def go(h):
        page.goto(base + slug + '/' + h)
        page.wait_for_function('window.DX!==undefined||typeof DX!=="undefined"')
        page.wait_for_timeout(600)
        if page.evaluate(WIDE) > 0:
            fails.append('sideways scrolling on phone: %s' % (h or 'Dex'))

    for h in ('', '#enc', '#items'):
        go(h)
    go('')
    if page.evaluate("[...document.querySelectorAll('.ctico')].some(e=>e.tagName!=='IMG')"):
        fails.append('Dex tracker is not using the Poké Ball picture')
    go('#dex/' + page.evaluate('DX[0].k'))
    if not page.evaluate("typeof TRN!=='undefined'&&!!TRN"):
        pending.append('no Trainers or Team data yet')
    else:
        go('#tr')
        if page.evaluate('!window.trRender'):
            fails.append('Trainers tab is missing')
        else:
            fails += page.evaluate(ORDER)
            fails += page.evaluate(RIVALS, cfg.get('rivals', ['Rival']))
            fails += page.evaluate(PAGES)
        go('#team/p0')
        if not page.locator('.tmpick button').count():
            fails.append('Team tab is missing')
        else:
            page.locator('.tmpick button').first.click()
            page.wait_for_timeout(500)
            fails += page.evaluate(EDITOR)
            for h in ('#team/s0', '#team/checks', '#team/vs'):
                go(h)
    broken = page.evaluate("[...document.images].filter(i=>i.getAttribute('src')&&i.complete&&!i.naturalWidth).length")
    if broken:
        fails.append('%d broken pictures' % broken)
    page.close()
    return list(dict.fromkeys(fails)), pending


def main():
    slugs = sys.argv[1:] or sorted(p.name for p in (R / 'hacks').iterdir() if (p / 'hack.json').exists())
    base, failed = serve(), 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        for slug in slugs:
            try:
                fails, pending = check(b, base, slug)
            except Exception as e:
                fails, pending = ['check could not finish: %s' % str(e).splitlines()[0]], []
            failed += bool(fails)
            print('%-24s %s' % (slug, 'FAIL (%d)' % len(fails) if fails else 'pending: ' + pending[0] if pending else 'ok'), flush=True)
            for f in fails[:8]:
                print('    ' + f)
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
