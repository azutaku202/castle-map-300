"""Second pass for unresolved Japanese historic castle sites.

Only verifiable site coordinates, never administrative centroids.
Original reference links and the exact matching method are retained.
"""
import collections, json, re, time, urllib.parse, urllib.request, urllib.robotparser
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

MANUAL = json.loads(r'''[["dir-JMH-014818-0007",43.85571499159404,141.5272590287932,"https://www.town.mashike.hokkaido.jp/audiomaps/","北海道増毛郡増毛町弁天町3丁目","増毛町公式音声案内・第一台場跡のルート座標。"],["dir-JMH-014818-0008",43.85516566787667,141.52268270431043,"https://www.town.mashike.hokkaido.jp/audiomaps/","北海道増毛郡増毛町永寿町4丁目","増毛町公式音声案内・元陣屋跡のルート座標。"],["dir-JMH-014818-0006",43.857858899605304,141.52463175109384,"https://www.town.mashike.hokkaido.jp/audiomaps/","北海道増毛郡増毛町稲葉町1丁目","増毛町公式音声案内・勤番越年陣屋跡のルート座標。"],["dir-JMH-014818-0023",43.85440480678068,141.50973306381036,"https://www.town.mashike.hokkaido.jp/audiomaps/","北海道増毛郡増毛町別苅1-1","増毛町公式音声案内・第二台場のルート座標。"],["dir-JMH-023230-0001",40.63483,139.930587,"https://arealog.net/5064/","青森県深浦町深浦字元城","元城（深浦館）の参考座標。自治体台帳の地名・城名と一致。"],["dir-supplement-nakato",34.11715,133.0031,"https://japancastlemap.com/en/castle/206400/","愛媛県今治市吉海町中途島","全国文化財総覧を出典とする中途島城の個別参考位置。武志城との共通ピンではない。"]]''')
WD = "https://query.wikidata.org/sparql"
CREDIT = "Wikidata の公開データ（CC0）。"

def names_for(name):
    # Alternate names in parentheses are used only if they are independently
    # complete castle/site names; era and regional disambiguators are ignored.
    primary = re.split(r"[（(]",name,maxsplit=1)[0]
    parts = [primary]
    for group in re.findall(r"[（(]([^）)]+)[）)]",name):
        for part in re.split(r"[・、／/]",group):
            if re.search(r"(?:城|城跡|城址|館|館跡|陣屋|陣屋跡|砦|砦跡|チャシ|台場|台場跡)$",part):
                parts.append(part)
    out=set()
    for part in parts:
        part=part.strip()
        root=re.sub(r"(?:跡|址|趾)$","",part)
        if len(root)<2: continue
        out.update((part,root,root+"跡",root+"址",root+"趾"))
        if "ヶ" in root or "ケ" in root:
            other=root.replace("ヶ","ケ") if "ヶ" in root else root.replace("ケ","ヶ")
            out.update((other,other+"跡",other+"址"))
    return {v for v in out if v and len(v)<=70}

def wikidata_matches(targets, norm, municipalities, region_match, point, candidate, errors):
    wanted=collections.defaultdict(list)
    for row in targets:
        for name in names_for(row[1]):
            wanted[name].append(row)
    values=sorted(wanted)
    print("Wikidata: exact Japanese labels and aliases:",len(values),flush=True)
    # Bounded batches; no whole-database crawl. All coordinate candidates
    # must have the matching current municipality and prefecture in P131.
    for offset in range(0,len(values),120):
        batch=values[offset:offset+120]
        literals=" ".join(json.dumps(n,ensure_ascii=False)+"@ja" for n in batch)
        query="""SELECT DISTINCT ?item ?word ?coord ?adminLabel WHERE {
 VALUES ?word { """+literals+""" }
 { ?item rdfs:label ?word } UNION { ?item skos:altLabel ?word }
 ?item wdt:P625 ?coord; wdt:P131 ?local .
 ?local wdt:P131* ?admin .
 ?admin rdfs:label ?adminLabel .
 FILTER(LANG(?adminLabel) = "ja")
}"""
        try:
            req=urllib.request.Request(WD+"?"+urllib.parse.urlencode({"query":query,"format":"json"}),headers={"Accept":"application/sparql-results+json","User-Agent":"CastleMapCoordinateReconcile/1.1 (public historic site matching; https://github.com/NotBluetooth/castle-map-300)"})
            with urllib.request.urlopen(req,timeout=45) as response:
                result=json.load(response)["results"]["bindings"]
            grouped=collections.defaultdict(set)
            for b in result:
                grouped[(b["item"]["value"],b["word"]["value"],b["coord"]["value"])].add(b["adminLabel"]["value"])
            for (url,name,coords),areas in grouped.items():
                m=re.fullmatch(r"Point\(([-0-9.]+) ([-0-9.]+)\)",coords)
                if not m: continue
                pt=point(m.group(2),m.group(1))
                if not pt: continue
                context=" ".join(sorted(areas))
                for r in wanted[name]:
                    if r[2] not in areas or not any(city in areas for city in municipalities(r)):
                        continue
                    qid=url.rsplit("/",1)[-1]
                    if not re.fullmatch(r"Q\d+",qid): continue
                    yield r[0],candidate(name,r[2],pt,"https://www.wikidata.org/wiki/"+qid,"Wikidata",city=context,note=CREDIT+" 史跡の参考点。",links=["https://www.wikidata.org/wiki/Wikidata:Licensing"])
        except Exception as e:
            errors.append("Wikidata batch "+str(offset)+": "+str(e))
            # Avoid hitting an unavailable or rate-limited service repeatedly.
            if getattr(e,"code",None) in (429,503): break
        time.sleep(0.4)

