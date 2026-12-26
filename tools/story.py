"""Move trainers you only meet on a later visit out of an area's first listing.
Levels stand in for story progress: first gym and League fights, taken in area order
while their levels keep rising, mark the chapters. On for every guide; "storyOrder": false in
hack.json switches it off."""

def climb(marks):
    """The longest run of marks that climbs with area order, starting at the lowest and never jumping
    far: a mark out of sequence, or one only there for a late rematch, is skipped."""
    best={}
    for i in sorted(marks):
        ways=[best[j] for j in best if marks[j]<=marks[i]<=marks[j]*1.35+5]
        if ways: best[i]=max(ways,key=len)+[i]
        elif marks[i]==min(marks.values()): best[i]=[i]
    return max(best.values(),key=len,default=[])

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
    # A leader whose team scales with your badges is marked at the team for that point in the order.
    scaled={}
    for a in areas:
        for t in a['tr']:
            if t['k']=='gym' and 'b' in t: scaled.setdefault(who(t),{})[t['b']]=top(t)
    order_={n:k for k,n in enumerate(scaled)}
    for (i,n),_ in list(first.items()):
        if n in scaled: first[i,n]=scaled[n][max(b for b in scaled[n] if b<=order_[n])] if any(b<=order_[n] for b in scaled[n]) else first[i,n]
    marks={}
    for i,a in enumerate(areas):
        for kind,pick in(('gym',min),('elite',max)):
            lv=[first[i,who(t)] for t in a['tr'] if t['k']==kind]
            if lv: marks[i]=pick(lv)
    # The chapters are the longest run of marks that climbs with area order, starting at the lowest
    # and never jumping far: a leader out of sequence, or one only there for a late rematch, is skipped.
    chain=climb(marks)
    # No gym fights to go by (badges given for something else): the levels along the route mark the
    # chapters instead, taken as each area's middle level up to the League.
    route=len(chain)<3
    if route:
        stop=next((i for i,a in enumerate(areas) if any(t['k']=='elite' for t in a['tr'])),len(areas))
        marks={i:sorted(map(top,a['tr']))[len(a['tr'])//2] for i,a in enumerate(areas[:stop])}
        chain=climb(marks)
        if len(chain)<3: return TRN
    league={i:max(top(t) for t in areas[i]['tr'] if t['k']=='elite') for i in chain if any(t['k']=='elite' for t in areas[i]['tr'])}
    if route:
        runs=[t for t in areas[stop]['tr'] if t['k']=='elite'] if stop<len(areas) else []
        final=max((top(t) for t in runs if t.get('b',0)==min(x.get('b',0) for x in runs)),default=999)
    out=[];moved=[];post=[]
    for i,a in enumerate(areas):
        cap=marks[next((j for j in chain if j>=i),chain[-1])]
        end=league[min((j for j in league if j>=i),default=max(league))] if league else 999
        if route: end=final
        # the League is one run, champion included, and nothing after it in the list moves without gyms;
        # a rematch goes wherever that person's first battle goes
        if any(t['k']=='elite' for t in a['tr']) or (route and i>=stop): out.append(a); continue
        stay=[];late=[];lvl={};met={}
        for t in a['tr']:
            key=who(t) if t['k']!='rival' else id(t)
            lvl[id(t)]=met.setdefault(key,top(t))
        # route marks are middle levels, so one trainer needs more room than a whole area does
        whole=route and a['tr'] and min(lvl.values())>cap*1.15+2
        lim=cap*1.25+3 if route and not whole else cap*1.15+2
        # a team that scales with your badges says nothing about when you meet it, so it stays put
        for t in a['tr']: (stay if 'b' in t or lvl[id(t)]<=lim else late).append(t)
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

