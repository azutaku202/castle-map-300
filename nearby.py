"""Bounded OSM discovery, not a verified route/museum relationship.
OSM data (c) OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright
Public Overpass usage: https://wiki.openstreetmap.org/wiki/Overpass_API
"""
import datetime, json, math, time, urllib.parse, urllib.request, urllib.error
API='https://overpass-api.de/api/interpreter'
UA='CastleArchiveSourceCheck/1.2 (+https://github.com/azutaku202/castle-map-300)'
RADIUS={'rail':5000,'bus':1500,'ferry':3000,'museum':3000,'visitor':2500}
LIMIT={'rail':3,'bus':3,'ferry':2,'museum':5,'visitor':2}
SELECT={'rail':'["railway"~"^(station|halt)$"]','bus':'["highway"="bus_stop"]','ferry':'["amenity"="ferry_terminal"]','museum':'["tourism"="museum"]','visitor':'["tourism"="information"]["information"="office"]'}
def stamp():return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds').replace('+00:00','Z')
def point(p):
    if not isinstance(p,dict):return None
    a,b=p.get('lat'),p.get('lon')
    if not all(isinstance(x,(float,int)) and math.isfinite(x) for x in (a,b)) or not (-90<=a<=90 and -180<=b<=180):return None
    return a,b
def distance(a,b):
    p,q=map(math.radians,[a[0],b[0]]);d=q-p;l=math.radians(b[1]-a[1]);h=math.sin(d/2)**2+math.cos(p)*math.cos(q)*math.sin(l/2)**2
    return 6371*2*math.asin(min(1,math.sqrt(h)))
def query(points):
    return '[out:json][timeout:20][maxsize:67108864];('+''.join(f'nwr{SELECT[k]}(around:{r},{a:.6f},{b:.6f});' for a,b in points for k,r in RADIUS.items())+');out center;'
def retrieve(q):
    req=urllib.request.Request(API,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':UA,'Accept':'application/json'})
    with urllib.request.urlopen(req,timeout=32) as f:
        if f.geturl()!=API:raise ValueError('unexpected endpoint')
        raw=f.read(5_000_001)
        if len(raw)>5_000_000:raise ValueError('response limit')
        obj=json.loads(raw)
    if obj.get('remark') or not isinstance(obj.get('elements'),list):raise ValueError('incomplete response')
    return obj['elements']
def classify(e):
    t=e.get('tags',{});kind=None
    if t.get('railway') in ('station','halt'):kind='rail'
    elif t.get('highway')=='bus_stop':kind='bus'
    elif t.get('amenity')=='ferry_terminal':kind='ferry'
    elif t.get('tourism')=='museum':kind='museum'
    elif t.get('tourism')=='information' and t.get('information')=='office':kind='visitor'
    name=t.get('name:ja') or t.get('name') or t.get('name:en')
    p=point(e if e.get('type')=='node' else e.get('center'))
    typ,id=e.get('type'),e.get('id')
    if not kind or not p or not isinstance(name,str) or not name.strip() or typ not in ('node','way','relation') or not isinstance(id,int) or id<=0:return None
    if t.get('disused')=='yes' or t.get('abandoned')=='yes' or t.get('access') in ('private','no'):return None
    return kind,name.strip()[:160],p,f'https://www.openstreetmap.org/{typ}/{id}'
def candidates(p,features):
    buckets={k:[] for k in RADIUS}
    for kind,name,q,url in features:
        km=distance(p,q)
        if km*1000<=RADIUS[kind]:buckets[kind].append({'kind':kind,'name':name,'km':round(km,2),'url':url})
    out=[]
    for kind,items in buckets.items():
        seen=set()
        for i in sorted(items,key=lambda x:(x['km'],x['name'],x['url'])):
            key=i['name'].casefold()
            if key in seen:continue
            seen.add(key);out.append(i)
            if len(seen)>=LIMIT[kind]:break
    return out
def collect(registry,previous,fetch=retrieve,max_seconds=420):
    old=previous.get('castles',{}) if isinstance(previous,dict) else {};out={};work=[]
    for id,c in registry.items():
        o=old.get(id,{}).get('nearby',{});p=point(c.get('position'))
        # Keep only snapshots for the same representative position.
        if p and o.get('position')==list(p):out[id]={**o}
        else:out[id]={'state':'not-yet','position':list(p) if p else [],'checkedAt':None,'lastSuccess':None,'items':[]}
        if p:work.append((id,p))
    # Retry least recently attempted first, avoiding repeated failures starving other castles.
    work.sort(key=lambda x:(out[x[0]].get('checkedAt') or '',x[0]))
    start=time.monotonic();failures=0
    for j in range(0,len(work),6):
        if time.monotonic()-start>max_seconds-35 or failures>=2:break
        batch=work[j:j+6];now=stamp()
        try:
            features=[x for e in fetch(query([p for _,p in batch])) if (x:=classify(e)) is not None]
            for id,p in batch:out[id]={'state':'ok','position':list(p),'checkedAt':now,'lastSuccess':now,'items':candidates(p,features)}
            failures=0
        except Exception as e:
            for id,p in batch:out[id].update(state='unavailable',checkedAt=now)
            failures+=1
            if isinstance(e,urllib.error.HTTPError) and e.code in (429,503,504):break
        if fetch is retrieve:time.sleep(3)
    return out