class MapLinkReader(HTMLParser):
    """Collect exact headings with explicitly linked destination coordinates."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.active=None; self.head=[]; self.section=None; self.sections=[]
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if re.fullmatch(r"h[1-6]",tag):
            self.active=tag; self.head=[]
        elif tag=="a" and self.section is not None:
            self.section["hrefs"].append(attrs.get("href",""))
    def handle_data(self,data):
        if self.active: self.head.append(data)
        elif self.section is not None: self.section["text"].append(data)
    def handle_endtag(self,tag):
        if self.active and tag==self.active:
            self.section={"heading":"".join(self.head).strip(),"text":[],"hrefs":[]}
            self.sections.append(self.section)
            self.active=None
def destination(url,point):
    try:
        u=urllib.parse.urlparse(url)
        if u.hostname not in ("maps.google.com","maps.google.co.jp","www.google.com","www.google.co.jp","maps.apple.com"):
            return None
        q=urllib.parse.parse_qs(u.query)
        for key in ("daddr","destination","ll","q"):
            value=(q.get(key) or [""])[0]
            m=re.fullmatch(r"\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{2,3}\.\d+)\s*",value)
            if m: return point(m.group(1),m.group(2))
    except ValueError:
        return None
    return None

def official_matches(targets,sources,norm,municipalities,region_match,point,candidate,errors):
    groups=collections.defaultdict(list)
    for r in targets:
        url=sources[r[6]]
        u=urllib.parse.urlparse(url)
        # Use existing official HTML sources, not PDFs or random third-party sites.
        if u.scheme!="https" or not u.hostname or not (u.hostname.endswith(".lg.jp") or u.hostname.endswith(".go.jp")): continue
        if re.search(r"\.(pdf|zip|xlsx?|docx?|csv)(?:$|\?)",url,re.I): continue
        groups[url].append(r)
    print("Municipal sources: grouped official HTML pages:",len(groups),flush=True)
    # A single worker per host, limited overall parallelism and short timeouts.
    hosts=collections.defaultdict(list)
    for url,rs in groups.items(): hosts[urllib.parse.urlparse(url).netloc].append((url,rs))
    def host_job(job):
        host,pages=job
        local=[]; failures=[]
        robot=urllib.robotparser.RobotFileParser("https://"+host+"/robots.txt")
        agent="CastleMapCoordinateReconcile"
        try:
            req=urllib.request.Request(robot.url,headers={"User-Agent":agent})
            with urllib.request.urlopen(req,timeout=8) as f:
                robot.parse(f.read(500000).decode("utf-8",errors="replace").splitlines())
        except Exception as e:
            if getattr(e,"code",None)==404: robot.parse(["User-agent: *","Disallow:"])
            else: return [],["robots unavailable: "+host]
        for url,rs in pages:
            if not robot.can_fetch(agent,url): continue
            try:
                req=urllib.request.Request(url,headers={"User-Agent":agent+" (public cultural property map reference checking)"})
                with urllib.request.urlopen(req,timeout=12) as f:
                    if "html" not in f.headers.get("Content-Type","").lower(): continue
                    raw=f.read(3000000).decode(f.headers.get_content_charset() or "utf-8",errors="replace")
                reader=MapLinkReader();reader.feed(raw)
                for r in rs:
                    aliases={norm(x) for x in names_for(r[1])}
                    coords=set()
                    for section in reader.sections:
                        if norm(section["heading"]) not in aliases: continue
                        context=" ".join(section["text"])
                        if not any(region_match(city,context) for city in municipalities(r)): continue
                        coords.update(p for href in section["hrefs"] if (p:=destination(href,point)))
                    if len(coords)==1:
                        pt=next(iter(coords))
                        local.append((r[0],candidate(r[1],r[2],pt,url,"Official municipal map",city=r[3],note="自治体の個別史跡案内に掲載された地図リンクの目的地座標。",links=[])))
            except Exception as e:
                failures.append("Official source "+url+": "+str(e))
            time.sleep(0.25)
        return local,failures
    with ThreadPoolExecutor(max_workers=8) as executor:
        for local,failures in executor.map(host_job,hosts.items()):
            errors.extend(failures)
            yield from local

def collect(targets,sources,norm,municipalities,region_match,point,candidate,errors):
    by_id={r[0]:r for r in targets}
    for rid,lat,lon,url,address,note in MANUAL:
        if rid in by_id:
            r=by_id[rid]; pt=point(lat,lon)
            if pt: yield rid,candidate(r[1],r[2],pt,url,"Checked source",city=address,note=note,links=[sources[r[6]]])
    yield from wikidata_matches(targets,norm,municipalities,region_match,point,candidate,errors)
    yield from official_matches(targets,sources,norm,municipalities,region_match,point,candidate,errors)

def selftest():
    assert "大向館" in names_for("大向館跡（鎧神館・衣甲館）")
    assert "鎧神館" in names_for("大向館跡（鎧神館・衣甲館）")
    assert "武蔵" not in names_for("小沢城（武蔵）")
    assert destination("https://maps.google.com/maps?daddr=43.8551%2C+141.5226",lambda a,b:(float(a),float(b)))==(43.8551,141.5226)
    assert destination("https://maps.google.com/maps?daddr=増毛町",lambda a,b:(a,b)) is None
    p=MapLinkReader();p.feed('<h3>第一台場跡</h3><p>増毛町</p><a href="https://maps.google.com/maps?daddr=43.85,141.52">Map</a><h3>第二台場跡</h3><a href="https://maps.google.com/maps?daddr=43.84,141.51">Map</a>')
    assert len(p.sections)==2 and len(p.sections[0]["hrefs"])==1
    print("PASS: explicit alias and municipality map-destination tests")
