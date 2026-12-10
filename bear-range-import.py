#!/usr/bin/env python3
"""Read the official Biodiversity Center 2015-2018 bear 5 km mesh.
Fail closed on ambiguous source columns; never infer presence from geometry alone.
"""
import csv
import io
import pathlib
import re
import struct
import sys
import urllib.request
import zipfile

URL = "https://www.biodic.go.jp/shapedata/yo4.zip"
MAX = 12_000_000
MESH = re.compile(r"^\d{4}[0-7]{2}[1-4]$")
PRESENCE = re.compile(r"^(?:2015[-_~]2018|H27[-_]H30|H22[-_]H29|presence|生息情報|分布情報)$", re.I)

def dbf_table(data):
    count, header, size = struct.unpack_from("<IHH", data, 4)
    if not (32 < header < len(data) and 0 < count <= 100_000 and 1 < size < 2048 and header + size * count <= len(data)):
        raise ValueError("invalid DBF header")
    fields = []
    offset = 1
    pos = 32
    while pos + 32 <= header and data[pos] != 0x0D:
        f = data[pos:pos + 32]
        name = f[:11].split(b"\0")[0].decode("utf-8", "replace")
        width = f[16]
        fields.append((name, offset, width))
        offset += width
        pos += 32
    if offset > size or len(fields) < 2:
        raise ValueError("invalid DBF fields")
    rows = []
    for n in range(count):
        row = data[header + n * size:header + (n + 1) * size]
        if row[0:1] != b" ":
            continue
        rows.append([row[o:o + w].decode("utf-8", "replace").strip() for _, o, w in fields])
    return [x[0] for x in fields], rows

def extract(raw):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        files = [p for p in z.infolist() if pathlib.PurePosixPath(p.filename).stem.lower() == "bear" and p.filename.lower().endswith(".dbf") and p.file_size <= MAX]
        if len(files) != 1:
            raise ValueError("official bear DBF missing or ambiguous")
        fields, rows = dbf_table(z.read(files[0]))
    # The published metadata describes exactly a mesh code and a 0/1 legend.
    # Some DBF exporters truncate field names. Detect the unique mesh column,
    # then require the documented survey field or a unique binary data column.
    mesh_candidates = [i for i, _ in enumerate(fields) if sum(bool(MESH.fullmatch(r[i])) for r in rows) >= 1000]
    if len(mesh_candidates) != 1:
        raise ValueError("mesh column missing or ambiguous")
    mi = mesh_candidates[0]
    binary = [i for i, f in enumerate(fields) if i != mi and not re.search(r"shape|objectid|^fid$", f, re.I) and {r[i] for r in rows if r[i]} <= {"0", "1"} and sum(r[i] == "1" for r in rows) >= 1000]
    named = [i for i in binary if PRESENCE.fullmatch(fields[i])]
    vi = named[0] if len(named) == 1 else binary[0] if not named and len(binary) == 1 else None
    if vi is None:
        raise ValueError("survey presence column ambiguous: " + ", ".join(fields))
    valid = [(r[mi], r[vi]) for r in rows if MESH.fullmatch(r[mi]) and r[vi] in {"0", "1"}]
    if not 1000 <= len({m for m,v in valid if v == "1"}) <= 40000:
        raise ValueError("unexpected range coverage")
    return valid

def main():
    request = urllib.request.Request(URL, headers={"User-Agent": "CastleBearDistribution/1.0 (+https://github.com/azutaku202/castle-map-300)"})
    with urllib.request.urlopen(request, timeout=60) as r:
        if not r.geturl().startswith("https://www.biodic.go.jp/"):
            raise ValueError("unexpected distribution source")
        raw = r.read(MAX + 1)
    if len(raw) > MAX:
        raise ValueError("distribution ZIP too large")
    rows = extract(raw)
    with open(sys.argv[1], "w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["5kmMesh", "2015-2018"])
        writer.writerows(rows)
    print("official mesh records:", len(rows))

if __name__ == "__main__":
    main()
