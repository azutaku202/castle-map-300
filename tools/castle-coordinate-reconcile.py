#!/usr/bin/env python3
"""Source-backed, nationwide castle coordinate reconciliation. No guessed pins."""
import argparse, collections, csv, hashlib, io, json, math, re, time, unicodedata, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POI = "https://geonlp.ex.nii.ac.jp/dictionary/geoshape-nrct-poi/geoshape-nrct-poi-geolod.csv"
CODH = "https://geoshape.ex.nii.ac.jp/nrct-poi/"
CODH_CREDIT = "『日本歴史地名大系』施設・地点項目データセット（CODH作成）doi:10.20676/00000456、CC BY 4.0。"
MUNI = "https://github.com/kazuki-netizen/jp-municipal-heritage"
JH = "https://raw.githubusercontent.com/code4fukui/japan-heritage/main/japan-heritage_props_detail.json"
PREFS = "北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県 茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県 三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県".split()

def get(url):
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent":"CastleMap-CoordinateAudit/1.0 (public open-data reconciliation)"})
            with urllib.request.urlopen(req, timeout=60) as f:
                return f.read().decode("utf-8-sig")
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2**attempt)
def norm(s):
    s = unicodedata.normalize("NFKC",str(s or ""))
    s = re.sub(r"\s+","",s).replace("ヶ","ケ").replace("ヵ","ケ")
    return re.sub(r"[跡址趾]$","",s)
def primary(s):
    return norm(re.split(r"[（(]",str(s),maxsplit=1)[0])
def point(a,b):
    try:
        a,b=float(a),float(b)
        return (a,b) if math.isfinite(a) and math.isfinite(b) and 24<=a<=46 and 122<=b<=146 else None
    except (TypeError,ValueError):
        return None
def region_match(city,place):
    city=norm(city)
    place=norm(place)
    return bool(city and city in place)
def municipalities(r):
    place=str(r[3])
    if place.startswith(r[2]):
        place=place[len(r[2]):]
    # Extract a city/town/village, not a county, neighbourhood, or prefectural centre.
    m=re.match(r"^(?:[^市区町村]+郡)?([^市区町村]{1,15}[市区町村])",place)
    out={m.group(1)} if m else set()
    if r[2]=="東京都" and re.match(r"^[^区]{1,8}区",place):
        out.add(re.match(r"^[^区]{1,8}区",place).group(0))
    return out
def extract(text,name):
    pattern=r"const "+re.escape(name)+r"=(\[.*?\]);\n"
    match=re.search(pattern,text,re.S)
    if not match:
        raise ValueError("Missing "+name)
    return json.loads(match.group(1)),match
def dump(v):
    return json.dumps(v,ensure_ascii=False,separators=(",",":"))
def coord_key(pt):
    return (round(pt[0],5),round(pt[1],5))
def candidate(name,area,pt,url,provider,city="",precision="reference_coordinate",note="",links=()):
    return dict(name=name,area=area,lat=pt[0],lon=pt[1],url=url,provider=provider,city=city,precision=precision,note=note,links=list(links))
