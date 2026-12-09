#!/usr/bin/env python3
"""Resumable, evidence-first research queue. No API key or paid model.
Only the research branch receives machine candidates; structural checks are not editorial approval.
"""
import argparse, concurrent.futures, datetime as dt, hashlib, importlib.util, json, pathlib, re, subprocess, threading, time, unicodedata, urllib.error, urllib.parse
from collections import Counter, OrderedDict, defaultdict, deque
from functools import lru_cache
from bs4 import BeautifulSoup

HERE=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("castle_source_check", HERE/"source-check.py")
net=importlib.util.module_from_spec(spec)
spec.loader.exec_module(net)
bspec=importlib.util.spec_from_file_location('history_bulk', HERE/'history-bulk.py')
bulk=importlib.util.module_from_spec(bspec); bspec.loader.exec_module(bulk)
jspec=importlib.util.spec_from_file_location('history_japan_search', HERE/'history-japan-search.py')
archive=importlib.util.module_from_spec(jspec);jspec.loader.exec_module(archive)
nspec=importlib.util.spec_from_file_location('history_national', HERE/'history-national.py')
national=importlib.util.module_from_spec(nspec);nspec.loader.exec_module(national)
EXTRACT_VERSION=2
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

# Older municipal domains were used before the .lg.jp migration.
PREFECTURE_DOMAINS=dict(zip("北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県 茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県 三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県".split(),"hokkaido aomori iwate miyagi akita yamagata fukushima ibaraki tochigi gunma saitama chiba tokyo kanagawa niigata toyama ishikawa fukui yamanashi nagano gifu shizuoka aichi mie shiga kyoto osaka hyogo nara wakayama tottori shimane okayama hiroshima yamaguchi tokushima kagawa ehime kochi fukuoka saga nagasaki kumamoto oita miyazaki kagoshima okinawa".split()))
def legacy_municipal(host):
    m=re.fullmatch(r"(?:[a-z0-9-]+\.)*(?:city|town|vill|village|ku)\.[a-z0-9-]+\.([a-z]+)\.jp",host)
    if not m:m=re.fullmatch(r"(?:[a-z0-9-]+\.)*pref\.([a-z]+)\.jp",host)
    return m.group(1) if m and m.group(1) in PREFECTURE_DOMAINS.values() else None
def locality_match(area,page,url):
    if not area:return False
    if norm(area) in norm(page):return True
    return bool(area in PREFECTURE_DOMAINS and legacy_municipal(urllib.parse.urlsplit(url).hostname or "")==PREFECTURE_DOMAINS[area])

