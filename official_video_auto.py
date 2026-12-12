"""Internal, bounded discovery of YouTube links actually published on registered official pages.

No search-result or channel-name-only approvals. Official-site publication is not
proof of official uploader identity. Optional YouTube API key stays on the runner.
"""
import datetime
import html.parser
import json
import os
import re
import unicodedata
import urllib.parse
import urllib.request
from collections import defaultdict

VIDEO_ID = re.compile(r'^[A-Za-z0-9_-]{11}$')
HOSTS = {'www.youtube.com', 'youtube.com', 'm.youtube.com', 'youtu.be',
         'www.youtube-nocookie.com', 'youtube-nocookie.com'}
VIDEO_PAGE = re.compile(r'動画|映像|ビデオ|YouTube|movie|video', re.I)
JA = re.compile(r'[\u3040-\u30ff\u3400-\u9fff]')
EXTRA_PAGES = 48
MAX_METADATA = 90

def norm(s):
    return re.sub(r'[\W_]+', '', unicodedata.normalize('NFKC', str(s or '')).casefold()).replace('ヶ','ケ').replace('城跡','城').replace('城址','城').replace('城趾','城')

def stamp():
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds').replace('+00:00','Z')

def official(url):
    try:
        u = urllib.parse.urlsplit(url)
        return u.scheme == 'https' and not u.username and not u.password and u.port in (None, 443) and bool(u.hostname) and (u.hostname.endswith(('.lg.jp','.go.jp')) or u.hostname in {'www.matsumoto-castle.jp','www.nagoyajo.city.nagoya.jp','www.odawaracastle.com','www.ryoma-kinenkan.jp','ryoma-kinenkan.jp'})
    except ValueError:
        return False

def youtube(url):
    try:
        u = urllib.parse.urlsplit(url)
        if u.scheme != 'https' or u.hostname not in HOSTS or u.username or u.password or u.port not in (None,443):
            return None
        parts = u.path.strip('/').split('/')
        v = parts[0] if u.hostname == 'youtu.be' else urllib.parse.parse_qs(u.query).get('v',[''])[0] if u.path == '/watch' else parts[1] if len(parts)==2 and parts[0] in ('embed','shorts','live') else ''
        return v if VIDEO_ID.fullmatch(v or '') else None
    except (ValueError, IndexError):
        return None

def channel(url):
    try:
        u=urllib.parse.urlsplit(url)
        if u.scheme!='https' or u.hostname not in HOSTS or u.username or u.password or u.port not in (None,443):
            return ''
        p=u.path.strip('/').split('/')
        if p[0].startswith('@') and len(p[0])>1:return urllib.parse.unquote(p[0]).casefold()
        if len(p)>=2 and p[0]=='channel' and re.fullmatch(r'UC[A-Za-z0-9_-]{22}',p[1]):return p[1]
        return ''
    except (ValueError,IndexError):return ''

class Links(html.parser.HTMLParser):
    def __init__(self,base):
        super().__init__(convert_charrefs=True)
        self.base=base;self.current=None;self.videos=[];self.channels=set();self.pages=[];self.skip=0
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in ('script','style'):self.skip+=1
        if self.skip:return
        if tag=='a':
            self.current=[urllib.parse.urljoin(self.base,a.get('href') or ''),[a.get('title') or '']]
        elif tag=='iframe':
            url=urllib.parse.urljoin(self.base,a.get('src') or '')
            v=youtube(url)
            if v:self.videos.append({'id':v,'label':(a.get('title') or '')[:220],'embedded':True})
    def handle_data(self,data):
        if self.current is not None and not self.skip:self.current[1].append(data)
    def handle_endtag(self,tag):
        if tag in ('script','style'):self.skip=max(0,self.skip-1)
        if tag!='a' or self.current is None:return
        url,parts=self.current;self.current=None
        label=' '.join(' '.join(parts).split())[:220]
        v=youtube(url);ch=channel(url)
        if v:self.videos.append({'id':v,'label':label,'embedded':False})
        elif ch and re.search(r'公式|official',label,re.I):self.channels.add(ch)
        elif label and VIDEO_PAGE.search(label) and official(url) and urllib.parse.urlsplit(url).hostname==urllib.parse.urlsplit(self.base).hostname:
            self.pages.append({'url':url.split('#')[0],'label':label})
    def handle_startendtag(self,tag,attrs):
        self.handle_starttag(tag,attrs);self.handle_endtag(tag)