def poi_candidates(raw, targets=None):
    # GeoNLP's November format contains entry_id, body, lat/lon, source;
    # historical prefecture codes include a separate code for Kyoto city.
    from concurrent.futures import ThreadPoolExecutor
    from html import unescape
    from html.parser import HTMLParser
    class TableReader(HTMLParser):
        def __init__(self):
            super().__init__()
            self.rows=[]; self.row=[]; self.cell=None
        def handle_starttag(self,tag,attrs):
            if tag=="tr": self.row=[]
            if tag in ("th","td"): self.cell=[]
        def handle_data(self,data):
            if self.cell is not None: self.cell.append(data)
        def handle_endtag(self,tag):
            if tag in ("th","td") and self.cell is not None:
                self.row.append(" ".join(self.cell).strip()); self.cell=None
            if tag=="tr" and self.row: self.rows.append(self.row); self.row=[]
    hist_prefs=PREFS[:26]+["京都府"]+PREFS[26:]
    wanted=collections.defaultdict(list)
    for r in targets or []:
        wanted[(r[2],primary(r[1]))].append(r)
    reader=csv.DictReader(io.StringIO(raw))
    required={"body","latitude","longitude"}
    if not required.issubset(reader.fieldnames or []):
        raise ValueError("Unexpected GeoNLP CSV fields: "+str(reader.fieldnames))
    records=list(reader)
    counts=collections.Counter(coord_key(pt) for row in records if (pt:=point(row.get("latitude"),row.get("longitude"))))
    pending=[]
    for row in records:
        name=row.get("body","")
        pt=point(row.get("latitude"),row.get("longitude"))
        if not pt or not name or counts[coord_key(pt)]!=1: continue
        context=" ".join(str(row.get(k,"") or "") for k in ("hypernym","description","address","prefecture"))
        ident=re.search(r"(?<!\d)(\d{12})(?!\d)",str(row.get("entry_id") or "")+" "+str(row.get("source") or ""))
        area=None
        if ident:
            code=ident.group(1)
            n=int(code[:2])
            if 1<=n<=len(hist_prefs): area=hist_prefs[n-1]
        if not area:
            areas=[p for p in PREFS if p in context]
            if len(areas)==1: area=areas[0]
        if not area or not ident: continue
        key=(area,primary(name))
        if targets is not None and key not in wanted: continue
        url=CODH+"resource/"+code[:2]+"/"+code+".html"
        pending.append((name,area,pt,url,context))
    print("CODH unique-coordinate, name+prefecture candidates:",len(pending),flush=True)
    def detail(item):
        name,area,pt,url,context=item
        # If the CSV does not give a municipality, resolve the original
        # record's own address; do not rely on prefecture alone.
        if targets is not None and not any(region_match(city,context) for r in wanted[(area,primary(name))] for city in municipalities(r)):
            try:
                reader=TableReader();reader.feed(get(url))
                fields={norm(row[0]):row[1] for row in reader.rows if len(row)>=2}
                context=fields.get("住所","")
                published=fields.get("緯度経度","")
                coords=re.findall(r"-?\d+\.\d+",published)
                if len(coords)>=2:
                    pp=point(coords[0],coords[1])
                    if pp and coord_key(pp)!=coord_key(pt): return None
                if area not in context: return None
            except Exception as e:
                print("CODH detail unavailable:",url,str(e),flush=True)
                return None
        return candidate(name,area,pt,url,"CODH",city=context,note=CODH_CREDIT+" 史跡の参考点であり遺構・入口の正確な位置を保証しない。",links=[POI,"https://doi.org/10.20676/00000456"])
    if targets is None:
        for item in pending:
            result=detail(item)
            if result: yield result
    else:
        # Restrict lookups to candidate records from the one bulk CSV.
        # Four parallel requests, no nationwide page-by-page crawling.
        with ThreadPoolExecutor(max_workers=4) as pool:
            for result in pool.map(detail,pending):
                if result: yield result
def jh_candidates(raw):
    for row in json.loads(raw):
        name=str(row.get("name",""))
        # Composite heritage properties are never copied to separate castles.
        if not re.search(r"城|陣屋|館|砦|チャシ|台場",name) or re.search(r"と|及び|・",name):
            continue
        spot=str(row.get("spot",""))
        areas=[p for p in PREFS if spot.startswith(p)]
        pt=point(row.get("lat"),row.get("lng"))
        url=str(row.get("url",""))
        if len(areas)==1 and pt and url.startswith("https://japan-heritage.bunka.go.jp/"):
            yield candidate(name,areas[0],pt,url,"Japan Heritage",city=spot,note="日本遺産公開データの代表位置（CC BY）。",links=["https://github.com/code4fukui/japan-heritage/blob/main/japan-heritage_props_detail.json"])
