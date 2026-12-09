#!/usr/bin/env python3
"""Resumable, evidence-first research queue. No API key or paid model.
Only the research branch receives machine candidates; structural checks are not editorial approval.
"""
import argparse, concurrent.futures, datetime as dt, hashlib, importlib.util, json, pathlib, re, subprocess, time, unicodedata, urllib.parse
from collections import Counter
from functools import lru_cache
from bs4 import BeautifulSoup

HERE=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("castle_source_check", HERE/"source-check.py")
net=importlib.util.module_from_spec(spec)
spec.loader.exec_module(net)
GOV="kunishitei.bunka.go.jp"
JH="japan-heritage.bunka.go.jp"
GOV_POLICY="https://kunishitei.bunka.go.jp/top/policy"
JH_POLICY="https://japan-heritage.bunka.go.jp/ja/kiyaku/"
HISTORY=re.compile(r"時代|世紀|[0-9０-９]{3,4}[）)]?年|築城|創建|建立|建築|建設|改修|居城|廃城|発掘|遺構|開設|創立|移転|出土|造営|藩主|戦国|鎌倉|室町|幕末|古墳|渡来|縄文|弥生")
WHEN=re.compile(r"(?:(?:西暦)?[0-9０-９]{3,4}[）)]?年|[0-9０-９]{1,2}世紀|(?:旧石器|縄文|弥生|古墳|飛鳥|奈良|平安|鎌倉|南北朝|室町|戦国|安土桃山|江戸|明治|大正|昭和)時代|幕末|(?:慶長|天正|元和|寛永|享保|安政|嘉永|文久|慶応|明治|大正|昭和|平成)[元一二三四五六七八九十百0-9０-９]+年)")
FEATURE=re.compile(r"石垣|土塁|堀切|空堀|水堀|曲輪|門跡|基壇|礎石|主屋|天守|櫓|梁|屋根|瓦|柱|外壁|出土|壁画|石室|墳丘|前方後円|井戸|街路|町並み|水路|庭園|展示|建物|遺構")
DESIGNATION=re.compile(r"指定年月日|指定された|指定を受け|登録された|登録を受け|文化財に指定|史跡に指定")
CHAPTERS=[
 (r"縄文","縄文時代の暮らし"),(r"弥生","弥生時代の社会"),(r"古墳時代|前方後円墳","古墳時代の社会"),
 (r"律令|国分寺|国府","律令国家と地方支配"),(r"平安時代","平安時代の社会"),
 (r"鎌倉幕府|鎌倉時代","武士の政権と鎌倉時代"),(r"南北朝","南北朝の動乱"),
 (r"室町時代","室町時代の社会"),(r"戦国時代|戦国大名","戦国大名と地域社会"),
 (r"豊臣秀吉|小田原攻め|奥羽仕置","豊臣秀吉の全国統一"),(r"関ヶ原","関ヶ原の戦いと江戸幕府"),
 (r"藩校","江戸時代の教育"),(r"江戸時代|藩主|参勤交代","江戸時代の幕藩体制"),
 (r"開国|ペリー|幕末","幕末と開国"),(r"戊辰戦争|明治維新","明治維新"),
 (r"明治時代|鉄道建設|産業革命","明治の近代化"),(r"沖縄戦|太平洋戦争","第二次世界大戦"),
 (r"琉球王国","琉球王国と交流"),(r"アイヌ","アイヌ文化と北方の歴史")]
def stamp(): return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
def norm(s): return re.sub(r"[\W_]+","",unicodedata.normalize("NFKC",str(s or ""))).casefold()
def read(p,default):
    if not p.exists(): return default
    return json.loads(p.read_text(encoding="utf-8"))
def save(p,x):
    p.parent.mkdir(parents=True,exist_ok=True)
    tmp=p.with_suffix(".tmp")
    tmp.write_text(json.dumps(x,ensure_ascii=False,sort_keys=True,indent=2)+"\n",encoding="utf-8")
    tmp.replace(p)
