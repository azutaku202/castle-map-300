#!/usr/bin/env python3
"""One pass over an official downloadable Wikimedia dump; keep only exact catalogue matches.
No repeated article scraping, no blocked API bypass, no raw dump in git.
"""
import argparse,bz2,datetime as dt,hashlib,importlib.util,json,pathlib,re,tempfile,time,urllib.error,urllib.parse,urllib.request,urllib.robotparser,xml.etree.ElementTree as ET
import mwparserfromhell
HERE=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("history_research",HERE/"history-research.py")
research=importlib.util.module_from_spec(spec);spec.loader.exec_module(research)
bulk=research.bulk
URL="https://dumps.wikimedia.org/jawiki/latest/jawiki-latest-pages-articles-multistream.xml.bz2"
UA="CastleArchiveDumpReader/1.0 (+https://github.com/azutaku202/castle-map-300)"
MAX=9_000_000_000
def digest_rows(rows):
    payload=[[r["id"],r["name"],r.get("area",""),bulk.terms(r)] for r in rows]
    return hashlib.sha256(json.dumps(payload,ensure_ascii=False,sort_keys=True).encode()).hexdigest()
def get_rows(root):
    import subprocess
    subprocess.run(["node","story-audit.cjs",str(root/"research-work")],cwd=root,check=True)
    return json.loads((root/"research-work/story-coverage.json").read_text(encoding="utf-8"))["rows"]
def download(dest):
    # This is the official, deliberately offered bulk file. Respect explicit
    # robots restrictions if present; do not alter identity or route on denial.
    rp=urllib.robotparser.RobotFileParser()
    try:
        with urllib.request.urlopen(urllib.request.Request("https://dumps.wikimedia.org/robots.txt",headers={"User-Agent":UA}),timeout=20) as r:
            rp.parse(r.read(200000).decode("utf-8","replace").splitlines())
    except urllib.error.HTTPError as e:
        if e.code in (404,410):rp.parse([])
        else:raise
    if not rp.can_fetch(UA,URL):raise ValueError("dump download disallowed by robots")
    req=urllib.request.Request(URL,headers={"User-Agent":UA,"Accept":"application/octet-stream"})
    h=hashlib.sha256();size=0;start=time.monotonic()
    with urllib.request.urlopen(req,timeout=60) as r,dest.open("wb") as out:
        u=urllib.parse.urlsplit(r.geturl())
        if u.scheme!="https" or u.hostname!="dumps.wikimedia.org" or not u.path.startswith("/jawiki/"):raise ValueError("unexpected dump redirect")
        if r.status!=200:raise ValueError("unexpected dump HTTP status")
        expected=int(r.headers.get("Content-Length","0"))
        if expected>MAX:raise ValueError("dump exceeds download limit")
        for chunk in iter(lambda:r.read(2*1024*1024),b""):
            size+=len(chunk)
            if size>MAX or time.monotonic()-start>55*60:raise ValueError("dump size or time limit")
            out.write(chunk);h.update(chunk)
        if expected and expected!=size:raise ValueError("incomplete dump")
        if size<1_000_000:raise ValueError("unexpectedly small dump")
        return {"url":r.geturl(),"bytes":size,"sha256":h.hexdigest(),"lastModified":r.headers.get("Last-Modified","")}
def local(tag):return tag.rsplit("}",1)[-1]
def child(el,name):
    return next((x for x in el if local(x.tag)==name),None)
def txt(el,name):
    x=child(el,name);return x.text or "" if x is not None else ""
def plain(wikitext):
    # Drop tables, refs and other nonprose elements, keep the source's uncertainty.
    wikitext=re.sub(r"\{\|[\s\S]*?\|\}","",wikitext)
    wikitext=re.sub(r"<ref\b[^>]*(?:/>|>[\s\S]*?</ref>)","",wikitext,flags=re.I)
    code=mwparserfromhell.parse(wikitext[:250000])
    parts=[]
    for section in code.get_sections(include_lead=True,include_headings=True,flat=True):
        headings=section.filter_headings(recursive=False)
        heading=headings[0].title.strip_code().strip() if headings else ""
        if heading and not re.search(r"歴史|沿革|概要|由来|建築|構造|遺構|城郭|発掘|変遷|築城|成立|特徴|戦い|合戦|経緯|建設|開館|史跡",heading):continue
        text=section.strip_code(normalize=True,collapse=True)
        text=re.sub(r"\[\d+\]","",text)
        text="\n".join(x.strip() for x in text.splitlines() if len(x.strip())>=12)
        if text:parts.append(text)
        if sum(map(len,parts))>14000:break
    return "\n".join(parts)[:18000]