def municipal_candidates(rows,sources,errors):
    groups=collections.defaultdict(list)
    for r in rows:
        if r[4] is None and r[0].startswith("dir-JMH-"):
            url=sources[r[7]]
            m=re.search(r"/data/([a-z_-]+\.geojson)$",url)
            if m: groups[m.group(1)].append(r)
    if not groups:
        return
    try:
        ref=json.loads(get("https://api.github.com/repos/kazuki-netizen/jp-municipal-heritage/commits/main"))["sha"]
        if not re.fullmatch(r"[0-9a-f]{40}",ref): raise ValueError("invalid revision")
    except Exception as e:
        errors.append("Municipal revision: "+str(e))
        return
    for file,targets in sorted(groups.items()):
        try:
            url="https://raw.githubusercontent.com/kazuki-netizen/jp-municipal-heritage/"+ref+"/data/"+file
            features=json.loads(get(url))["features"]
            byid={f.get("properties",{}).get("jmh_id"):f for f in features}
            counts=collections.Counter()
            for f in features:
                geom=f.get("geometry") or {}
                coords=geom.get("coordinates") or []
                if geom.get("type")=="Point" and len(coords)==2:
                    pt=point(coords[1],coords[0])
                    if pt: counts[coord_key(pt)]+=1
            for r in targets:
                f=byid.get(r[0][4:])
                if not f: continue
                p=f.get("properties",{})
                geom=f.get("geometry") or {}
                coords=geom.get("coordinates") or []
                if geom.get("type")!="Point" or len(coords)!=2: continue
                pt=point(coords[1],coords[0])
                loc=str(p.get("location") or "")
                city=str(p.get("municipality") or "")
                # Refuse coarse municipal/locality points and shared geocodes.
                if not pt or counts[coord_key(pt)]!=1 or p.get("geo_precision")!="address": continue
                if not re.search(r"丁目|番地|番|大字|字|[0-9０-９]+[-ー－][0-9０-９]+",loc): continue
                if len(norm(loc).replace(norm(city),"").replace(norm(r[2]),""))<3: continue
                if p.get("pref")!=r[2] or primary(p.get("name"))!=primary(r[1]) or not region_match(city,r[3]): continue
                yield r[0], candidate(p["name"],r[2],pt,MUNI+"/blob/"+ref+"/data/"+file,"Municipal ID",city=city,precision="address_reference",note="自治体文化財台帳の住所・字名に基づく参考位置（CC BY 4.0）。遺構中心・入口とは限らない。",links=[p["source_url"]] if str(p.get("source_url","")).startswith("https://") else [])
        except Exception as e:
            errors.append(file+": "+str(e))
def choose(r,candidates):
    # Never use a matching name alone, and do not collapse other castles into it.
    if not candidates: return None,"no_verified_candidate"
    unique={}
    for c in candidates:
        unique[(c["provider"],c["url"],coord_key((c["lat"],c["lon"])))]=c
    candidates=list(unique.values())
    if len(candidates)==1: return candidates[0],"matched"
    # Independent sources must agree to within approx. 150 m. Otherwise review.
    for a in candidates:
        for b in candidates:
            dy=(a["lat"]-b["lat"])*111000
            dx=(a["lon"]-b["lon"])*111000*math.cos(math.radians(a["lat"]))
            if math.hypot(dx,dy)>150: return None,"conflicting_candidates"
    return sorted(candidates,key=lambda c:{"Japan Heritage":0,"CODH":1,"Municipal ID":2}.get(c["provider"],9))[0],"matched"
def rewrite_release(changed):
    manifest_path=ROOT/"version.json"
    manifest=json.loads(manifest_path.read_text())
    a,b,c=map(int,manifest["version"].split("."))
    version=f"{a}.{b}.{c+1}"
    manifest["version"]=version
    for file,pattern,repl in [
        ("app.js",r"(?m)^const VERSION='[^']+';$","const VERSION='"+version+"';"),
        ("index.html",r'<meta name="castle-version" content="[^"]+">','<meta name="castle-version" content="'+version+'">'),
        ("sw.js",r"(?m)^const VERSION='[^']+';$","const VERSION='"+version+"';")]:
        p=ROOT/file
        txt=p.read_text()
        txt,n=re.subn(pattern,repl,txt)
        if n!=1: raise ValueError("Version marker mismatch: "+file)
        p.write_text(txt)
    for file in manifest["assets"]:
        content=(ROOT/file).read_bytes()
        manifest["assets"][file]={"bytes":len(content),"sha256":hashlib.sha256(content).hexdigest()}
    manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
    sw=ROOT/"sw.js"
    content,n=re.subn(r"(?m)^const MANIFEST_SHA='[a-f0-9]{64}';$","const MANIFEST_SHA='"+hashlib.sha256(manifest_path.read_bytes()).hexdigest()+"';",sw.read_text())
    if n!=1: raise ValueError("Manifest marker mismatch")
    sw.write_text(content)
