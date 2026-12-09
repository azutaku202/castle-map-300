"""National heritage database: exact identity, official building fields and prose.

The listed construction/production date is distinct from the designation date.
Descriptions shared by an architectural complex are not silently assigned to
a single building. Missing fields remain missing.
"""
import re
import unicodedata

LABELS={"名称","棟名","ふりがな","棟名ふりがな","員数","種別","種別１","種別２","時代","年代","西暦","構造及び形式等","創建及び沿革","その他参考となるべき事項","所在都道府県","所在地","所在地（市区町村）","指定年月日","重文指定年月日","国宝指定年月日","登録年月日","選定年月日","所有者名","指定番号","国宝・重文区分","面積","解説文","詳細解説"}
def clean(s):return re.sub(r"\s+"," ",unicodedata.normalize("NFKC",str(s or ""))).strip()
LABEL_MAP={clean(s):s for s in LABELS}
def field_label(s):return LABEL_MAP.get(clean(s).rstrip(":").strip())
def fields(soup):
    out={}
    def put(label,val):
        val=clean(val)
        if label and val and len(val)<=1600 and not field_label(val) and not re.fullmatch(r"[:\-―—－ー・\s]+",val):
            out.setdefault(label,val)
    for tr in soup.find_all("tr"):
        cells=tr.find_all(["th","td"],recursive=False)
        if len(cells)<2:continue
        for i,c in enumerate(cells[:-1]):
            key=field_label(c.get_text(" ",strip=True))
            if key and key not in ("解説文","詳細解説"):
                vals=[clean(x.get_text(" ",strip=True)) for x in cells[i+1:]]
                val=next((v for v in vals if v and v!=":"),"")
                put(key,val)
    # Fallback for pages with label:value in one element or in separate spans.
    lines=[clean(x) for x in soup.stripped_strings]
    for i,line in enumerate(lines[:400]):
        if field_label(line) in ("解説文","詳細解説"):break
        a,sep,b=line.partition(":");label=field_label(a)
        if not label:continue
        if sep and b.strip():put(label,b)
        elif i+1<len(lines):
            val=lines[i+1]
            if val==":" and i+2<len(lines):val=lines[i+2]
            if not field_label(val):put(label,val)
    return out
def matches(row,f,norm):
    name=row["name"];n=f.get("名称","");building=f.get("棟名","")
    if not n:return False
    choices=[n+" "+building] if building else [n]
    if not building and n.endswith(("城跡","城址","城趾")):choices.append(n[:-1])
    if not building and name.endswith(("城跡","城址","城趾")):choices.append(n+"跡")
    if not any(norm(name)==norm(x) for x in choices):return False
    area=row.get("area","")
    loc=f.get("所在都道府県","")+" "+f.get("所在地","")+" "+f.get("所在地（市区町村）","")
    return bool(area and norm(area) in norm(loc))
def profile(f,category):
    # Only the building categories are known to use these fields as architectural dating.
    if category not in (101,102):return {}
    era=f.get("時代","");year=f.get("西暦","");date=f.get("年代","");structure=f.get("構造及び形式等","")
    # Retain ranges, era names, approximation and original uncertainty exactly as recorded.
    era=era if len(era)<=45 and re.search(r"縄文|弥生|古墳|飛鳥|奈良|平安|鎌倉|南北朝|室町|桃山|江戸|明治|大正|昭和|平成|令和",era) else ""
    year=year if len(year)<=90 and re.search(r"\d{3,4}",year) and not re.search(r"指定|登録",year) else ""
    date=date if len(date)<=90 and not re.search(r"指定|登録",date) else ""
    structure=structure if len(structure)<=1000 and re.search(r"木造|鉄骨|石造|煉瓦|レンガ|土蔵|鉄筋|瓦葺|銅板|板葺|入母屋|切妻|寄棟|石垣|層|階|間|建築面積|桁行|梁間",structure) else ""
    result={k:v for k,v in {"era":era,"year":year,"date":date,"structure":structure,"building":f.get("棟名","")}.items() if v}
    return result
def prose(soup):
    lines=[clean(x) for x in soup.stripped_strings]; candidates=[]
    for i,line in enumerate(lines):
        if field_label(line) not in ("詳細解説","解説文"):continue
        parts=[]
        for raw in lines[i+1:i+100]:
            if field_label(raw) or re.match(r"^(?:関連情報|写真一覧|地図表示|サイトマップ|御意見|附指定|添付ファイル|利用規約|プライバシー|Copyright|©)",raw,re.I):break
            if raw in ("Loading","Zoom Mode","Zeom Level") or len(raw)<7:continue
            parts.append(raw)
            if sum(map(len,parts))>=12000:break
        if parts:candidates.append("\n".join(parts))
    # Main description normally precedes the duplicated popup. Prefer the main
    # description if the two variants are essentially the same.
    if not candidates:return ""
    return max(candidates,key=len)[:12000]
def selftest():
    from bs4 import BeautifulSoup
    sample='<table><tr><th>名称 ：</th><td>試験館</td></tr><tr><th>棟名：</th><td>本館</td></tr><tr><td>所在都道府県</td><td>東京都</td></tr><tr><td>時代</td><td>明治</td></tr><tr><td>西暦</td><td>1902</td></tr><tr><td>構造及び形式等</td><td>木造二階建、瓦葺</td></tr><tr><td>指定年月日</td><td>2020年</td></tr></table><h2>解説文：</h2><p>明治時代の教育施設として建設された建物である。</p><h2>関連情報</h2><p>別の文化財の説明</p>'
    soup=BeautifulSoup(sample,"html.parser");f=fields(soup);n=lambda x:re.sub(r"\W","",clean(x))
    assert matches({"name":"試験館 本館","area":"東京都"},f,n)
    assert not matches({"name":"試験館 別館","area":"東京都"},f,n)
    assert not matches({"name":"試験館 本館","area":"北海道"},f,n)
    p=profile(f,102);assert p["year"]=="1902" and p["structure"]=="木造二階建、瓦葺" and "2020" not in str(p)
    assert profile(f,401)=={}
    assert prose(soup)=="明治時代の教育施設として建設された建物である。"
    print("National building identity and official field fixtures passed")
if __name__=="__main__":selftest()
