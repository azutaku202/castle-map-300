#!/usr/bin/env python3
"""Build offline, traceable draft stories from harvested evidence.
No invented names, dates, access claims, or generic placeholder stories.
Approved narratives remain separate from machine-generated reading guides.
"""
import argparse, hashlib, json, pathlib, re, unicodedata
from collections import Counter
EVENT=re.compile(r"築城|創建|建立|建設|建築|改修|廃城|移転|開設|開館|創立|出土|発掘|居城|治め|支配|藩主|焼失|再建|戦い|利用|使用|営ま|造ら|つくら|建て|設け|築か|住居|墓|埋葬|造営")
WHEN=re.compile(r"(?:[一-龯]{2}[元一二三四五六七八九十0-9０-９]+年\s*[（(][12１２][0-9０-９]{3}[）)])|[0-9０-９]{3,4}[）)]?年|[0-9０-９]{1,2}世紀|(?:縄文|弥生|古墳|飛鳥|奈良|平安|鎌倉|南北朝|室町|戦国|安土桃山|江戸|明治|大正|昭和)時代|幕末|(?:明治|大正|昭和|平成|慶長|天正|永禄|嘉永|安政|文久|慶応|寛永|享保|天保)[元一二三四五六七八九十0-9０-９]+年")
# A glossary, not a substitute for the site's own history.
GLOSSARY={"曲輪":"くるわ：城内の堀や土塁などで区切られた区画。","堀切":"ほりきり：尾根を掘り切って通行を妨げる防御施設。","土塁":"どるい：土を盛って造った防御施設。","虎口":"こぐち：城の出入口。","藩校":"はんこう：藩が設けた教育機関。","基壇":"きだん：建物を載せるために築かれた土台。","礎石":"そせき：建物の柱などを支える石。","チャシ":"アイヌ文化にみられる区画施設。用途は場所ごとに異なる。","墳丘":"ふんきゅう：古墳などの盛り土の部分。","出土":"発掘などで地下から遺物が見つかること。","居館":"武士や領主などの住まいとなった館。","転封":"大名の領地を別の場所に移すこと。","土橋":"堀を渡れるように土で造られた通路。"}
def clean(s):
    return re.sub(r"\s+"," ",unicodedata.normalize("NFKC",str(s))).strip()
def unique(values):
    return list(dict.fromkeys(values))
def atom(s):
    return clean(s)
VIEW=re.compile(r"石垣|土塁|堀切|空堀|水堀|曲輪|門跡|基壇|礎石|主屋|天守|櫓|梁|屋根|瓦|柱|外壁|出土|壁画|石室|墳丘|前方後円|井戸|街路|町並み|水路|庭園|遺構")
DESIGNATION=re.compile(r"指定年月日|指定された|指定を受け|登録された|登録を受け|文化財に指定|史跡に指定")
def existing_observation(row,existing):
    if not existing or clean(existing.get("name",""))!=clean(row["name"]) or clean(existing.get("area",""))!=clean(row.get("area","")):return None
    body=existing.get("text","")
    if not isinstance(body,str) or not existing.get("source","").startswith("https://"):return None
    paragraphs=[x.strip() for x in re.findall(r"[^。！？\n]+[。！？]?",body) if len(x.strip())>=18]
    history=[x for x in paragraphs if EVENT.search(x) and not DESIGNATION.search(x)]
    dates=[x for x in paragraphs if WHEN.search(x) and not DESIGNATION.search(x)]
    if not history:return None
    school=[{"topic":t.strip(),"evidence":body[:200]} for t in re.split(r"／| / ",existing.get("school","")) if t.strip()]
    views=[x for x in paragraphs if VIEW.search(x) and not DESIGNATION.search(x)]
    if existing.get("look"):views=[existing["look"]]+views
    return {"status":"licensed_candidate","kind":"existing_app","url":existing["source"],"credit":"アプリ収録済みの出典付き個別解説（既存文章の再利用）","digest":hashlib.sha256(body.encode()).hexdigest(),"historyEvidence":paragraphs[:8],"dateEvidence":dates[:6],"observationEvidence":views[:4],"schoolConnections":school,"additionalSources":[{"credit":l,"url":u} for l,u in existing.get("sources",[]) if u.startswith("https://")]}