def scan(file,rows):
    byname={}
    for row in rows:
        if not row["gaps"]:continue
        for t in bulk.terms(row):byname.setdefault(bulk.norm(t),[]).append(row)
    matched={};seen=set();num=0;root=None
    with bz2.open(file,"rb") as stream:
        for event,el in ET.iterparse(stream,events=("start","end")):
            if root is None:root=el
            if event!="end" or local(el.tag)!="page":continue
            num+=1
            title=txt(el,"title")
            base=re.sub(r"\s*[（(][^）)]{1,35}[）)]$","",title)
            targets={r["id"]:r for key in (bulk.norm(title),bulk.norm(base)) for r in byname.get(key,[])}
            if targets and txt(el,"ns")=="0" and child(el,"redirect") is None:
                rev=child(el,"revision")
                if rev is not None:
                    raw=txt(rev,"text")
                    if raw and not re.search(r"\{\{\s*(?:曖昧さ回避|aimai|disambiguation|人名の曖昧さ回避)\b",raw,re.I):
                        try:
                            text=plain(raw)
                            page={"title":title,"ns":0,"pageid":int(txt(el,"id")),"lastrevid":int(txt(rev,"id")),"extract":text,"pageprops":{}}
                            for rid,row in targets.items():
                                seen.add(rid)
                                if not bulk.match(row,page,title):continue
                                item=bulk.candidate(row,page,research.analyze)
                                if item:
                                    item["dataset"]=URL
                                    old=matched.get(rid)
                                    if not old or len(item.get("historyEvidence",[]))>len(old["observation"].get("historyEvidence",[])):matched[rid]={"name":row["name"],"area":row.get("area",""),"observation":item}
                        except (ValueError,TypeError,AttributeError):pass
            root.clear()
            if num%250000==0:print("Dump pages scanned:",num,"matched:",len(matched),flush=True)
    return matched,num,len(seen)
def selftest():
    import tempfile
    fixture='<mediawiki xmlns="http://www.mediawiki.org/xml/export-0.11/"><page><title>試験城</title><ns>0</ns><id>12</id><revision><id>34</id><text>試験城は東京都にある城である。戦国時代に築城されたと伝えられる。江戸時代に改修が行われた。発掘調査では石垣や土塁が確認された。\n==歴史==\n1550年に築城されたと伝えられる。</text></revision></page></mediawiki>'
    with tempfile.TemporaryDirectory() as d:
        f=pathlib.Path(d)/"test.bz2";f.write_bytes(bz2.compress(fixture.encode()))
        rows=[{"id":"castle:test","name":"試験城","area":"東京都","gaps":["history"],"sourceUrls":[]},{"id":"castle:other","name":"試験城","area":"北海道","gaps":["history"],"sourceUrls":[]}]
        found,n,seen=scan(f,rows)
        assert n==1 and "castle:test" in found and "castle:other" not in found
    print("Dump extraction fixtures passed")
def main():
    p=argparse.ArgumentParser();p.add_argument("--repo",type=pathlib.Path);p.add_argument("--selftest",action="store_true");p.add_argument("--check",action="store_true");a=p.parse_args()
    selftest()
    if a.selftest:return
    root=a.repo.resolve();rows=get_rows(root);fingerprint=digest_rows(rows);output=root/"wiki-dump-matches.json"
    if output.exists():
        old=json.loads(output.read_text(encoding="utf-8"))
        if old.get("complete") and old.get("catalogueDigest")==fingerprint:
            print("Existing full dump lookup is current for this catalogue");return
    if a.check:raise SystemExit(3)
    with tempfile.TemporaryDirectory(prefix="castle-history-") as d:
        file=pathlib.Path(d)/"jawiki.xml.bz2";meta=download(file)
        matches,pages,title_matches=scan(file,rows)
    research.save(output,{"complete":True,"catalogueDigest":fingerprint,"scope":len(rows),"pagesScanned":pages,"titleMatches":title_matches,"matched":len(matches),"source":meta,"matches":matches,"checkedAt":research.stamp(),"notice":"Licensed reference drafts; no official-source verification implied."})
    print(json.dumps({"scope":len(rows),"pagesScanned":pages,"matched":len(matches)}))
if __name__=="__main__":main()
