#!/usr/bin/env python3
"""Merge checkpoint records by stable place ID. Never overwrite a newer success with a failed request."""
import argparse, json, pathlib, hashlib
def key(o):return (o.get("kind",""),o.get("requestedUrl",o.get("url","")))
def weight(o):
    return {"licensed_candidate":4,"reference_found":3,"directory_only":2,"discovery_only":2,"unavailable":0,"discovery_unavailable":0}.get(o.get("status"),1)
def merge(a,b):
    if a.get("name")!=b.get("name") or a.get("area")!=b.get("area"):return a
    newer,older=(b,a) if b.get("lastChecked","")>=a.get("lastChecked","") else (a,b)
    merged=dict(newer)
    merged["attempts"]=max(a.get("attempts",0),b.get("attempts",0))
    merged["bulkWikiTitles"]=list(dict.fromkeys(a.get("bulkWikiTitles",[])+b.get("bulkWikiTitles",[])))
    merged["wikidataChecked"]=bool(a.get("wikidataChecked") or b.get("wikidataChecked"))
    obs={}
    for x in older.get("observations",[])+newer.get("observations",[]):
        k=key(x)
        if k not in obs or weight(x)>=weight(obs[k]):obs[k]=x
    merged["observations"]=list(obs.values())
    if any(x.get("status")=="licensed_candidate" for x in obs.values()):merged["status"]="licensed_candidate"
    elif any(x.get("status")=="reference_found" for x in obs.values()):merged["status"]="source_found"
    return merged
def load(root):
    result={}
    for f in sorted(root.glob("[0-9a-f][0-9a-f].json")):
        data=json.loads(f.read_text(encoding="utf-8"))
        for id,r in data.items():
            if id!=r.get("id") or id in result:raise ValueError("invalid or duplicate checkpoint ID: "+id)
            result[id]=r
    return result
def save(path,records):
    path.mkdir(parents=True,exist_ok=True); groups={}
    for id,r in records.items():
        shard=hashlib.sha256(id.encode()).hexdigest()[:2]
        groups.setdefault(shard,{})[id]=r
    for key,group in groups.items():
        file=path/(key+".json");tmp=file.with_suffix(".tmp");tmp.write_text(json.dumps(group,ensure_ascii=False,indent=2,sort_keys=True)+"\n",encoding="utf-8");tmp.replace(file)
def tests():
    a={"id":"x","name":"城","area":"県","attempts":2,"lastChecked":"2026-01-01","observations":[{"kind":"national","url":"https://example.org","status":"licensed_candidate"}]}
    b={**a,"attempts":3,"lastChecked":"2026-01-02","observations":[{"kind":"national","url":"https://example.org","status":"unavailable"}],"bulkWikiTitles":["城"]}
    r=merge(a,b);assert r["status"]=="licensed_candidate" and r["attempts"]==3 and r["bulkWikiTitles"]==["城"]
    assert merge(a,dict(b,area="別県"))==a
    print("Checkpoint merge fixtures passed")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--selftest",action="store_true");p.add_argument("--local",type=pathlib.Path);p.add_argument("--incoming",type=pathlib.Path);a=p.parse_args();tests()
    if not a.selftest:
        local=load(a.local);incoming=load(a.incoming)
        for id,r in incoming.items():local[id]=merge(local[id],r) if id in local else r
        save(a.local,local);print("Merged",len(local),"place checkpoints")