def draft(row,record,existing=None):
    observations=list(record.get("observations",[]))
    reused=existing_observation(row,existing)
    if reused:observations.append(reused)
    # Licensed source text only. Keep original phrasing and uncertainty, do
    # not claim source-described structures can currently be seen.
    bests=[o for o in observations if o.get("status")=="licensed_candidate" and o.get("kind") in ("national","municipal_open","wiki_ccby_sa","existing_app") and o.get("digest") and (o.get("policy") or o.get("kind")=="existing_app")]
    bests.sort(key=lambda o:(len(o.get("historyEvidence",[])),len(o.get("dateEvidence",[])),len(o.get("observationEvidence",[]))),reverse=True)
    candidates=[]
    for o in bests:
        text=unique([atom(x) for x in o.get("historyEvidence",[]) if isinstance(x,str) and len(clean(x))>=18])
        text=[x for x in text if not re.search(r"サイトマップ|お問い合わせ|関連情報 指定",x)]
        # Preserve stored source sentence order; older harvests may have ranked excerpts. Formatting is a reversible edit.
        historical=[x for x in text if EVENT.search(x)]
        dates=unique([atom(x) for x in o.get("dateEvidence",[])+o.get("historyEvidence",[]) if isinstance(x,str) and WHEN.search(x)])
        views=unique([atom(x) for x in o.get("observationEvidence",[]) if isinstance(x,str) and len(clean(x))>=15])
        school=unique([str(x["topic"]) for x in o.get("schoolConnections",[]) if isinstance(x,dict) and x.get("topic") and x.get("evidence")])
        # Building-only fields are useful individual evidence, but not a full narrative.
        # Never confuse the designation/registration date with the architectural date.
        fields=o.get("officialFields",{}) if o.get("kind")=="national" else {}
        field_date=" / ".join(str(fields[k]) for k in ("era","date","year") if fields.get(k))
        field_structure=str(fields.get("structure",""))
        if field_date:
            statement=row["name"]+"の建築年代について、文化庁の台帳は「"+field_date+"」と記録しています。"
            text=unique([statement]+text)
            dates=unique(["建築年代（台帳記載）："+field_date]+dates)
        if field_structure:
            observation="建物の構造・形式（台帳記載）："+field_structure
            views=unique([observation]+views)
            if not historical:text=unique(text+[row["name"]+"の構造・形式は「"+field_structure+"」と記録されています。"])
        # A prose source with no date is still a useful partial draft, rather than disappearing.
        if not historical and not (field_date and field_structure):continue
        if not text:continue
        if not school:
            whole=" ".join(text+dates)
            for pattern,topic in [(r"琉球|三山統一|尚真王","琉球王国の成立と交流"),(r"安土桃山|豊臣秀吉|豊臣秀長|織田信長","織田・豊臣政権と全国統一"),(r"江戸時代|幕藩|藩主","江戸時代の社会"),(r"戦国|戦国大名","戦国時代の地域社会"),(r"明治|大正","近代日本の社会"),(r"中世","中世の社会")]:
                if re.search(pattern,whole): school.append(topic)
            school=unique(school)[:3]
        gaps=[]
        if not historical or o.get("profileOnly") or len(text)<2 or len("".join(text))<85: gaps.append("narrative_detail")
        if not dates:gaps.append("historical_time")
        if not views: gaps.append("site_observation")
        if not school: gaps.append("school_connection")
        body="\n".join(text)
        ref_only=o.get("kind")=="wiki_ccby_sa"
        if ref_only:gaps.append("independent_official_source")
        if o.get("kind")=="national" and o.get("extractVersion",1)<2:gaps.append("source_identity_recheck")
        d={"name":row["name"],"area":row.get("area",""),"status":"reference_draft" if ref_only else ("draft_ready" if not gaps else "partial_draft"),"method":o.get("kind","licensed_extractive"),"gaps":gaps,"paragraphs":text,"school":school,"chronology":dates,"observations":views,"glossary":[[k,v] for k,v in GLOSSARY.items() if k in body][:6],"sources":[{"url":o["url"],"credit":o["credit"],"policy":o.get("policy"),"dataset":o.get("dataset"),"evidenceDigest":o["digest"],"articleUrl":o.get("articleUrl")}]+o.get("additionalSources",[]),"note":("Wikipediaの該当版からの参考抜粋（CC BY-SA 4.0）。公的資料との照合前。個別資料の確認が必要。" if ref_only else "公開資料・既存解説の文章を抜粋し、文字表記・段落を整理した自動編集版。伝承・推定は原資料の表記に従う。現地の公開状況は別途確認。")}
        candidates.append(d)
    if candidates:
        d=min(candidates,key=lambda x:(x["status"]=="reference_draft",len(x["gaps"]),-sum(map(len,x["paragraphs"]))))
        # Fill missing, explicitly sourced fields only. Never let a second
        # source silently rewrite a date or turn a reference into an approval.
        # Each addition preserves its own source and original text.
        supplements=[]
        if d["status"]!="reference_draft":
            for gap,field in [("school_connection","school"),("site_observation","observations"),("historical_time","chronology")]:
                if gap not in d["gaps"] or d[field]:continue
                donors=[x for x in candidates if x is not d and x["status"]!="reference_draft" and x.get(field) and x.get("sources") and x["sources"][0].get("evidenceDigest") and "source_identity_recheck" not in x["gaps"]]
                if not donors:continue
                donor=min(donors,key=lambda x:(len(x["gaps"]),-len(x[field])))
                # A supplemental date is shown as a separate source record,
                # not attached to an event in the primary narrative.
                d[field]=list(donor[field])
                d["gaps"].remove(gap)
                supplements.append({"field":field,"values":list(donor[field]),"source":donor["sources"][0]})
                for src in donor["sources"]:
                    if src not in d["sources"]:d["sources"].append(src)
            if supplements:
                d["supplementalEvidence"]=supplements
                d["gaps"]=unique(d["gaps"]+["supplementary_source_review"])
                d["status"]="partial_draft"
                d["note"]+=" 不足項目は同じ地点に対応する別資料から補ったため、出典間の整合性確認が必要です。"
    else:
        events=[]
        sources=[]
        for o in observations:
            if not o.get("structuredEvents"): continue
            for e in o["structuredEvents"]:
                if isinstance(e,dict) and WHEN.search(str(e.get("date",""))) and e.get("event"):
                    item={"date":e["date"],"event":e["event"],"url":o["url"]}
                    if item not in events: events.append(item)
            sources.append({"url":o["url"],"credit":o.get("credit","個別の公開資料（事実項目のみ抽出）"),"evidenceDigest":o.get("digest"),"policy":o.get("policy")})
            sources.extend({"url":u,"credit":"構造化データに記録された原出典（未照合）"} for u in o.get("referenceUrls",[]) if u.startswith("https://"))
        if not events: return None
        # Conflicting dates remain alternatives requiring verification.
        event_dates={}
        for e in events: event_dates.setdefault(e["event"],set()).add(e["date"])
        conflicts=any(len(v)>1 for v in event_dates.values())
        d={"name":row["name"],"area":row.get("area",""),"status":"partial_draft","method":"structured_facts","gaps":["narrative_detail","site_observation","school_connection"]+(["conflicting_dates"] if conflicts else []),"paragraphs":[],"school":[],"chronology":[e["date"]+"："+e["event"] for e in events],"observations":[],"glossary":[],"sources":sources,"note":"同一地点の資料から抽出した事実候補。出典間で異なる年代がある場合はそのまま残し、確定した沿革として扱わない。"}
    d["digest"]=hashlib.sha256(json.dumps(d,ensure_ascii=False,sort_keys=True).encode()).hexdigest()
    return d