def safe_url(u):
    try:
        p=urllib.parse.urlsplit(u)
        if p.scheme!="https" or not p.hostname or p.username or p.password or p.port not in (None,443): return None
        if len(u)>1400 or re.search(r"/(?:login|logout|search|cart|admin)(?:/|$)",p.path,re.I): return None
        return urllib.parse.urlunsplit((p.scheme,p.netloc,p.path,p.query,""))
    except (ValueError,TypeError): return None
def kind(u):
    p=urllib.parse.urlsplit(u); h=p.hostname or ""
    if h==GOV and re.fullmatch(r"/heritage/detail/\d+/\d+/?",p.path): return "national"
    if h==JH and re.fullmatch(r"/ja/culturalproperties/result/\d+/?",p.path): return "japan_heritage"
    if h in (GOV,JH): return None
    if h.endswith(".lg.jp") or h.endswith(".go.jp") or h.endswith(".ac.jp"): return "official"
    if re.fullmatch(r"[a-z-]+\.wikipedia\.org",h) and p.path.startswith("/wiki/"): return "reference"
    return None
def national_id(u):
    m=re.fullmatch(r"/heritage/detail/(\d+)/(\d+)/?",urllib.parse.urlsplit(u).path)
    return tuple(map(int,m.groups())) if m else None
def direct_urls(row):
    a=[]
    m=re.search(r"(?:^|:)(?:dir-)?bunka-(\d+)-(\d+)$",row["id"])
    if m: a.append("https://"+GOV+"/heritage/detail/"+"/".join(m.groups()))
    for u in row.get("sourceUrls",[]):
        v=safe_url(u)
        if v and kind(v): a.append(v)
    return sorted(dict.fromkeys(a),key=lambda u:{"national":0,"japan_heritage":1,"official":2,"reference":3}[kind(u)])
def title_match(title,name):
    t,n=norm(title),norm(name)
    return len(n)>=3 and n in t
def page_soup(raw,headers):
    enc=headers.get_content_charset() if hasattr(headers,"get_content_charset") else None
    soup=BeautifulSoup(raw,"html.parser",from_encoding=enc)
    for x in soup(["script","style","noscript","iframe","nav","footer"]): x.decompose()
    return soup
def extract_section(soup,labels,stop):
    lines=[re.sub(r"\s+"," ",x).strip() for x in soup.stripped_strings]
    for i in reversed(range(len(lines))):
        if lines[i].rstrip(":：").strip() not in labels: continue
        parts=[]
        for line in lines[i+1:i+100]:
            if line.rstrip(":：").strip() in stop or any(line.startswith(t+" ") or line.startswith(t+"：") for t in stop) or re.match(r"Copyright|©|〖文責〗|【文責】",line,re.I): break
            if re.fullmatch(r"Loading|Zoom Mode|Zeom Level|[▶▷]",line): continue
            if len(line)>8: parts.append(line)
            if sum(map(len,parts))>10000: break
        body="\n".join(parts).strip()
        if len(body)>=70 and HISTORY.search(body): return body
    return ""
def analyze(body):
    sentences=[s.strip() for s in re.findall(r"[^。！？\n]+[。！？]?",body) if len(s.strip())>=18]
    facts=[s for s in sentences if HISTORY.search(s) and not DESIGNATION.search(s)]
    dates=[s for s in facts if WHEN.search(s)]
    views=[s for s in sentences if FEATURE.search(s) and not DESIGNATION.search(s)]
    school=[{"topic":t,"evidence":next(s for s in facts if re.search(p,s))} for p,t in CHAPTERS if any(re.search(p,s) for s in facts)]
    # Preserve complete sentences and qualifiers. Never assemble invented dates/people.
    chosen=set(dates[:3]+facts[:4]+views[:1]); selected=list(dict.fromkeys(s for s in sentences if s in chosen))
    return {"historyEvidence":selected[:7],"dateEvidence":dates[:6],"observationEvidence":views[:4],"schoolConnections":school[:3]}