def extract(html,source,title=''):
    if not official(source):return {}
    p=Links(source);p.feed(html)
    return {'source':source,'title':title[:220],'videos':p.videos[:100],'channels':sorted(p.channels)[:40],'pages':p.pages[:20]}

def matches(site,title):
    n=norm(site.get('name'))
    if len(n)<3:return False
    text=norm(title)
    # Do not treat a short name as an unrestricted suffix of another castle.
    if n not in text:return False
    for other in site.get('conflicts',[]):
        z=norm(other)
        if z!=n and len(z)>len(n) and n in z and z in text:return False
    return bool(JA.search(title or ''))

def request_json(url):
    # Only called for fixed YouTube API endpoints, never an arbitrary page URL.
    req=urllib.request.Request(url,headers={'User-Agent':'CastleArchiveOfficialVideo/1.0','Accept':'application/json'})
    with urllib.request.urlopen(req,timeout=10) as r:
        raw=r.read(150001)
    if len(raw)>150000:raise ValueError('metadata size')
    return json.loads(raw)

def metadata(video_id):
    key=os.environ.get('YOUTUBE_API_KEY','')
    try:
        if key:
            url='https://www.googleapis.com/youtube/v3/videos?'+urllib.parse.urlencode({'part':'snippet,status,contentDetails','id':video_id,'key':key})
            j=request_json(url);v=next((x for x in j.get('items',[]) if x.get('id')==video_id),None)
            if not v:return None
            s=v.get('snippet',{});st=v.get('status',{});r=v.get('contentDetails',{}).get('regionRestriction',{})
            if st.get('privacyStatus')!='public' or 'JP' in r.get('blocked',[]) or ('allowed' in r and 'JP' not in r['allowed']):return None
            return {'title':s.get('title','')[:220],'author':s.get('channelTitle','')[:120],'channel':s.get('channelId',''),'embeddable':st.get('embeddable') is True,'basis':'youtube-api'}
        url='https://www.youtube.com/oembed?'+urllib.parse.urlencode({'url':'https://www.youtube.com/watch?v='+video_id,'format':'json'})
        j=request_json(url)
        if j.get('type')!='video' or not isinstance(j.get('title'),str) or not isinstance(j.get('author_name'),str):return None
        # oEmbed metadata is not a guarantee of playback in Japan.
        return {'title':j['title'][:220],'author':j['author_name'][:120],'channel':channel(j.get('author_url','')),'embeddable':False,'basis':'oembed'}
    except Exception:
        return None

def site_rows(sites,index,previous,fetch_meta=metadata):
    result={};budget=MAX_METADATA;memo={};checked=0;found=0
    # Reuse successful observations across runs. Newly found candidates are
    # processed before refreshing previously confirmed records.
    for k,site in sites.items():
        old=previous.get(k,{})
        if old.get('name')!=site['name'] or old.get('area')!=site['area']:old={}
        prior={v['id']:v for v in old.get('videos',[]) if isinstance(v,dict) and v.get('officialUploader') is True and VIDEO_ID.fullmatch(str(v.get('id','')))}
        candidates={}
        all_sources=set(site.get('sources',[]))
        for url in list(all_sources):
            data=index.get(url,{}).get('observed',{}).get('officialVideo',{})
            for p in data.get('pages',[]):
                if matches(site,p.get('label','')):all_sources.add(p['url'])
        successful=set()
        for url in sorted(all_sources):
            row=index.get(url,{})
            data=row.get('observed',{}).get('officialVideo',{})
            if not official(data.get('source','')):continue
            if row.get('state')!='unavailable' and row.get('lastSuccess'):successful.add(url)
            for v in data.get('videos',[]):
                if not VIDEO_ID.fullmatch(str(v.get('id',''))) or not (matches(site,v.get('label','')) or matches(site,data.get('title',''))):continue
                candidates.setdefault(v['id'],(url,data,v,row))
        if successful:checked+=1
        out=[]
        for vid,(url,data,v,row) in sorted(candidates.items(),key=lambda p:(p[0] in prior,p[0])):
            before=prior.get(vid)
            if before and before.get('source')==data['source'] and before.get('verifiedAt','')>=stamp()[:10] and before.get('basis')!='site-link':
                out.append(before);continue
            if vid not in memo and budget>0:
                budget-=1;memo[vid]=fetch_meta(vid)
            meta=memo.get(vid)
            if meta and not matches(site,meta.get('title','')):continue
            # A site link is real evidence, but without API metadata we do not
            # claim that the video is playable or uploaded by the authority.
            if not meta and before and before.get('source')==data['source']:
                out.append(before);continue
            if not meta and not matches(site,v.get('label','')):continue
            verified=bool(meta and meta.get('channel') and meta['channel'] in data.get('channels',[]))
            if not verified:continue  # Official-site links alone do not authorize unknown uploaders.
            out.append({'id':vid,'title':meta['title'] if meta else v['label'],'source':data['source'],'author':meta.get('author','') if meta else '',
                        'officialUploader':verified,'embeddable':bool(meta and meta.get('embeddable') or (not meta and v.get('embedded'))),
                        'basis':meta['basis'] if meta else 'site-link','checkedAt':row.get('lastSuccess') or stamp(),'verifiedAt':stamp() if meta else ''})
        # Preserve previous results only when their source could not be read,
        # not when a successful source has removed the link.
        for vid,before in prior.items():
            if vid not in candidates and before.get('source') not in successful and before.get('source') in all_sources:out.append(before)
        if out:
            out=out[:5];found+=len(out);result[k]={'name':site['name'],'area':site['area'],'videos':out}
    return {'schema':1,'generatedAt':stamp(),'totalSites':len(sites),'checkedSites':checked,'matchedSites':len(result),'links':found,'sites':result}

