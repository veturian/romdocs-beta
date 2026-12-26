"""Move trainers you only meet on a later visit out of an area's first listing.
Levels stand in for story progress: first gym and League fights, taken in area order
while their levels keep rising, mark the chapters. On for every guide; "storyOrder": false in
hack.json switches it off."""

def order(TRN):
    areas,teams=TRN['areas'],TRN['teams']
    d0=TRN['def']
    top=lambda t:max(m[1] for m in teams[t['d'][d0] if t['d'][d0] is not None else next(x for x in t['d'] if x is not None)])
    who=lambda t:t.get('p') or t['n']
    first={}
    for i,a in enumerate(areas):
        for t in a['tr']:
            if t['k'] in('gym','elite'):
                first[i,who(t)]=min(top(t),first.get((i,who(t)),999))
    # a gym's mark is its easiest leader (guests rematched there run far higher); the League's is its last member
    marks={}
    for i,a in enumerate(areas):
        for kind,pick in(('gym',min),('elite',max)):
            lv=[first[i,who(t)] for t in a['tr'] if t['k']==kind]
            if lv: marks[i]=pick(lv)
    # The chapters are the longest run of marks that climbs with area order, starting at the lowest
    # and never jumping far: a leader out of sequence, or one only there for a late rematch, is skipped.
    best={}
    for i in sorted(marks):
        ways=[best[j] for j in best if marks[j]<=marks[i]<=marks[j]*1.35+5]
        if marks[i]==min(marks.values()): best[i]=[i]
        elif ways: best[i]=max(ways,key=len)+[i]
    chain=max(best.values(),key=len,default=[])
    if len(chain)<3: return TRN
    league={i:max(top(t) for t in areas[i]['tr'] if t['k']=='elite') for i in chain if any(t['k']=='elite' for t in areas[i]['tr'])}
    out=[];moved=[];post=[]
    for i,a in enumerate(areas):
        cap=marks[next((j for j in chain if j>=i),chain[-1])]
        end=league[min((j for j in league if j>=i),default=max(league))] if league else 999
        # the League is one run, champion included; a rematch goes wherever that person's first battle goes
        if any(t['k']=='elite' for t in a['tr']): out.append(a); continue
        stay=[];late=[];lvl={};met={}
        for t in a['tr']:
            key=who(t) if t['k']!='rival' else id(t)
            lvl[id(t)]=met.setdefault(key,top(t))
            (stay if lvl[id(t)]<=cap*1.15+2 else late).append(t)
        # a leader on their own, far beyond this stretch and above any League rematch, is an after-the-League visit
        lone={id(t) for t in late if t['k']=='gym' and len({who(x) for x in late})==1 and lvl[id(t)]>cap*1.35+5 and league and lvl[id(t)]>min(league.values())}
        gone=lambda t:lvl[id(t)]>=end or id(t) in lone
        post+=[(i,t) for t in late if gone(t)]
        rest=sorted((t for t in late if not gone(t)),key=lambda t:lvl[id(t)])
        groups=[]
        for t in rest:
            if groups and lvl[id(t)]<=lvl[id(groups[-1][0])]*1.25: groups[-1].append(t)
            else: groups.append([t])
        for g in groups:
            hi=max(lvl[id(t)] for t in g)
            after=max([i]+[j for j in chain if marks[j]<hi])
            moved.append((after,hi,i,[t for t in a['tr'] if t in g]))
        out.append(dict(a,tr=stay))
    res=[]
    for i,a in enumerate(out):
        if a['tr']: res.append(a)
        res+=[dict(areas[src],name=areas[src]['name']+' (return)',tr=tr) for after,hi,src,tr in sorted(moved,key=lambda m:m[:3]) if after==i]
    for i in sorted({i for i,_ in post}):
        res.append(dict(areas[i],name=areas[i]['name']+' (after the League)',tr=[t for j,t in post if j==i]))
    names={}
    for n,a in enumerate(res,1):
        names[a['name']]=names.get(a['name'],0)+1
        if names[a['name']]>1:
            k=names[a['name']]
            a['name']=a['name'].replace('(return)','(return %d)'%k) if '(return)' in a['name'] else '%s %d'%(a['name'],k)
        a['no']=n
    TRN['areas']=res
    return TRN