def write(p,x):
    t=p.with_suffix(".tmp")
    t.write_text(json.dumps(x,ensure_ascii=False,sort_keys=True,indent=2)+"\n",encoding="utf-8");t.replace(p)
def tests():
    row={"name":"試験城跡","area":"試験県"}
    ob={"status":"licensed_candidate","kind":"national","url":"https://example.org","credit":"試験資料","policy":"https://example.org/policy","digest":"fixture","extractVersion":2,"historyEvidence":["戦国時代のこの城は1550年に築城されたと伝えられる。","発掘調査では当時の曲輪を囲む大規模な土塁と堀切の跡が確認された。","江戸時代に入り領主の居館としての役割を終えたとされる。"],"dateEvidence":["戦国時代のこの城は1550年に築城されたと伝えられる。"],"observationEvidence":["発掘調査では当時の曲輪を囲む大規模な土塁と堀切の跡が確認された。"],"schoolConnections":[{"topic":"戦国大名と地域社会","evidence":"戦国時代のこの城は1550年に築城されたと伝えられる。"}]}
    d=draft(row,{"observations":[ob]})
    assert d and d["status"]=="draft_ready" and "と伝えられる" in d["paragraphs"][0] and d["sources"]
    assert draft(row,{"observations":[{"status":"reference_found","url":"https://example.org"}]}) is None
    assert draft(row,{"observations":[dict(ob,policy="")]}) is None
    assert draft(row,{"observations":[dict(ob,observationEvidence=[])]})["status"]=="partial_draft"
    profile=dict(ob,historyEvidence=[],dateEvidence=[],observationEvidence=[],schoolConnections=[],officialFields={"era":"明治","year":"1902","structure":"木造二階建"},profileOnly=True,extractVersion=2)
    p=draft(row,{"observations":[profile]})
    assert p["status"]=="partial_draft" and "narrative_detail" in p["gaps"] and "1902" in p["paragraphs"][0]
    missing_date=dict(ob,historyEvidence=["石垣の発掘調査では城内の建物の遺構が確認された。"],dateEvidence=[],extractVersion=2)
    assert "historical_time" in draft(row,{"observations":[missing_date]})["gaps"]
    assert draft(row,{"observations":[dict(ob,kind="wiki_ccby_sa")]})["status"]=="reference_draft"
    assert "independent_official_source" in draft(row,{"observations":[dict(ob,kind="wiki_ccby_sa")]})["gaps"]
    donor=dict(ob,url="https://example.org/2",digest="other",historyEvidence=["戦国時代の城の発掘調査で石垣と深い堀切が確認された。"],dateEvidence=[],schoolConnections=[],observationEvidence=["発掘調査で石垣と深い堀切が確認された。"])
    primary=dict(ob,observationEvidence=[])
    combined=draft(row,{"observations":[primary,donor]})
    assert combined and combined["observations"] and combined["supplementalEvidence"][0]["field"]=="observations"
    assert "site_observation" not in combined["gaps"] and "supplementary_source_review" in combined["gaps"]
    assert combined["status"]=="partial_draft" and any(src["url"]=="https://example.org/2" for src in combined["sources"])
    assert not draft(row,{"observations":[primary,dict(donor,kind="wiki_ccby_sa")]})["observations"]
    print("Story composition tests passed")
