#!/usr/bin/env python3
"""Compile the actual source-backed application dataset, not just progress counts.
Automated reproducibility checks are not independent historical or editorial review.
"""
import argparse, hashlib, importlib.util, json, pathlib, re
from collections import Counter
HERE=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("compose",HERE/"history-compose.py")
compose=importlib.util.module_from_spec(spec);spec.loader.exec_module(compose)
def read(p,default):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default
def canonical(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(",",":"))
def digest(x):return hashlib.sha256(canonical(x).encode()).hexdigest()
def clean(s):return compose.clean(s)
def identity(row,x):
    return bool(x and clean(row["name"])==clean(x.get("name","")) and clean(row.get("area",""))==clean(x.get("area","")))
def url_ok(u):
    return isinstance(u,str) and re.fullmatch(r"https://[^\s/]+(?:/[^\s]*)?",u) is not None
def from_draft(row,d,record,existing):
    if not identity(row,d) or not d.get("sources"):return None
    if not all(url_ok(s.get("url")) for s in d["sources"]):return None
    # Reproduce from exact saved evidence, including factual field templates.
    expected=compose.draft(row,record,existing)
    if not expected:return None
    comparable=("name","area","method","paragraphs","chronology","observations","school","sources","supplementalEvidence")
    if any(expected.get(k)!=d.get(k) for k in comparable):return None
    primary=d["sources"][0]
    strict=any(o.get("kind")=="national" and o.get("extractVersion",0)>=2 and o.get("status")=="licensed_candidate" and o.get("digest")==primary.get("evidenceDigest") and o.get("url")==primary.get("url") and not o.get("profileOnly") for o in record.get("observations",[]))
    all_fields=bool(d.get("paragraphs") and d.get("chronology") and d.get("observations") and d.get("school") and not d.get("gaps") and d.get("status")=="draft_ready")
    state="source_fidelity_pass" if strict and all_fields else "source_backed_draft"
    if d.get("status")=="reference_draft":state="reference_only"
    return {"name":row["name"],"area":row.get("area",""),"state":state,"paragraphs":d.get("paragraphs",[]),"chronology":d.get("chronology",[]),"observations":d.get("observations",[]),"school":d.get("school",[]),"glossary":d.get("glossary",[]),"sources":d["sources"],"gaps":d.get("gaps",[]),"method":d.get("method"),"supplementalEvidence":d.get("supplementalEvidence",[]),"sourceReproduced":True,"editoriallyReviewed":False}
def from_existing(row,e):
    if not identity(row,e) or not url_ok(e.get("source")) or not isinstance(e.get("text"),str) or not e["text"].strip():return None
    sources=[{"url":e["source"],"credit":e.get("sourceLabel","既存解説の出典")}]
    for x in e.get("sources",[]):
        if isinstance(x,list) and len(x)==2 and url_ok(x[1]) and x[1] not in {s["url"] for s in sources}:sources.append({"url":x[1],"credit":x[0]})
    return {"name":row["name"],"area":row.get("area",""),"state":"existing_structure_pass" if not row.get("gaps") else "existing_partial","paragraphs":[e["text"]],"chronology":e.get("chronology",[]),"observations":[e["look"]] if e.get("look") else [],"school":[e["school"]] if e.get("school") else [],"sources":sources,"gaps":row.get("gaps",[]),"method":"existing_app","sourceReproduced":False,"editoriallyReviewed":False}
