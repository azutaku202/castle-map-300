"""Bounded public Japan Search lookup of exact catalogue locations.
Search metadata is evidence discovery, not a completed historical explanation.
Retain only matching titles and source links, not third-party copyrighted prose.
"""
import collections, hashlib, json, re, time, urllib.parse
API="https://jpsearch.go.jp/api/item/search/jps-cross"
GUIDE="https://jpsearch.go.jp/static/developer/webapi/ja.html"
PREF=re.compile(r"^(?:北海道|東京都|大阪府|京都府|[^\s、。]{2,3}県)$")
def strings(x):
    if isinstance(x,str):yield x
    elif isinstance(x,list):
        for v in x:yield from strings(v)
    elif isinstance(x,dict):
        for v in x.values():yield from strings(v)
def value(common,key):
    if isinstance(common,dict):return common.get(key)
    if isinstance(common,list):
        return [v[key] for v in common if isinstance(v,dict) and key in v]
    return None
def flatten(x):return " ".join(strings(x))
def exact(name,title,norm):
    n,t=norm(name),norm(title)
    if not n or not t:return False
    return n==t or re.sub(r"[跡址趾]$","",n)==re.sub(r"[跡址趾]$","",t)
def item_candidate(row,item,norm,fact_events,safe_url,kind,locality_match):
    common=item.get("common",{})
    titles=list(strings(value(common,"title")))
    if not any(exact(row["name"],t,norm) for t in titles):return None
    description=flatten(value(common,"description"))
    source_urls=list(strings(value(common,"linkUrl")))
    official=[u for x in source_urls if (u:=safe_url(x)) and kind(u) in ("official","national","japan_heritage")]
    area=row.get("area","")
    # Search result relevance or holding-institution address alone is insufficient.
    if not area or not (norm(area) in norm(description+" "+" ".join(titles)) or any(locality_match(area,description,u) for u in official)):return None
    iid=item.get("id") or value(common,"id")
    if not isinstance(iid,str) or not re.fullmatch(r"[A-Za-z0-9._~-]{1,240}",iid):return None
    url="https://jpsearch.go.jp/item/"+urllib.parse.quote(iid,safe="")
    return {"status":"reference_found","kind":"japan_search_reference","url":url,"credit":"ジャパンサーチ：個別文化財のメタデータ（出典候補）","title":titles[0][:200],"policy":GUIDE,"digest":hashlib.sha256(description.encode()).hexdigest(),"structuredEvents":fact_events(row["name"],description),"discovered":list(dict.fromkeys(official))[:3]}
def lookup(rows,previous,fetch_json,norm,fact_events,safe_url,kind,locality_match,limit=20):
    targets=collections.defaultdict(list)
    for row in rows:
        old=previous.get(row["id"],{})
        if not row.get("gaps") or not PREF.fullmatch(row.get("area","")) or old.get("japanSearchChecked"):continue
        if any(o.get("status")=="licensed_candidate" and o.get("kind")!="wiki_ccby_sa" for o in old.get("observations",[])):continue
        name=row["name"].strip()
        if 3<=len(name)<=80:targets[name].append(row)
    names=sorted(targets,key=lambda n:(not any(previous.get(r["id"],{}).get("status")=="no_registered_individual_source" for r in targets[n]),hashlib.sha256(n.encode()).hexdigest()))
    # Documented OR keyword syntax; batches are split on truncated responses.
    queue=collections.deque(names[i:i+5] for i in range(0,len(names),5));attempts=0;checked=set();found={};errors=[]
    while queue and attempts<limit:
        batch=queue.popleft()
        params=[("keyword",("+" if len(batch)>1 else "")+n) for n in batch]+[("size","80"),("from","0")]
        url=API+"?"+urllib.parse.urlencode(params)
        attempts+=1
        try:
            result=fetch_json(url)
            items=result.get("list");hit=result.get("hit")
            if not isinstance(items,list) or not isinstance(hit,int):raise ValueError("invalid Japan Search response")
        except Exception as exc:
            errors.append(type(exc).__name__+": "+str(exc)[:180])
            if len(errors)>=2:break
            time.sleep(2);continue
        for n in batch:
            for row in targets[n]:
                for item in items:
                    if not isinstance(item,dict):continue
                    candidate=item_candidate(row,item,norm,fact_events,safe_url,kind,locality_match)
                    if candidate:
                        old=found.get(row["id"])
                        if not old or len(candidate["structuredEvents"])+len(candidate["discovered"])>len(old["structuredEvents"])+len(old["discovered"]):found[row["id"]]=candidate
                if hit<=len(items) or row["id"] in found:checked.add(row["id"])
        if hit>len(items) and len(batch)>1:
            missing=[n for n in batch if any(r["id"] not in checked for r in targets[n])]
            queue.extendleft(reversed([[n] for n in missing]))
        elif hit>len(items):
            # Record that the result was truncated; do not mark it as an exhausted search.
            for row in targets[batch[0]]:
                if row["id"] not in found:checked.discard(row["id"])
        time.sleep(2)
    return checked,found,{"japanSearchRequests":attempts,"japanSearchNewChecked":len(checked),"japanSearchNewMatches":len(found),"japanSearchErrors":errors}
def selftest():
    row={"id":"x","name":"試験城跡","area":"東京都","gaps":["source"]}
    norm=lambda x:re.sub(r"\s+","",x)
    item={"id":"test-123","common":{"title":"試験城","description":"東京都の試験城跡。戦国時代に築城されたと伝えられる。","linkUrl":"https://example.org/item"}}
    args=(norm,lambda n,b:[],lambda u:u,lambda u:"official",lambda a,b,u:a in b)
    assert item_candidate(row,item,*args)["discovered"]==["https://example.org/item"]
    assert item_candidate(dict(row,area="北海道"),item,*args) is None
    assert item_candidate(dict(row,name="別の城"),item,*args) is None
    print("Japan Search match fixtures passed")
if __name__=="__main__":selftest()