def selftest():
    assert norm("金ヶ崎城跡")==norm("金ケ崎城")
    assert point(0,0) is None and point(35,139)==(35.,139.)
    row=["id","小沢城跡（武蔵）","神奈川県","神奈川県川崎市多摩区",None,None]
    assert "川崎市" in municipalities(row)
    assert primary(row[1])=="小沢城"
    data="entry_id,body,hypernym,latitude,longitude\n140000022500,小沢城跡,神奈川県/川崎市,35.63,139.52\n"
    results=list(poi_candidates(data))
    assert len(results)==1 and results[0]["area"]=="神奈川県"
    assert choose(row,results)[0] is not None
    a=results[0]
    b=dict(a,lon=140.,url="https://example.org/")
    assert choose(row,[a,b])[0] is None
    assert choose(row,[])[0] is None
    print("PASS: name, region, coordinate, schema, conflict and empty-match checks")
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--selftest",action="store_true")
    parser.add_argument("--apply",action="store_true")
    parser.add_argument("--extended",action="store_true")
    args=parser.parse_args()
    if args.selftest:
        selftest()
        if args.extended:
            import castle_coordinate_extended
            castle_coordinate_extended.selftest()
        return
    path=ROOT/"castle-directory-data.js"
    text=path.read_text()
    sources,sm=extract(text,"sources")
    rows,rm=extract(text,"c")
    errors=[]
    pool=collections.defaultdict(list)
    rows_to_match=[r for r in rows if r[4] is None or r[5] is None]
    for provider,loader,url in ([] if args.extended else [("CODH",poi_candidates,POI),("Japan Heritage",jh_candidates,JH)]):
        try:
            for c in (loader(get(url),rows_to_match) if provider=="CODH" else loader(get(url))):
                pool[(c["area"],primary(c["name"]))].append(c)
        except Exception as e: errors.append(provider+": "+str(e))
    direct=collections.defaultdict(list)
    if args.extended:
        import castle_coordinate_extended as extended
        for rid,c in extended.collect(rows_to_match,sources,norm,municipalities,region_match,point,candidate,errors):
            direct[rid].append(c)
    else:
        for rid,c in municipal_candidates(rows,sources,errors):
            direct[rid].append(c)
    missing=[r for r in rows if r[4] is None or r[5] is None]
    names=collections.Counter((r[2],primary(r[1])) for r in rows)
    occupied=collections.defaultdict(list)
    for r in rows:
        pt=point(r[4],r[5])
        if pt: occupied[coord_key(pt)].append(r[0])
    audit=[]
    changes=[]
    def source(u):
        if u not in sources: sources.append(u)
        return sources.index(u)
    for r in missing:
        cities=municipalities(r)
        cs=direct.get(r[0],[])[:]
        matches=pool.get((r[2],primary(r[1])),[])
        # All name-based matches must also identify the same municipality and be unique in the catalogue.
        if names[(r[2],primary(r[1]))]==1 and cities:
            cs += [c for c in matches if any(region_match(city,c["city"]) for city in cities)]
        matched,reason=choose(r,cs)
        if matched and occupied[coord_key((matched["lat"],matched["lon"]))]:
            matched,reason=None,"coordinate_already_assigned"
        if matched:
            r[4:6]=[matched["lat"],matched["lon"]]
            r[10]=matched["precision"]
            r[15]=source(matched["url"])
            r[14]=list(dict.fromkeys(r[14]+[source(u) for u in matched["links"] if u.startswith("https://")]))
            r[8]+=" "+matched["note"]
            occupied[coord_key((r[4],r[5]))].append(r[0])
            changes.append(dict(id=r[0],name=r[1],area=r[2],source=matched["url"],lat=r[4],lon=r[5],precision=r[10]))
        audit.append(dict(id=r[0],name=r[1],area=r[2],place=r[3],result=reason,matched=matched,candidates=cs or matches))
    report={"attempted":len(missing),"matched":len(changes),"unresolved":len(missing)-len(changes),"errors":errors,"changes":changes,"records":audit,"policy":"Exact region/name, municipality or municipal ID, no coarse points, no forced conflicts, preserve previously located rows."}
    (ROOT/"castle-coordinate-audit.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    if args.apply and changes:
        # Keep all original IDs, titles, and existing locations.
        assert len(set(r[0] for r in rows))==len(rows)
        next_text=text[:sm.start()]+"const sources="+dump(sources)+";\n"+text[sm.end():rm.start()]+"const c="+dump(rows)+";\n"+text[rm.end():]
        match=re.search(r"window\.CASTLE_DIRECTORY_STATS=(\{[^\n]*\});",next_text)
        stats=json.loads(match.group(1))
        stats["castleLocated"]=sum(point(r[4],r[5]) is not None for r in rows)
        stats["castleUnlocated"]=len(rows)-stats["castleLocated"]
        assert stats["castleAdded"]==len(rows)
        next_text=next_text[:match.start()]+"window.CASTLE_DIRECTORY_STATS="+dump(stats)+";"+next_text[match.end():]
        path.write_text(next_text)
        (ROOT/"CASTLE-DIRECTORY-REPORT.json").write_text(json.dumps(stats,ensure_ascii=False,indent=2)+"\n")
        rewrite_release(changes)
    print(json.dumps({k:v for k,v in report.items() if k not in ("records","changes")},ensure_ascii=False))
    if errors: print("Source failures are recorded; no fabricated coordinates.")
if __name__=="__main__":
    main()