# When reuse permission for narrative text is not established, only extract
# tightly scoped factual events. A source mention is not a license to copy prose.
EVENTS={"築城":"城の築造","建立":"建物の建立","創建":"創建","建設":"建設","建築":"建築","開設":"開設","創立":"創立","開館":"開館","再建":"再建","廃城":"廃城","焼失":"焼失","発掘":"発掘調査","移築":"移築","復元":"復元"}
ERA_NUM=r"(?:[0-9]{1,4}|元|[一二三四五六七八九十百]+)"
YEAR=r"(?:(?:明治|大正|昭和|平成|令和|慶長|天正|永禄|寛永|元和|嘉永|安政|文久|慶応|享保|天保)"+ERA_NUM+r"(?:\s*\(\d{3,4}\))?年|[12]\d{3}年)"
def fact_events(name,body):
    name=unicodedata.normalize("NFKC",name)
    out=[]
    for sentence in re.split(r"[。！？\n]",unicodedata.normalize("NFKC",body)):
        if len(sentence)>240 or DESIGNATION.search(sentence): continue
        if re.search(r"かつての|別の|模型|模擬|推定|可能性|不明|説がある|伝え|伝承|とされ|と考え|頃|ごろ|約",sentence): continue
        # A date and predicate must be in a short, subject-explicit clause.
        # Do not assign the date of a battle, museum or surrounding building to a castle.
        p=re.escape(name)+r"(?:は|が)[^、。]{0,8}("+YEAR+r")(?:に|、)?(?:[^、。]{0,12}?)("+"|".join(EVENTS)+r")(?:され|し|を行|を開始|した|された)"
        for m in re.finditer(p,sentence):
            fact={"date":m.group(1),"event":EVENTS[m.group(2)]}
            if fact not in out: out.append(fact)
    return out[:6]
def extract(row,url,raw,headers,final):
    k=kind(url)
    if not k or kind(final)!=k: return {"status":"redirect_identity_mismatch","url":url}
    soup=page_soup(raw,headers)
    title=soup.title.get_text(" ",strip=True) if soup.title else ""
    name=row["name"]; area=row.get("area","")
    page=soup.get_text("\n",strip=True)
    if k=="national":
        if national_id(url)!=national_id(final) or not title_match(page[:4500],name) or (area and not title_match(page[:4500],area)): return {"status":"identity_mismatch","url":url}
        body=extract_section(soup,{"詳細解説","解説文"},{"関連情報","写真一覧","地図表示","サイトマップ","御意見・お問い合わせ","詳細解説"})
    elif k=="japan_heritage":
        # Both individual property URL and name must match; never use the regional story.
        if urllib.parse.urlsplit(url).path.rstrip("/")!=urllib.parse.urlsplit(final).path.rstrip("/") or not title_match(title,name) or (area and not title_match(page,area)): return {"status":"identity_mismatch","url":url}
        body=extract_section(soup,{"概要"},{"ストーリーの位置づけ","ストーリーを読む","同じストーリーの構成文化財をみる","関連情報"})
    else:
        # Other sites may be copyrighted or generic lists. Discover links and
        # record their existence, not copies of their article bodies.
        heading=" ".join(x.get_text(" ",strip=True) for x in soup.select("h1,h2,h3")[:15])
        if title_match(title+" "+heading,name) and (not area or norm(area) in norm(page)):
            return {"status":"reference_found","url":final,"kind":k,"title":title[:240],"digest":hashlib.sha256(raw).hexdigest(),"structuredEvents":fact_events(name,page)}
        links=[]
        for a in soup.find_all("a",href=True):
            if not title_match(a.get_text(" ",strip=True),name): continue
            v=safe_url(urllib.parse.urljoin(final,a["href"]))
            if v and v!=final and urllib.parse.urlsplit(v).hostname==urllib.parse.urlsplit(final).hostname and kind(v)=="official": links.append(v)
        return {"status":"directory_only","url":final,"discovered":list(dict.fromkeys(links))[:3]}
    if not body: return {"status":"no_individual_description","url":final}
    evidence=analyze(body)
    if not evidence["historyEvidence"]: return {"status":"metadata_only","url":final}
    if k=="national":
        # Agency explicitly allows text reuse with credit. No photographs.
        return {"status":"licensed_candidate","url":final,"kind":k,"credit":"文化庁 国指定文化財等データベース（原文から抽出・未編集）","policy":GOV_POLICY,"digest":hashlib.sha256(body.encode()).hexdigest(),**evidence}
    # Portal has municipal authors and possible third-party text. Retain source
    # location and factual keywords only until specific reuse rights are reviewed.
    return {"status":"reference_found","url":final,"kind":k,"title":title[:240],"policy":JH_POLICY,"digest":hashlib.sha256(body.encode()).hexdigest(),"structuredEvents":fact_events(name,body),"dateTokens":list(dict.fromkeys(WHEN.findall(body)))[:12],"topics":[x["topic"] for x in evidence["schoolConnections"]]}
