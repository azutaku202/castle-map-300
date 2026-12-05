"""Read and write lossless coastal coordinates (LGPL-3.0-or-later)."""
import json, base64, re
from pathlib import Path
def load_coast(file):
    s=Path(file).read_text()
    m=re.search(r'const packed=(\{[^\n]+\});',s)
    if not m: return json.loads(s[s.index('={')+1:s.rindex('};')+1])
    def decode(value):
        raw=iter(base64.b64decode(value))
        def read():
            n=shift=0
            while True:
                x=next(raw); n|=(x&127)<<shift
                if x<128: return n
                shift+=7
        def signed():
            n=read()
            return -(n+1)//2 if n%2 else n//2
        polys=[]
        for _ in range(read()):
            poly=[]
            for _ in range(read()):
                ring=[]; x=y=0
                for _ in range(read()):
                    x+=signed(); y+=signed(); ring.append([x/100000,y/100000])
                poly.append(ring)
            polys.append(poly)
        if next(raw,None) is not None: raise ValueError('Trailing bytes')
        return polys
    return {r:decode(p) for r,p in json.loads(m.group(1)).items()}
def save_coast(file,data):
    f=Path(file); s=f.read_text(); m=re.search(r'const packed=(\{[^\n]+\});',s)
    if not m:
        f.write_text(s[:s.index('={')+1]+json.dumps(data,separators=(',',':'))+s[s.rindex('};')+1:]); return
    def encode(polys):
        b=bytearray()
        def put(n):
            while n>=128: b.append((n&127)|128); n>>=7
            b.append(n)
        def signed(n): put(-2*n-1 if n<0 else 2*n)
        put(len(polys))
        for p in polys:
            put(len(p))
            for r in p:
                put(len(r)); x=y=0
                for a,c in r:
                    u,v=round(a*100000),round(c*100000)
                    if u/100000!=a or v/100000!=c: raise ValueError('Coordinate precision')
                    signed(u-x); signed(v-y); x,y=u,v
        return base64.b64encode(b).decode('ascii')
    f.write_text(s[:m.start(1)]+json.dumps({r:encode(p) for r,p in data.items()},separators=(',',':'))+s[m.end(1):])
