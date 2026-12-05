"""Build local Japan coastline from GSHHG v2.3.6 via basemap-data 2.0.0.
Install basemap-data==2.0.0 and shapely. Source data LGPL-3.0-or-later.
This adaptation (region clipping, polygon repair, simplification, coordinate
rounding) and its output Japan geometry are LGPL-3.0-or-later.
Europe geometry remains the prior Natural Earth public-domain dataset.
"""
from pathlib import Path
import json, struct
from coast_codec import load_coast, save_coast
from importlib.metadata import distribution
from shapely.geometry import Polygon, box
from shapely import make_valid, unary_union
root=Path(__file__).resolve().parent
source=Path(distribution('basemap-data').locate_file('mpl_toolkits/basemap_data'))
clip=box(116,19,154,52)
levels={1:[],2:[],3:[],4:[]}
# The Basemap intermediate-resolution binary stores pairs of little-endian float32.
with (source/'gshhs_i.dat').open('rb') as f:
    for line in (source/'gshhsmeta_i.dat').read_text().splitlines():
        lev,area,n,south,north,offset,size,*ident=line.split()
        lev=int(lev); n=int(n)
        if lev not in levels or float(north)<19 or float(south)>52: continue
        f.seek(int(offset)); raw=f.read(int(size))
        pts=list(struct.iter_unpack('<ff',raw))
        assert len(pts)==n
        if max(x for x,y in pts)<116 or min(x for x,y in pts)>154: continue
        if len(pts)<3: continue
        p=Polygon(pts)
        if not p.is_valid:p=make_valid(p)
        p=p.intersection(clip)
        if not p.is_empty: levels[lev].append(p)
land=unary_union(levels[1]);land=land.difference(unary_union(levels[2])).union(unary_union(levels[3])).difference(unary_union(levels[4]))
def polys(g):
    if g.geom_type=='Polygon':yield g
    elif hasattr(g,'geoms'):
        for h in g.geoms: yield from polys(h)
def rings(p):return [[[round(x,5),round(y,5)] for x,y in ring.coords] for ring in [p.exterior,*p.interiors]]
# Keep all intermediate-resolution polygons.
jp=[rings(p) for p in polys(land) if p.area>0]
# Preserve existing Europe data; script can be re-run after replacing jp.
f=root/'main/coast.js' if (root/'main/coast.js').exists() else root/'coast.js'
old=load_coast(f); old['jp']=jp
save_coast(f,old)
print('Japan polygons:',len(jp),'vertices:',sum(len(r) for p in jp for r in p),'file bytes:',f.stat().st_size)