def fetch(row,url):
    try:
        status,raw,headers,final=net.retrieve(url,{"User-Agent":net.UA,"Accept":"text/html,application/xhtml+xml"})
        if status!=200: return {"status":"http_"+str(status),"url":url}
        if "html" not in headers.get("Content-Type","").lower(): return {"status":"non_html_manual","url":url}
        return extract(row,url,raw,headers,final)
    except Exception as e:
        return {"status":"unavailable","url":url,"reason":type(e).__name__+": "+str(e)[:180]}
def discover(row):
    """Search Wikipedia's public API only for possible individually named sources.
    Search matches are not location verification and never count as a history."""
    query='"'+row["name"].replace('"','')+'" '+row.get("area","")
    endpoint="https://ja.wikipedia.org/w/api.php?"+urllib.parse.urlencode({"action":"query","list":"search","srsearch":query,"srlimit":5,"format":"json","utf8":1})
    try:
        status,raw,headers,final=net.retrieve(endpoint,{"User-Agent":net.UA,"Accept":"application/json"})
        if status!=200: raise ValueError("HTTP "+str(status))
        data=json.loads(raw)
        links=[]
        for item in data.get("query",{}).get("search",[]):
            title=item.get("title","")
            if title_match(title,row["name"]):
                links.append("https://ja.wikipedia.org/wiki/"+urllib.parse.quote(title.replace(" ","_"),safe=""))
        return {"status":"discovery_only","kind":"discovery","url":endpoint,"discovered":links[:3],"notice":"Search results; identity not confirmed"}
    except Exception as e:
        return {"status":"discovery_unavailable","kind":"discovery","url":endpoint,"reason":type(e).__name__+": "+str(e)[:180]}
def municipal_index(path,rows):
    """Pinned CC BY 4.0 municipal dataset. Match stable identifier, name and prefecture."""
    if not path or not path.is_dir(): return {}
    wanted={}
    for row in rows:
        m=re.search(r"JMH-\d+-\d+",row["id"])
        if m: wanted.setdefault(m.group(),[]).append(row)
    out={}
    for p in sorted(path.glob("*.jsonl")):
        with p.open(encoding="utf-8") as f:
            for line in f:
                try: data=json.loads(line)
                except ValueError: continue
                if data.get("jmh_id") not in wanted: continue
                body=data.get("description")
                source=safe_url(data.get("source_url"))
                if not isinstance(body,str) or len(body)<45 or not source or not HISTORY.search(body): continue
                e=analyze(body)
                # Notes such as quantities and designation dates alone are not history.
                if not e["historyEvidence"] or not e["dateEvidence"]: continue
                for row in wanted[data["jmh_id"]]:
                    if norm(row["name"])!=norm(data.get("name")) or norm(row.get("area"))!=norm(data.get("pref")): continue
                    out[row["id"]]={"status":"licensed_candidate","kind":"municipal_open","url":source,"credit":"jp-municipal-heritage (kazuki-netizen), CC BY 4.0; original municipal source linked","policy":"https://creativecommons.org/licenses/by/4.0/","dataset":"https://github.com/kazuki-netizen/jp-municipal-heritage/tree/2303e533b4bf96d6e26d0fed7d68849e12c4be7d","digest":hashlib.sha256(body.encode()).hexdigest(),**e}
    return out