def collect(sites,index,old_extra,previous,check,collect_sources):
    # All catalogue entries participate; cycle bounded extra page checks over
    # subsequent scheduled runs. Shared URLs are fetched just once per run.
    sites={k:v for k,v in sites.items() if isinstance(v,dict) and isinstance(v.get('name'),str)}
    extra=dict(old_extra)
    owners=defaultdict(list)
    names=defaultdict(list)
    for k,site in sites.items():
        names[norm(site['name'])].append(k)
        for url in site.get('sources',[]):
            if official(url):owners[url].append(k)
    # Include only longer names that actually contain this castle name.
    all_names=list({v['name'] for v in sites.values()})
    for site in sites.values():
        n=norm(site['name'])
        site['conflicts']=[x for x in all_names if n and len(norm(x))>len(n) and n in norm(x)][:100]
    combined={**extra,**index}
    for url,keys in list(owners.items()):
        for p in combined.get(url,{}).get('observed',{}).get('officialVideo',{}).get('pages',[]):
            if any(matches(sites[k],p.get('label','')) for k in keys) and official(p.get('url','')):
                owners[p['url']].extend(keys)
    pending=sorted((u for u in owners if u not in index),key=lambda u:(extra.get(u,{}).get('checkedAt',''),u))[:EXTRA_PAGES]
    inputs={u:{sites[k]['name'] for k in owners[u]} for u in pending}
    if inputs:
        for row in collect_sources(inputs,extra,check,workers=8):extra[row['url']]=row
    extra={u:r for u,r in extra.items() if u in owners and u not in index}
    return site_rows(sites,{**extra,**index},previous),extra

def selftest():
    url='https://www.city.himeji.lg.jp/castle/'
    s={'name':'姫路城','area':'兵庫県','sources':[url],'conflicts':[]}
    page=extract('<a href="https://www.youtube.com/watch?v=AbCdEfGhI12">姫路城の歴史</a><a href="https://www.youtube.com/@city">公式</a><a href="https://youtube.com.evil.example/watch?v=AbCdEfGhI12">姫路城</a>',url)
    assert len(page['videos'])==1 and page['channels']==['@city']
    assert extract('<a href="https://youtu.be/AbCdEfGhI12">姫路城</a>','https://example.com')=={}
    assert not matches({'name':'高松城','conflicts':['備中高松城']},'備中高松城')
    assert not matches(s,'家康の生涯')
    index={url:{'state':'baseline','lastSuccess':'2026-12-12T00:00:00Z','observed':{'officialVideo':page}}}
    sites={'castle|59':s}
    v=site_rows(sites,index,{},lambda _: {'title':'姫路城の歴史','author':'姫路市','channel':'@city','embeddable':True,'basis':'youtube-api'})
    assert v['matchedSites']==1 and v['sites']['castle|59']['videos'][0]['officialUploader']
    bad=site_rows(sites,index,{},lambda _: {'title':'無関係の動画','channel':'@city','basis':'youtube-api'})
    assert bad['matchedSites']==0
    bare=site_rows(sites,index,{},lambda _:None)
    assert bare['matchedSites']==0
    unknown=site_rows(sites,index,{},lambda _: {'title':'姫路城の歴史','author':'未知の投稿者','channel':'@unknown','embeddable':True,'basis':'youtube-api'})
    assert unknown['matchedSites']==0
    print('PASS official video extraction, trust, identity, metadata, fallback')

if __name__=='__main__':
    selftest()