def kind(u):
    p=urllib.parse.urlsplit(u); h=p.hostname or ""
    if h==GOV and re.fullmatch(r"/heritage/detail/\d+/\d+/?",p.path): return "national"
    if h==JH and re.fullmatch(r"/ja/culturalproperties/result/\d+/?",p.path): return "japan_heritage"
    if h in (GOV,JH): return None
    if h.endswith(".lg.jp") or h.endswith(".go.jp") or h.endswith(".ac.jp") or legacy_municipal(h) or h=="whc.unesco.org" or h.endswith(".gov.uk") or h.endswith(".gov.wales"): return "official"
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
        f=national.fields(soup); ident=national_id(url)
        if ident!=national_id(final) or not national.matches(row,f,norm): return {"status":"identity_mismatch","url":url}
        profile=national.profile(f,ident[0]);body=national.prose(soup)
        evidence=analyze(body) if body else {"historyEvidence":[],"dateEvidence":[],"observationEvidence":[],"schoolConnections":[]}
        if not evidence["historyEvidence"] and not (profile.get("structure") and (profile.get("year") or profile.get("era"))):
            return {"status":"no_individual_description","url":final,"officialFields":profile}
        return {"status":"licensed_candidate","url":final,"kind":"national","credit":"文化庁 国指定文化財等データベース（個別記載から抽出）","policy":GOV_POLICY,"digest":hashlib.sha256((body+json.dumps(profile,ensure_ascii=False,sort_keys=True)).encode()).hexdigest(),"officialFields":profile,"profileOnly":not bool(evidence["historyEvidence"]),**evidence}
    elif k=="japan_heritage":
        # Both individual property URL and name must match; never use the regional story.
        if urllib.parse.urlsplit(url).path.rstrip("/")!=urllib.parse.urlsplit(final).path.rstrip("/") or not title_match(title,name) or (area and not title_match(page,area)): return {"status":"identity_mismatch","url":url}
        body=extract_section(soup,{"概要"},{"ストーリーの位置づけ","ストーリーを読む","同じストーリーの構成文化財をみる","関連情報"})
    else:
        # Other sites may be copyrighted or generic lists. Discover links and
        # record their existence, not copies of their article bodies.
        heading=" ".join(x.get_text(" ",strip=True) for x in soup.select("h1,h2,h3")[:15])
        if title_match(title+" "+heading,name) and locality_match(area,page,final):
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
# Single-flight URL cache for a single run. Raw pages never enter the repository.
_CACHE=OrderedDict()
_CACHE_LOCK=threading.Lock()
_BLOCKED=set()
_STATS=Counter()
def cached_retrieve(url,accept):
    key=(url,accept); host=urllib.parse.urlsplit(url).hostname
    with _CACHE_LOCK:
        if host in _BLOCKED: raise ValueError("host rate-limited during this run")
        f=_CACHE.get(key);owner=f is None
        if owner:
            f=concurrent.futures.Future();_CACHE[key]=f;_STATS["networkRequests"]+=1
            while len(_CACHE)>48:
                victim=next((k for k,v in _CACHE.items() if v.done() and k!=key),None)
                if victim is None:break
                del _CACHE[victim]
        else:
            _CACHE.move_to_end(key);_STATS["cachedRequests"]+=1
    if owner:
        try:
            data=net.retrieve(url,{"User-Agent":net.UA,"Accept":accept})
            f.set_result(data)
        except Exception as exc:
            if isinstance(exc,urllib.error.HTTPError) and exc.code in (429,503):
                with _CACHE_LOCK:_BLOCKED.add(host)
            f.set_exception(exc)
    return f.result()
def fetch_json(url):
    status,raw,headers,final=cached_retrieve(url,"application/json")
    if status!=200 or urllib.parse.urlsplit(final).hostname!=urllib.parse.urlsplit(url).hostname:raise ValueError("API HTTP or host mismatch")
    return json.loads(raw)

def fetch(row,url):
    try:
        status,raw,headers,final=cached_retrieve(url,"text/html,application/xhtml+xml")
        if status!=200: return {"status":"http_"+str(status),"url":url}
        if "html" not in headers.get("Content-Type","").lower(): return {"status":"non_html_manual","url":url}
        return extract(row,url,raw,headers,final)
    except Exception as e:
        reason=type(e).__name__+": "+str(e)[:180]
        return {"status":"access_restricted" if "robots" in reason.lower() else "unavailable","url":url,"reason":reason}
def discover(row):
    """Search Wikipedia's public API only for possible individually named sources.
    Search matches are not location verification and never count as a history."""
    query='"'+row["name"].replace('"','')+'" '+row.get("area","")
    endpoint="https://ja.wikipedia.org/w/api.php?"+urllib.parse.urlencode({"action":"query","list":"search","srsearch":query,"srlimit":5,"format":"json","utf8":1})
    try:
        data=fetch_json(endpoint)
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
def remaining_urls(row,old):
    observations=old.get("observations",[])
    checked={x["requestedUrl"] for x in observations if x.get("requestedUrl") and x["status"]!="unavailable"}
    # Support older checkpoints, but don't mistake a dataset record for an actual page request.
    checked.update(x["url"] for x in observations if not x.get("requestedUrl") and x.get("kind") not in ("municipal_open","wiki_ccby_sa","wikidata_cc0","discovery") and x.get("status")!="unavailable")
    urls=list(dict.fromkeys(direct_urls(row)+[u for o in observations for u in o.get("discovered",[])]))
    tried=set(old.get("bulkWikiTitles",[]))
    # Recheck older incomplete official extractions once with the building-aware parser.
    recheck={x.get("requestedUrl",x["url"]) for x in observations if x.get("extractVersion",1)<EXTRACT_VERSION and x.get("recheckAttemptedVersion",0)<EXTRACT_VERSION and kind(x.get("requestedUrl",x["url"]))=="national" and x.get("status") in ("identity_mismatch","no_individual_description","metadata_only","licensed_candidate")}
    todo=[u for u in urls if (u not in checked or u in recheck) and not (bulk.wiki_title(u) in tried and any(x.get("kind")=="wiki_ccby_sa" for x in observations))]
    return urls,todo