def main():
    p=argparse.ArgumentParser();p.add_argument("--repo",type=pathlib.Path);p.add_argument("--selftest",action="store_true");a=p.parse_args()
    tests()
    if a.selftest:return
    root=a.repo.resolve()
    audit=json.loads((root/"research-work/story-coverage.json").read_text(encoding="utf-8"))
    rows={r["id"]:r for r in audit["rows"]}
    records={}
    for f in sorted((root/"history-research-data").glob("[0-9a-f][0-9a-f].json")): records.update(json.loads(f.read_text(encoding="utf-8")))
    existing_path=root/"research-work/existing-individual-stories.json"
    existing=json.loads(existing_path.read_text(encoding="utf-8")) if existing_path.exists() else {}
    drafts={}
    for id,row in rows.items():
        if not row["gaps"]:continue
        record=records.get(id,{})
        if record and (clean(row["name"])!=clean(record["name"]) or clean(row.get("area",""))!=clean(record.get("area",""))):record={}
        d=draft(row,record,existing.get(id))
        if d:drafts[id]=d
    # Flag identical long narratives attached to different places instead of inflating readiness.
    duplicates={}
    for id,d in drafts.items():
        if not d["paragraphs"]:continue
        key=hashlib.sha256(clean(" ".join(d["paragraphs"])).encode()).hexdigest()
        duplicates.setdefault(key,[]).append(id)
    for group in duplicates.values():
        if len({(clean(rows[id]["name"]),clean(rows[id].get("area",""))) for id in group})<=1:continue
        for id in group:
            d=drafts[id]
            d["gaps"]=unique(d["gaps"]+["duplicate_text_review"])
            if d["status"]=="draft_ready":d["status"]="partial_draft"
            d.pop("digest",None)
            d["digest"]=hashlib.sha256(json.dumps(d,ensure_ascii=False,sort_keys=True).encode()).hexdigest()
    # Complete per-ID ledger: an empty/failed source never counts as a history.
    ledger=[]
    for id,row in rows.items():
        d=drafts.get(id);rec=records.get(id,{})
        ledger.append({"id":id,"name":row["name"],"area":row.get("area",""),"structuralPass":not row["gaps"],"structuralGaps":row["gaps"],"researchStatus":rec.get("status","unattempted"),"draftStatus":d["status"] if d else None,"draftGaps":d["gaps"] if d else [],"draftSources":[x.get("url") for x in d["sources"]] if d else [],"reviewed":False})
    assert len(ledger)==len(rows) and len({x["id"] for x in ledger})==len(rows)
    write(root/"history-quality-ledger.json",{"scope":len(rows),"rows":ledger})
    payload=json.dumps(drafts,ensure_ascii=False,separators=(",",":")).replace("\u2028","\\u2028").replace("\u2029","\\u2029")
    (root/"story-draft-data.js").write_text("'use strict';\n// Source-backed machine drafts; NOT approved narratives.\nwindow.CASTLE_STORY_DRAFTS="+payload+";\n",encoding="utf-8")
    progress_path=root/"history-research-progress.json"
    progress=json.loads(progress_path.read_text(encoding="utf-8"))
    progress["draftCounts"]=dict(Counter(d["status"] for d in drafts.values()))
    progress["draftsTotal"]=len(drafts)
    progress["reusedExistingDrafts"]=sum(d["method"]=="existing_app" for d in drafts.values())
    progress["draftSourcesByKind"]=dict(Counter(d["method"] for d in drafts.values()))
    progress["noDraftWithStructuralGaps"]=sum(bool(r["gaps"]) and id not in drafts for id,r in rows.items())
    progress["publicationEligible"]=False
    progress["publicationBlockers"]=["source_review_not_complete"]+(["incomplete_individual_stories"] if audit["summary"]["requiresFurtherWork"] else [])
    write(progress_path,progress)
    print(json.dumps({"drafts":len(drafts),"counts":progress["draftCounts"],"publicationBlockers":progress["publicationBlockers"]},ensure_ascii=False))
if __name__=="__main__":main()