def process(row,old,municipal=None):
    existing=list(old.get("observations",[]))
    if municipal and not any(x.get("kind")=="municipal_open" for x in existing): existing.append(municipal)
    checked={x.get("requestedUrl",x["url"]) for x in existing if x["status"] not in {"unavailable"}}
    urls=direct_urls(row)+[u for o in existing for u in o.get("discovered",[])]
    urls=list(dict.fromkeys(urls))
    remaining=[u for u in urls if u not in checked]
    attempt=old.get("attempts",0)+1
    observations=existing[:]
    for u in remaining[:2]:
        o=fetch(row,u); o["requestedUrl"]=u
        observations=[x for x in observations if x.get("requestedUrl",x["url"])!=u]+[o]
    if len(remaining)<=2 and not any(x["status"]=="licensed_candidate" for x in observations) and not any(x.get("kind")=="discovery" and x["status"]!="discovery_unavailable" for x in observations):
        observations=[x for x in observations if x.get("kind")!="discovery"]+[discover(row)]
    best=next((x for x in observations if x["status"]=="licensed_candidate"),None)
    refs=[x for x in observations if x["status"]=="reference_found"]
    if best: status="licensed_candidate"
    elif refs or any(x.get("discovered") for x in observations): status="source_found"
    elif not urls: status="no_registered_individual_source"
    elif any(x["status"]=="unavailable" for x in observations): status="retry"
    else: status="no_usable_description"
    pending=any(u not in {x.get("requestedUrl",x["url"]) for x in observations if x["status"]!="unavailable"} for u in urls)
    pending=pending or any(u not in {x.get("requestedUrl",x["url"]) for x in observations} for o in observations for u in o.get("discovered",[]))
    # First pass over every ID before repeats. Network failures get backoff;
    # exhausted cases are revisited in later rounds without pretending success.
    wait=1 if pending and attempt<3 else min(30,2**min(attempt,5))
    due=(dt.datetime.now(dt.timezone.utc)+dt.timedelta(days=wait)).isoformat(timespec="seconds")
    return {"id":row["id"],"name":row["name"],"area":row.get("area",""),"attempts":attempt,"lastChecked":stamp(),"nextCheck":due,"status":status,"observations":observations}
def shard(id): return hashlib.sha256(id.encode()).hexdigest()[:2]
def selftest():
    h=BeautifulSoup("<html><title>国指定文化財</title><p>名称：試験城跡</p><div>指定年月日：2020年</div><h2>詳細解説</h2><p>戦国時代の城で、1550年に築城されたと伝えられる。山の曲輪と石垣が残る。発掘調査によって当時の建物跡が確認された。江戸時代に廃城となったと伝えられる。</p><p>サイトマップ</p></html>","html.parser")
    b=extract_section(h,{"詳細解説"},{"サイトマップ"})
    assert "1550年" in b and "2020年" not in b and "サイトマップ" not in b
    e=analyze(b); assert e["dateEvidence"] and e["observationEvidence"] and e["schoolConnections"]
    assert not analyze("2020年に史跡に指定された。")["historyEvidence"]
    assert kind("https://kunishitei.bunka.go.jp/heritage/detail/401/53")=="national"
    assert kind("https://japan-heritage.bunka.go.jp/ja/stories/story001/") is None
    assert direct_urls({"id":"castle:dir-bunka-401-00003540","sourceUrls":[]})==["https://kunishitei.bunka.go.jp/heritage/detail/401/00003540"]
    assert not safe_url("https://user:pass@example.org/")
    assert not title_match("同名の別施設","試験城跡")
    assert fact_events("試験城","試験城は1600年に築城された。")==[{"date":"1600年","event":"城の築造"}]
    assert not fact_events("試験城","試験城は1600年に築城されたと伝えられる。")
    assert not fact_events("試験城","別の城は1600年に築城された。試験城はその隣にある。")
    print("Fixture tests passed")
