"""Incremental all-catalogue collection, reusing the existing source checker."""
import argparse, datetime as dt, hashlib, importlib.util, json, pathlib, re, sys, threading, time
from collections import Counter
from urllib.parse import urlsplit
ROOT=pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT))
from source_scheduler import collect_sources
BUCKETS=32
LIMIT=3_000_000
STATES={'baseline','unchanged','changed','unavailable','link_only','pending'}
def read(p,default):
    try:return json.loads(p.read_text(encoding='utf-8'))
    except FileNotFoundError:return default
def payload(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode('utf-8')
def digest(x):return hashlib.sha256(x).hexdigest()
def write(p,x):
    p.parent.mkdir(parents=True,exist_ok=True)
    t=p.with_suffix(p.suffix+'.tmp');t.write_bytes(payload(x));t.replace(p)
def stamp():return dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds').replace('+00:00','Z')
def epoch(s):
    try:return dt.datetime.fromisoformat(s.replace('Z','+00:00')).timestamp()
    except (ValueError,TypeError,AttributeError):return 0
def safe(u):
    try:
        p=urlsplit(u);return isinstance(u,str) and len(u)<=1600 and p.scheme=='https' and bool(p.hostname) and not p.username and not p.password and p.port in (None,443)
    except (TypeError,ValueError):return False
def names_key(item):return digest(payload(sorted(item['names'])))
def interval(item):
    k=set(item['kinds'])
    return 12*3600 if 'safety' in k else 48*3600 if k&{'visit','access','museum','timetable'} else 30*86400
def due(item,old,now):
    if old.get('state')=='link_only' or old.get('nextRetry',0)>now:return False
    if old.get('namesKey') and old['namesKey']!=names_key(item):return True
    checked=epoch(old.get('checkedAt'))
    return not checked or now-checked>=(6*3600 if old.get('state')=='unavailable' else interval(item))
def rank(item,old):
    return (0 if 'safety' in item['kinds'] else 1 if not epoch(old.get('checkedAt')) else 2,epoch(old.get('checkedAt')),0 if set(item['kinds'])&{'visit','access','museum','timetable'} else 1)
def bucket(id):return int(digest(id.encode('utf-8'))[:2],16)%BUCKETS
def compact(s,old,name):
    state=old.get('state','pending')
    if state not in STATES:state='pending'
    facts=[]
    norm=lambda x:re.sub(r'\W','',str(x).casefold())
    for f in old.get('facts',[])[:10]:
        if norm(f.get('name'))!=norm(name):continue
        x={}
        if isinstance(f.get('address'),str) and len(f['address'])<=300:x['address']=f['address']
        h=f.get('openingHours')
        if isinstance(h,list):x['hours']=[z for z in h[:14] if isinstance(z,str) and len(z)<=100]
        specs=f.get('openingHoursSpecification')
        if isinstance(specs,list):x['specs']=[{k:v for k,v in z.items() if k in ('dayOfWeek','opens','closes','validFrom','validThrough')} for z in specs[:14] if isinstance(z,dict)]
        if x:facts.append(x)
    return {'url':s['url'],'kinds':s['kinds'],'state':state,'checkedAt':old.get('checkedAt') or None,'lastSuccess':old.get('lastSuccess') or None,'facts':facts[:3]}
def compile_packs(inv,observations,out):
    groups=[{} for _ in range(BUCKETS)];stats=Counter()
    for id,site in sorted(inv['sites'].items()):
        sources=[compact(s,observations.get(s['url'],{}),site['name']) for s in site['sources'] if safe(s['url'])]
        stats['sites']+=1
        if sources:stats['sourceLinked']+=1
        if any(s['lastSuccess'] for s in sources):stats['observed']+=1
        if any(s['facts'] for s in sources):stats['structuredCandidates']+=1
        if site.get('reference'):stats['historicalReferences']+=1
        candidates=[]
        for s in sources:
            for link in observations.get(s['url'],{}).get('observed',{}).get('links',[])[:24]:
                label=str(link.get('label',''))[:100];kind=link.get('kind');url=link.get('url')
                if kind not in ('safety','access','museum','timetable') or not safe(url):continue
                if site['name'] not in label and not(kind=='safety' and 'safety' in s['kinds']):continue
                item={'kind':kind,'label':label,'url':url,'from':s['url']}
                if item not in candidates:candidates.append(item)
        groups[bucket(id)][id]={'name':site['name'],'area':site['area'],'sources':sources,'candidates':candidates[:8],'reference':site.get('reference')}
    shards=[]
    for i,rows in enumerate(groups):
        data=payload({'schema':1,'bucket':i,'rows':rows});h=digest(data)
        if len(data)>LIMIT:raise ValueError('Shard exceeds size limit: '+str(i))
        path='packs/'+h+'.json';target=out/path;target.parent.mkdir(parents=True,exist_ok=True)
        if not target.exists() or digest(target.read_bytes())!=h:
            tmp=target.with_suffix('.tmp');tmp.write_bytes(data);tmp.replace(target)
        shards.append({'bucket':i,'sha256':h,'path':path,'bytes':len(data),'count':len(rows)})
    manifest={'schema':1,'generatedAt':stamp(),'buckets':BUCKETS,'counts':{k:stats[k] for k in ('sites','sourceLinked','observed','structuredCandidates','historicalReferences')},'shards':shards}
    for p in shards:
        data=(out/p['path']).read_bytes();assert len(data)==p['bytes'] and digest(data)==p['sha256']
    write(out/'index.json',manifest);print(json.dumps(manifest['counts'],ensure_ascii=False));return manifest
def selftest():
    import tempfile
    item={'names':['城'],'kinds':['safety']}
    assert due(item,{},100000) and not due(item,{'state':'link_only'},100000)
    assert not due(item,{'nextRetry':200000},100000)
    with tempfile.TemporaryDirectory() as tmp:
        out=pathlib.Path(tmp);u='https://example.org/castle'
        inv={'sites':{'castle:1':{'name':'城','area':'県','sources':[{'url':u,'kinds':['visit']}],'reference':None},'facility:2':{'name':'資料館','area':'県','sources':[],'reference':None}}}
        obs={u:{'state':'baseline','checkedAt':stamp(),'lastSuccess':stamp(),'facts':[{'name':'別の城','address':'wrong'},{'name':'城','address':'right'}]}}
        m=compile_packs(inv,obs,out);assert m['counts']['sites']==2 and m['counts']['observed']==1 and m['counts']['structuredCandidates']==1
        row=read(out/m['shards'][bucket('castle:1')]['path'],{})['rows']['castle:1'];assert row['sources'][0]['facts']==[{'address':'right'}]
        assert m['shards']==compile_packs(inv,obs,out)['shards']
        print('PASS: source identity, missing records, delta stability and integrity')
def main():
    p=argparse.ArgumentParser();p.add_argument('--inventory',type=pathlib.Path);p.add_argument('--output',type=pathlib.Path);p.add_argument('--limit',type=int,default=180);p.add_argument('--offline',action='store_true');p.add_argument('--selftest',action='store_true');a=p.parse_args()
    if a.selftest:selftest();return
    if not a.inventory or not a.output or not 0<=a.limit<=500:p.error('inventory/output and limit 0..500 required')
    out=a.output;out.mkdir(parents=True,exist_ok=True);inv=read(a.inventory,{})
    assert inv['schema']==1 and len(inv['sites'])>=300
    state=read(out/'observations.json',{});base=read(ROOT/'source-fingerprints.json',{}).get('sources',{})
    for u,item in inv['urls'].items():
        previous=state.get(u,{});old=base.get(u,{})
        if not previous or epoch(old.get('lastSuccess'))>epoch(previous.get('lastSuccess')):state[u]={**old} if old else previous
    state={u:x for u,x in state.items() if u in inv['urls']}
    if not a.offline and a.limit:
        spec=importlib.util.spec_from_file_location('castle_source_check',ROOT/'source-check.py')
        check=importlib.util.module_from_spec(spec);spec.loader.exec_module(check)
        now=time.time()
        queue=sorted((u for u,x in inv['urls'].items() if safe(u) and due(x,state.get(u,{}),now)),key=lambda u:(rank(inv['urls'][u],state.get(u,{})),u))[:a.limit]
        blocked=set();lock=threading.Lock();counts=Counter()
        def worker(item,old):
            url,names=item;host=urlsplit(url).hostname
            with lock:
                if host in blocked:return None
            result=check.check(item,old);previous=old.get(url,{})
            result['namesKey']=names_key(inv['urls'][url])
            if result.get('state')=='unavailable':
                n=min(6,int(previous.get('failureCount',0))+1);result['failureCount']=n;result['nextRetry']=int(time.time()+min(7*86400,3600*2**n))
                if re.search(r'\b(?:403|429|503)\b|robots or robots unavailable',str(result.get('error','')),re.I):
                    result['nextRetry']=max(result['nextRetry'],int(time.time()+12*3600))
                    with lock:blocked.add(host)
            else:result['failureCount']=0;result['nextRetry']=0
            return result
        for i in range(0,len(queue),30):
            batch={u:set(inv['urls'][u]['names']) for u in queue[i:i+30]}
            results=collect_sources(batch,state,worker,workers=10)
            for result in results:
                if result is not None:state[result['url']]=result;counts[result['state']]+=1
                else:counts['host_deferred']+=1
            write(out/'observations.json',state)
        print(json.dumps({'scheduled':len(queue),'results':counts},ensure_ascii=False))
    write(out/'observations.json',state);compile_packs(inv,state,out)
if __name__=='__main__':main()