def compile_rows(rows,drafts,records,existing):
    content={};missing=[];counts=Counter();rejected=[]
    for row in rows:
        rid=row["id"];record=records.get(rid,{})
        if record and not identity(row,record):record={}
        d=drafts.get(rid);e=existing.get(rid)
        item=from_draft(row,d,record,e) if d else None
        if d and not item:rejected.append(rid)
        old=from_existing(row,e)
        if old and (not item or old["state"]=="existing_structure_pass"):item=old
        if item:
            item["contentDigest"]=digest(item);content[rid]=item;counts[item["state"]]+=1
        else:
            missing.append({"id":rid,"name":row["name"],"area":row.get("area",""),"gaps":row.get("gaps",[]),"sourceUrls":row.get("sourceUrls",[]),"researchStatus":record.get("status","unattempted")})
            counts["missing_individual_content"]+=1
    assert len(content)+len(missing)==len(rows)
    # No automatic publication of machine interpretations. The build can be
    # used as a research reference dataset with per-entry status and attribution.
    return content,missing,{"scope":len(rows),"contentCount":len(content),"missingContentCount":len(missing),"counts":dict(counts),"reproductionRejected":len(rejected),"reproductionRejectedIds":rejected,"editoriallyReviewed":0,"publicationEligible":False,"notice":"Source-fidelity pass means the draft was reproduced from a matching official source with required fields. It is not independent verification of historical truth."}
def test():
    row={"id":"castle:test","name":"試験城","area":"試験県","gaps":["individual_history"]}
    ob={"status":"licensed_candidate","kind":"national","extractVersion":2,"url":"https://example.org/1","credit":"資料","policy":"https://example.org/policy","digest":"fixture","historyEvidence":["戦国時代に築城されたと伝えられている城で、周囲の丘陵を利用して複数の曲輪が設けられていた。","発掘調査によりこの城の大規模な土塁と堀切が確認され、江戸時代には領主の居館として利用されていたことが記録されている。"],"dateEvidence":["戦国時代に築城されたと伝えられている城である。"],"observationEvidence":["発掘調査によりこの城の大規模な土塁と堀切が確認され、江戸時代に領主の居館として利用された。"],"schoolConnections":[{"topic":"戦国大名と地域社会","evidence":"戦国時代に築城されたと伝えられている城である。"}]}
    record={"id":row["id"],"name":row["name"],"area":row["area"],"observations":[ob]}
    d=compose.draft(row,record);assert d and d["status"]=="draft_ready"
    item=from_draft(row,d,record,None);assert item and item["state"]=="source_fidelity_pass" and not item["editoriallyReviewed"]
    bad=dict(d,paragraphs=["創作した歴史"]);assert from_draft(row,bad,record,None) is None
    assert from_draft(dict(row,name="別の城"),d,record,None) is None
    content,missing,summary=compile_rows([row],{row["id"]:d},{row["id"]:record},{})
    assert len(content)==1 and not missing and not summary["publicationEligible"]
    content,missing,summary=compile_rows([row],{},{},{})
    assert len(missing)==1 and not content
    print("Source fidelity and compilation fixtures passed")
def main():
    p=argparse.ArgumentParser();p.add_argument("--repo",type=pathlib.Path);p.add_argument("--selftest",action="store_true");a=p.parse_args();test()
    if a.selftest:return
    root=a.repo.resolve()
    audit=read(root/"research-work/story-coverage.json",{});rows=audit["rows"]
    existing=read(root/"research-work/existing-individual-stories.json",{})
    records={}
    for f in sorted((root/"history-research-data").glob("[0-9a-f][0-9a-f].json")):records.update(read(f,{}))
    text=(root/"story-draft-data.js").read_text(encoding="utf-8")
    marker="window.CASTLE_STORY_DRAFTS=";payload=text.split(marker,1)[1].strip();assert payload.endswith(";")
    drafts=json.loads(payload[:-1])
    content,missing,summary=compile_rows(rows,drafts,records,existing)
    assert len({r["id"] for r in rows})==len(rows)
    # JSON is portable and contains source text plus provenance, rather than executable downloaded code.
    compose.write(root/"history-compiled.json",{"schema":1,"summary":summary,"records":content,"missing":missing})
    progress=read(root/"history-research-progress.json",{})
    progress["compiledContentCount"]=summary["contentCount"]
    progress["missingCompiledContent"]=summary["missingContentCount"]
    progress["sourceFidelityPass"]=summary["counts"].get("source_fidelity_pass",0)
    progress["compiledCounts"]=summary["counts"]
    progress["reproductionRejected"]=summary["reproductionRejected"]
    progress["publicationEligible"]=False
    compose.write(root/"history-research-progress.json",progress)
    print(canonical(summary))
if __name__=="__main__":main()