def primary_host(row,old):
    _,todo=remaining_urls(row,old)
    return urllib.parse.urlsplit(todo[0]).hostname if todo else "ja.wikipedia.org"
def apply_observation(old,row,obs=None,**fields):
    old={**old,"id":row["id"],"name":row["name"],"area":row.get("area",""),"attempts":old.get("attempts",0),**fields}
    previous=list(old.get("observations",[]))
    if obs:
        previous=[x for x in previous if not (x.get("kind")==obs.get("kind") and x.get("url")==obs.get("url"))]+[obs]
    old["observations"]=previous
    if any(x["status"]=="licensed_candidate" for x in previous):old["status"]="licensed_candidate"
    elif any(x["status"]=="reference_found" for x in previous):old["status"]="source_found"
    else:old.setdefault("status","bulk_lookup_only")
    return old

def process(row,old,municipal=None):
    existing=list(old.get("observations",[]))
    if municipal and not any(x.get("kind")=="municipal_open" for x in existing): existing.append(municipal)
    urls,remaining=remaining_urls(row,old)
    attempt=old.get("attempts",0)+1
    observations=existing[:]
    for u in remaining[:2]:
        o=fetch(row,u); o["requestedUrl"]=u; o["extractVersion"]=EXTRACT_VERSION
        prior=[x for x in observations if x.get("requestedUrl",x["url"])==u]
        if o["status"]!="licensed_candidate" and any(x.get("status")=="licensed_candidate" for x in prior):
            observations=[dict(x,recheckAttemptedVersion=EXTRACT_VERSION,recheckStatus=o["status"]) if x in prior else x for x in observations]
            continue
        observations=[x for x in observations if x.get("requestedUrl",x["url"])!=u]+[o]
    # Do not repeatedly call blocked search APIs. The bulk dump supplies article discovery.
    # Only actual fetched or matched evidence is stored.
    best=next((x for x in observations if x["status"]=="licensed_candidate" and x.get("kind")!="wiki_ccby_sa"),None) or next((x for x in observations if x["status"]=="licensed_candidate"),None)
    refs=[x for x in observations if x["status"]=="reference_found"]
    if best: status="licensed_candidate"
    elif refs or any(x.get("discovered") for x in observations): status="source_found"
    elif not urls: status="no_registered_individual_source"
    elif any(x["status"]=="unavailable" for x in observations): status="retry"
    elif any(x["status"]=="access_restricted" for x in observations): status="access_restricted"
    else: status="no_usable_description"
    pending=any(u not in {x.get("requestedUrl",x["url"]) for x in observations if x["status"]!="unavailable"} for u in urls)
    pending=pending or any(u not in {x.get("requestedUrl",x["url"]) for x in observations} for o in observations for u in o.get("discovered",[]))
    # First pass over every ID before repeats. Network failures get backoff;
    # exhausted cases are revisited in later rounds without pretending success.
    wait=dt.timedelta(hours=1) if pending and attempt<4 else dt.timedelta(days=min(30,2**min(attempt,5)))
    due=(dt.datetime.now(dt.timezone.utc)+wait).isoformat(timespec="seconds")
    return {**old,"id":row["id"],"name":row["name"],"area":row.get("area",""),"attempts":attempt,"lastChecked":stamp(),"nextCheck":due,"status":status,"observations":observations}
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
    assert kind("https://www.city.kawagoe.saitama.jp/museum/")=="official"
    assert locality_match("埼玉県","川越城","https://www.city.kawagoe.saitama.jp/museum/")
    assert not locality_match("東京都","川越城","https://www.city.kawagoe.saitama.jp/museum/")
    bulk.selftest()
    archive.selftest()
    national.selftest()
    print("Fixture tests passed")
