"""Bulk exact-title discovery. No search-result prose is treated as historical fact.
Wikipedia article excerpts are separate CC BY-SA reference data, never official histories.
"""
import collections, datetime as dt, hashlib, json, re, unicodedata, urllib.parse
from collections import defaultdict

LICENSE="https://creativecommons.org/licenses/by-sa/4.0/"
WIKI="https://ja.wikipedia.org"
PREF=re.compile(r"(?:北海道|東京都|大阪府|京都府|[^\s、。]{2,3}県)$")
def norm(s): return re.sub(r"[\W_]+","",unicodedata.normalize("NFKC",str(s or ""))).casefold()
def title(s): return unicodedata.normalize("NFKC",str(s or "")).replace("_"," ").strip()
def wiki_title(url):
    try:
        u=urllib.parse.urlsplit(url)
        if u.scheme!="https" or u.hostname!="ja.wikipedia.org" or not u.path.startswith("/wiki/"): return None
        t=urllib.parse.unquote(u.path[6:]).replace("_"," ").strip()
        return t if t and ":" not in t and len(t)<150 else None
    except (ValueError,TypeError): return None
def terms(row):
    explicit=[t for u in row.get("sourceUrls",[]) if (t:=wiki_title(u))]
    name=str(row.get("name","")).strip()
    # An explicit existing article URL is useful, but still requires locality and title checks.
    variants=[*explicit,name]
    if name.endswith(("城跡","城址","城趾")): variants.append(name[:-1])
    if len(name)>2 and name.endswith(("跡","址","趾")): variants.append(name[:-1])
    return list(dict.fromkeys(t for t in variants if 2<=len(t)<=100 and ":" not in t))[:3]
def same_name(a,b):
    a,b=norm(a),norm(b)
    if not a or not b:return False
    return a==b or re.sub(r"[跡址趾]$","",a)==re.sub(r"[跡址趾]$","",b)
def match(row,page,requested):
    if page.get("missing") or page.get("invalid") or page.get("ns")!=0:return False
    if "disambiguation" in page.get("pageprops",{}): return False
    name=row.get("name",""); area=row.get("area","")
    t=page.get("title",""); text=page.get("extract","")
    base=re.sub(r"\s*[（(][^）)]{1,35}[）)]$","",t)
    if not same_name(name,base):return False
    if not area or len(norm(area))<2:return False
    # Require both name and locality in the lead. Exact Wikipedia URLs alone are not identity.
    # Prefer the actual article's opening rather than mentions of other localities later in the page.
    if norm(area) not in norm(text[:850]):return False
    if norm(base) not in norm(text[:350]) and norm(name) not in norm(text[:350]):return False
    return len(text)>=75 and isinstance(page.get("lastrevid"),int) and isinstance(page.get("pageid"),int)
def candidate(row,page,analyze):
    evidence=analyze(page.get("extract",""))
    if not evidence.get("historyEvidence"):return None
    rev=page["lastrevid"]
    return {"status":"licensed_candidate","kind":"wiki_ccby_sa","url":WIKI+"/w/index.php?oldid="+str(rev),"articleUrl":page.get("canonicalurl") or WIKI+"/wiki/"+urllib.parse.quote(page["title"].replace(" ","_")),"credit":"日本語版Wikipedia「"+page["title"]+"」の執筆者（CC BY-SA 4.0・抜粋・機械編集）","policy":LICENSE,"revision":rev,"digest":hashlib.sha256(page["extract"].encode()).hexdigest(),"referenceOnly":True,**evidence}
def lookup(rows,previous,fetch_json,analyze,max_requests=18):
    """Try up to 20 distinct titles per API request; only keep verified matches.
    Cache resolved title attempts per ID; do not mark transient errors as successful lookup.
    """
    index=defaultdict(list)
    for row in rows:
        if not row.get("gaps"):continue
        old=previous.get(row["id"],{})
        if any(x.get("status")=="licensed_candidate" and x.get("kind")!="wiki_ccby_sa" for x in old.get("observations",[])):continue
        tried=set(old.get("bulkWikiTitles",[]))
        for t in terms(row):
            if t not in tried:index[t].append(row)
    # Interleave prefectures so that the first 360 titles aren't only the same locality.
    keys=sorted(index,key=lambda t:(len(index[t]),t))
    requests=0; successes=0; attempted=defaultdict(list); candidates={}; failures=[]
    for start in range(0,min(len(keys),20*max_requests),20):
        names=keys[start:start+20]; requests+=1
        q={"action":"query","prop":"extracts|info|pageprops","inprop":"url","ppprop":"disambiguation|wikibase_item","redirects":"1","exintro":"1","explaintext":"1","exlimit":"20","titles":"|".join(names),"format":"json","formatversion":"2","maxlag":"5"}
        url=WIKI+"/w/api.php?"+urllib.parse.urlencode(q)
        try:
            data=fetch_json(url)
            if "error" in data:raise ValueError(str(data["error"])[:150])
            query=data.get("query")
            if not isinstance(query,dict) or not isinstance(query.get("pages"),list):raise ValueError("invalid query response")
            redirects={title(x["from"]):title(x["to"]) for x in query.get("normalized",[])+query.get("redirects",[])}
            pages={title(x.get("title","")):x for x in query["pages"]}
            successes+=1
        except Exception as exc:
            failures.append(type(exc).__name__+": "+str(exc)[:160])
            # A blocked/rate limited endpoint should not be hammered.
            if len(failures)>=2:break
            continue
        for t in names:
            resolved=title(t); seen=set()
            while resolved in redirects and resolved not in seen:
                seen.add(resolved);resolved=redirects[resolved]
            page=pages.get(resolved)
            for row in index[t]:
                rid=row["id"];attempted[rid].append(t)
                if not page or not match(row,page,t):continue
                e=candidate(row,page,analyze)
                if e and rid not in candidates:candidates[rid]=e
    return attempted,candidates,{"wikiApiRequests":requests,"wikiApiSuccesses":successes,"wikiTitlesChecked":sum(map(len,attempted.values())),"wikiCandidateCount":len(candidates),"wikiErrors":failures}
def selftest():
    assert wiki_title("https://ja.wikipedia.org/wiki/%E6%B1%9F%E6%88%B8%E5%9F%8E")=="江戸城"
    r={"id":"test","name":"試験城跡","area":"東京都","gaps":["source"],"sourceUrls":[]}
    p={"title":"試験城","ns":0,"pageid":1,"lastrevid":2,"extract":"試験城は東京都にある城である。戦国時代に築城されたと伝えられる。江戸時代に改修が行われた。調査で石垣が確認された。"+"詳しい歴史の説明。" * 4,"pageprops":{}}
    assert match(r,p,"試験城")
    assert not match(dict(r,area="北海道"),p,"試験城")
    assert not match(r,dict(p,pageprops={"disambiguation":""}),"試験城")
    assert not match(dict(r,name="別の城"),p,"試験城")
    def api(url):
        return {"query":{"pages":[p]}}
    a,c,m=lookup([r],{},api,lambda s:{"historyEvidence":[s]})
    assert "test" in a and c["test"]["referenceOnly"] and c["test"]["revision"]==2
    print("Bulk identity and revision fixtures passed")
if __name__=="__main__":selftest()