def main():
    p=argparse.ArgumentParser();p.add_argument("--repo",type=pathlib.Path);p.add_argument("--municipal-data",type=pathlib.Path);p.add_argument("--limit",type=int,default=120);p.add_argument("--selftest",action="store_true");a=p.parse_args()
    selftest()
    if a.selftest: return
    if not a.repo: p.error("--repo required")
    root=a.repo.resolve(); work=root/"research-work"; work.mkdir(exist_ok=True)
    subprocess.run(["node","story-audit.cjs",str(work)],cwd=root,check=True)
    audit=read(work/"story-coverage.json",{});rows=audit["rows"]
    assert len({r["id"] for r in rows})==len(rows)
    municipal=municipal_index(a.municipal_data,rows)
    base=root/"history-research-data"; base.mkdir(exist_ok=True)
    shards={}
    for f in base.glob("[0-9a-f][0-9a-f].json"): shards[f.stem]=read(f,{})
    previous={k:v for d in shards.values() for k,v in d.items()}
    now=stamp(); pending=[r for r in rows if r["gaps"] and (r["id"] not in previous or previous[r["id"]].get("nextCheck","")<=now)]
    pending.sort(key=lambda r:(previous.get(r["id"],{}).get("attempts",0),not any(kind(u) in ("national","japan_heritage") for u in direct_urls(r)),r["id"]))
    batch=pending[:max(1,min(a.limit,240))]
    changed=set()
    deadline=time.monotonic()+25*60
    # Bound outstanding work so partial results can be committed before job timeout.
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        iterator=iter(batch); futures={}
        def refill():
            while len(futures)<5 and time.monotonic()<deadline:
                row=next(iterator,None)
                if row is None: break
                futures[pool.submit(process,row,previous.get(row["id"],{}),municipal.get(row["id"]))]=row
        refill()
        while futures:
            done,_=concurrent.futures.wait(futures,return_when=concurrent.futures.FIRST_COMPLETED)
            for f in done:
                row=futures.pop(f); result=f.result(); key=shard(row["id"])
                shards.setdefault(key,{})[row["id"]]=result
                save(base/(key+".json"),shards[key]);changed.add(key)
            refill()
    row_ids={r["id"] for r in rows}
    records={k:v for d in shards.values() for k,v in d.items() if k in row_ids}
    counts=Counter(x["status"] for x in records.values())
    # Preview contains licensed evidence only, never marks an entry as reviewed.
    preview={id:{"name":r["name"],"area":r["area"],"candidate":next(o for o in r["observations"] if o["status"]=="licensed_candidate")} for id,r in records.items() if r["status"]=="licensed_candidate"}
    (root/"story-auto-data.js").write_text("'use strict';\n// Machine-extracted official evidence. NOT editorially reviewed.\nwindow.CASTLE_STORY_AUTO_EVIDENCE="+json.dumps(preview,ensure_ascii=False,separators=(",",":")).replace("\u2028","\\u2028").replace("\u2029","\\u2029")+";\n",encoding="utf-8")
    report={"updated":stamp(),"scope":len(rows),"structuralPass":audit["summary"]["passesStructuralGate"],"structuralGaps":audit["summary"]["requiresFurtherWork"],"attempted":len(records),"unattemptedGaps":sum(bool(r["gaps"]) and r["id"] not in records for r in rows),"statusCounts":dict(counts),"batch":len(batch),"machineEvidenceCount":len(preview),"matchedMunicipalNarratives":len(municipal),"publicationEligible":False,"notice":"Machine evidence is not a completed or editorially verified story. Never publish automatically."}
    save(root/"history-research-progress.json",report)
    print(json.dumps(report,ensure_ascii=False))
if __name__=="__main__": main()