def main():
    p=argparse.ArgumentParser();p.add_argument("--repo",type=pathlib.Path);p.add_argument("--municipal-data",type=pathlib.Path);p.add_argument("--limit",type=int,default=720);p.add_argument("--wiki-requests",type=int,default=0);p.add_argument("--enable-wikidata-api",action="store_true");p.add_argument("--archive-requests",type=int,default=20);p.add_argument("--offline",action="store_true");p.add_argument("--selftest",action="store_true");a=p.parse_args()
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
    row_map={r["id"]:r for r in rows}
    previous={k:v for d in shards.values() for k,v in d.items() if k in row_map and norm(v.get("name"))==norm(row_map[k]["name"]) and norm(v.get("area"))==norm(row_map[k].get("area"))}
    changed=set()
    def store(row,result):
        key=shard(row["id"]);previous[row["id"]]=result
        shards.setdefault(key,{})[row["id"]]=result;changed.add(key)
    def flush():
        for key in sorted(changed):save(base/(key+".json"),shards[key])
        changed.clear()
    # Exact-ID open-data matches can be processed for the whole catalogue at once.
    for rid,obs in municipal.items():
        row=row_map[rid]
        old=previous.get(rid,{})
        if row["gaps"] and not any(x.get("kind")=="municipal_open" for x in old.get("observations",[])):
            store(row,apply_observation(old,row,obs))
    flush()
    dump=read(root/"wiki-dump-matches.json",{})
    dump_added=0
    for rid,item in dump.get("matches",{}).items():
        row=row_map.get(rid)
        if not row or not row["gaps"] or norm(row["name"])!=norm(item.get("name")) or norm(row.get("area"))!=norm(item.get("area")):continue
        old=previous.get(rid,{})
        obs=item.get("observation")
        if not obs or obs.get("kind")!="wiki_ccby_sa":continue
        if any(x.get("digest")==obs.get("digest") and x.get("kind")=="wiki_ccby_sa" for x in old.get("observations",[])):continue
        store(row,apply_observation(old,row,obs,wikiDumpMatched=True));dump_added+=1
    flush()
    wiki_tried,wiki_matches,bulkstats=({}, {}, {}) if a.offline or not a.wiki_requests else bulk.lookup(rows,previous,fetch_json,analyze,max_requests=max(0,min(a.wiki_requests,50)))
    for rid,titles in wiki_tried.items():
        row=row_map[rid];old=previous.get(rid,{})
        merged=list(dict.fromkeys(old.get("bulkWikiTitles",[])+titles))
        store(row,apply_observation(old,row,wiki_matches.get(rid),bulkWikiTitles=merged))
    wd_checked,wd_matches,wdstats=(set(),{}, {}) if a.offline or not a.enable_wikidata_api else bulk.wikidata_lookup(rows,previous,fetch_json)
    for rid in wd_checked:
        row=row_map[rid];store(row,apply_observation(previous.get(rid,{}),row,wd_matches.get(rid),wikidataChecked=True))
    flush()
    archive_checked,archive_found,archive_stats=(set(),{}, {}) if a.offline or not a.archive_requests else archive.lookup(rows,previous,fetch_json,norm,fact_events,safe_url,kind,locality_match,limit=max(0,min(a.archive_requests,20)))
    for rid in archive_checked|set(archive_found):
        row=row_map[rid]
        old=previous.get(rid,{})
        store(row,apply_observation(old,row,archive_found.get(rid),japanSearchChecked=rid in archive_checked))
    flush()
    now=stamp(); pending=[r for r in rows if r["gaps"] and (r["id"] not in previous or previous[r["id"]].get("nextCheck","")<=now or any(u not in {x.get("requestedUrl",x["url"]) for x in previous[r["id"]].get("observations",[]) if x.get("extractVersion",1)>=EXTRACT_VERSION or x.get("recheckAttemptedVersion",0)>=EXTRACT_VERSION or kind(x.get("requestedUrl",x["url"]))!="national"} for u in remaining_urls(r,previous[r["id"]])[1]))]
    pending.sort(key=lambda r:(previous.get(r["id"],{}).get("attempts",0),not any(kind(u) in ("national","japan_heritage") for u in direct_urls(r)),r["id"]))
    # Keep a separate queue per host: one active job per primary origin,
    # while distinct origins proceed concurrently. Existing robots/crawl delays remain authoritative.
    groups=defaultdict(deque)
    # First classify rows with no registered or newly discovered source without consuming network slots.
    for row in pending:
        old=previous.get(row["id"],{})
        urls,todo=remaining_urls(row,old)
        if not todo:
            if not old or (not urls and old.get("status") in (None,"bulk_lookup_only")):
                store(row,apply_observation(old,row,None,status="no_registered_individual_source" if not urls else "no_new_source",lastChecked=stamp(),nextCheck=(dt.datetime.now(dt.timezone.utc)+dt.timedelta(days=7)).isoformat(timespec="seconds")))
            continue
        groups[primary_host(row,old)].append(row)
    flush()
    deadline=time.monotonic()+22*60
    maximum=0 if a.offline else max(1,min(a.limit,1200)); completed=0; started=0
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        futures={}; busy=set()
        def refill():
            nonlocal started
            while len(futures)<12 and time.monotonic()<deadline and started<maximum:
                candidates=[h for h,q in groups.items() if q and h not in busy]
                if not candidates:break
                host=min(candidates,key=lambda h:(previous.get(groups[h][0]["id"],{}).get("attempts",0),started>0 and h in _BLOCKED,-len(groups[h]),str(h)))
                row=groups[host].popleft();busy.add(host);started+=1
                futures[pool.submit(process,row,previous.get(row["id"],{}),municipal.get(row["id"]))]=(row,host)
        refill()
        while futures:
            done,_=concurrent.futures.wait(futures,return_when=concurrent.futures.FIRST_COMPLETED)
            for f in done:
                row,host=futures.pop(f);busy.discard(host)
                try:result=f.result()
                except Exception as exc:
                    old=previous.get(row["id"],{})
                    result=apply_observation(old,row,None,lastError=type(exc).__name__+": "+str(exc)[:160],nextCheck=(dt.datetime.now(dt.timezone.utc)+dt.timedelta(hours=1)).isoformat(timespec="seconds"))
                store(row,result);completed+=1
            if completed%12==0:flush()
            refill()
    flush()
    records=previous
    counts=Counter(x["status"] for x in records.values())
    # Preview contains licensed evidence only, never marks an entry as reviewed.
    preview={id:{"name":r["name"],"area":r["area"],"candidate":next((o for o in r["observations"] if o["status"]=="licensed_candidate" and o.get("kind")!="wiki_ccby_sa"),next(o for o in r["observations"] if o["status"]=="licensed_candidate"))} for id,r in records.items() if r["status"]=="licensed_candidate"}
    (root/"story-auto-data.js").write_text("'use strict';\n// Machine-extracted official evidence. NOT editorially reviewed.\nwindow.CASTLE_STORY_AUTO_EVIDENCE="+json.dumps(preview,ensure_ascii=False,separators=(",",":")).replace("\u2028","\\u2028").replace("\u2029","\\u2029")+";\n",encoding="utf-8")
    report={"updated":stamp(),"scope":len(rows),"structuralPass":audit["summary"]["passesStructuralGate"],"structuralGaps":audit["summary"]["requiresFurtherWork"],"attempted":len(records),"unattemptedGaps":sum(bool(r["gaps"]) and r["id"] not in records for r in rows),"statusCounts":dict(counts),"batch":completed,"directAttempted":sum(x.get("attempts",0)>0 for x in records.values()),"individualSourceRequestsRecorded":sum(any(o.get("requestedUrl") for o in x.get("observations",[])) for x in records.values()),"japanSearchCheckedTotal":sum(bool(x.get("japanSearchChecked")) for x in records.values()),"japanSearchMatchedTotal":sum(any(o.get("kind")=="japan_search_reference" for o in x.get("observations",[])) for x in records.values()),"bulkWikiCheckedCount":sum(bool(x.get("bulkWikiTitles")) for x in records.values()),"machineEvidenceCount":len(preview),"dumpMatched":dump.get("matched",0),"dumpImportedThisRun":dump_added,"dumpScanComplete":bool(dump.get("complete")),**bulkstats,**wdstats,**archive_stats,**dict(_STATS),"matchedMunicipalNarratives":len(municipal),"publicationEligible":False,"notice":"Machine evidence is not a completed or editorially verified story. Never publish automatically."}
    save(root/"history-research-progress.json",report)
    print(json.dumps(report,ensure_ascii=False))
if __name__=="__main__": main()
