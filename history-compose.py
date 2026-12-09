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
def draft(row,record):
    observations=record.get("observations",[])
    # Licensed source text only. Keep original phrasing and uncertainty, do
    # not claim source-described structures can currently be seen.
    bests=[o for o in observations if o.get("status")=="licensed_candidate" and o.get("kind") in ("national","municipal_open") and o.get("digest") and o.get("policy")]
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
        if not historical or not dates: continue
        if not school:
            whole=" ".join(text+dates)
            for pattern,topic in [(r"琉球|三山統一|尚真王","琉球王国の成立と交流"),(r"安土桃山|豊臣秀吉|豊臣秀長|織田信長","織田・豊臣政権と全国統一"),(r"江戸時代|幕藩|藩主","江戸時代の社会"),(r"戦国|戦国大名","戦国時代の地域社会"),(r"明治|大正","近代日本の社会"),(r"中世","中世の社会")]:
                if re.search(pattern,whole): school.append(topic)
            school=unique(school)[:3]
        gaps=[]
        if len(text)<2 or len("".join(text))<85: gaps.append("narrative_detail")
        if not views: gaps.append("site_observation")
        if not school: gaps.append("school_connection")
        body="\n".join(text)
        d={"name":row["name"],"area":row.get("area",""),"status":"draft_ready" if not gaps else "partial_draft","method":"licensed_extractive","gaps":gaps,"paragraphs":text,"school":school,"chronology":dates,"observations":views,"glossary":[[k,v] for k,v in GLOSSARY.items() if k in body][:6],"sources":[{"url":o["url"],"credit":o["credit"],"policy":o["policy"],"dataset":o.get("dataset"),"evidenceDigest":o["digest"]}],"note":"公開資料の文章を抜粋し、文字表記・段落を整理した自動編集版。伝承・推定は原資料の表記に従う。現地の公開状況は別途確認。"}
        candidates.append(d)
    if candidates:
        d=min(candidates,key=lambda x:(len(x["gaps"]),-sum(map(len,x["paragraphs"]))))
    else:
        events=[]
        sources=[]
        for o in observations:
            if not o.get("structuredEvents"): continue
            for e in o["structuredEvents"]:
                if isinstance(e,dict) and WHEN.search(str(e.get("date",""))) and e.get("event"):
                    item={"date":e["date"],"event":e["event"],"url":o["url"]}
                    if item not in events: events.append(item)
            sources.append({"url":o["url"],"credit":"個別の公開資料（事実項目のみ抽出）","evidenceDigest":o.get("digest")})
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
    ob={"status":"licensed_candidate","kind":"national","url":"https://example.org","credit":"試験資料","policy":"https://example.org/policy","digest":"fixture","historyEvidence":["戦国時代のこの城は1550年に築城されたと伝えられる。","発掘調査では当時の曲輪を囲む大規模な土塁と堀切の跡が確認された。","江戸時代に入り領主の居館としての役割を終えたとされる。"],"dateEvidence":["戦国時代のこの城は1550年に築城されたと伝えられる。"],"observationEvidence":["発掘調査では当時の曲輪を囲む大規模な土塁と堀切の跡が確認された。"],"schoolConnections":[{"topic":"戦国大名と地域社会","evidence":"戦国時代のこの城は1550年に築城されたと伝えられる。"}]}
    d=draft(row,{"observations":[ob]})
    assert d and d["status"]=="draft_ready" and "と伝えられる" in d["paragraphs"][0] and d["sources"]
    assert draft(row,{"observations":[{"status":"reference_found","url":"https://example.org"}]}) is None
    assert draft(row,{"observations":[dict(ob,policy="")]}) is None
    assert draft(row,{"observations":[dict(ob,observationEvidence=[])]})["status"]=="partial_draft"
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
    drafts={}
    for id,record in records.items():
        row=rows.get(id)
        if not row or not row["gaps"] or clean(row["name"])!=clean(record["name"]) or clean(row.get("area",""))!=clean(record.get("area","")):continue
        d=draft(row,record)
        if d:drafts[id]=d
    payload=json.dumps(drafts,ensure_ascii=False,separators=(",",":")).replace("\u2028","\\u2028").replace("\u2029","\\u2029")
    (root/"story-draft-data.js").write_text("'use strict';\n// Source-backed machine drafts; NOT approved narratives.\nwindow.CASTLE_STORY_DRAFTS="+payload+";\n",encoding="utf-8")
    progress_path=root/"history-research-progress.json"
    progress=json.loads(progress_path.read_text(encoding="utf-8"))
    progress["draftCounts"]=dict(Counter(d["status"] for d in drafts.values()))
    progress["draftsTotal"]=len(drafts)
    progress["publicationEligible"]=False
    progress["publicationBlockers"]=["source_review_not_complete"]+(["incomplete_individual_stories"] if audit["summary"]["requiresFurtherWork"] else [])
    write(progress_path,progress)
    print(json.dumps({"drafts":len(drafts),"counts":progress["draftCounts"],"publicationBlockers":progress["publicationBlockers"]},ensure_ascii=False))
if __name__=="__main__":main()
