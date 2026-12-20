"""Build the static, view-culled skyline. Run in a directory with the four source files and raster.so."""

import base64
import ctypes
import gzip
import json
import math
import random
import struct
import sys
from itertools import pairwise
from pathlib import Path

import mapbox_earcut
import numpy as np
import pyproj
import shapely as shp
from PIL import Image

plank = "--plank" in sys.argv
pr = pyproj.Transformer.from_crs(4326, 2263, always_xy=True)
O = pr.transform(-73.979, 40.7591)
a = math.radians(28.92)
R = np.array([[math.cos(a), -math.sin(a)], [-math.sin(a), -math.cos(a)]])


def rings():
    for path in ["city.gz", "city2.gz"]:
        with gzip.open(path, "rt") as f:
            for line in f:
                xyz = np.fromstring(line, sep=" ").reshape(-1, 3)
                if not len(xyz):
                    continue
                if abs(xyz[0, 0] - O[0]) > 7000 or abs(xyz[0, 1] - O[1]) > 7000:
                    continue
                yield (xyz[:, :2] - O) @ R * 0.3048, xyz[:, 2] * 0.3048


def footprints():
    j = json.loads(Path("ny.json").read_text())
    b = base64.b64decode(j["b64"])
    k = 4
    o = pr.transform(j["meta"]["lon0"], j["meta"]["lat0"])
    for _ in range(j["count"]):
        h, n = struct.unpack_from("<HB", b, k)
        k += 3
        for i in range(n):
            length = struct.unpack_from("<H", b, k)[0]
            k += 2
            if i == 0:
                p = (
                    np.frombuffer(b, "<i2", length * 2, k).reshape(-1, 2) * [1, 1.005]
                    + np.subtract(o, O) * 0.3048
                ) @ R - [-11.7, 20.6]
            k += 4 * length
        yield p, h / 10


def groups():
    g = []
    wall = False
    for p, h in rings():
        p -= [-11.7, 20.6]
        if np.linalg.norm(p[0]) >= 1800:
            continue
        flat = h.max() - h.min() < 0.05
        if flat and wall:
            yield g
            g = []
        wall = not flat
        g.append((p, h))
    yield g


out = Path(__file__).resolve().parents[1]
random.seed(45)
rand = random.random
faces = []
styles = []


def add(poly, style):
    for tri in poly:
        faces.append(tri)
        styles.append(style)


def roof(p, h, style):
    idx = mapbox_earcut.triangulate_float64(p, np.array([len(p)], np.uint32))
    add(np.column_stack((p, h))[idx.reshape(-1, 3)], style)


def prism(p, h, style, base=0):
    roof(p, np.full(len(p), h), style)
    for (x, z), (u, v) in zip(p, np.roll(p, 1, 0)):
        a, b, c, d = (x, z, h), (u, v, h), (u, v, base), (x, z, base)
        add([[a, b, c], [c, d, a]], style)


def box(x, z, w, d, h, style, base=0):
    prism(
        np.array(
            [
                [x - w / 2, z - d / 2],
                [x + w / 2, z - d / 2],
                [x + w / 2, z + d / 2],
                [x - w / 2, z + d / 2],
            ]
        ),
        h,
        style,
        base,
    )


# Style ranges: masonry, curtain wall, limestone, landmark lights, silver, dark bronze.
def style(h):
    return random.randrange(0, 105) if h < 85 or rand() < 0.48 else random.randrange(105, 201)


# Retain surveyed setbacks in Midtown. Replace older massing for newer towers.
modern = [
    (-196, -643, 18, 18, 435),
    (-532, -646, 42, 37, 472),
    (-535, -725, 38, 39, 290),
    (419, -550, 28, 28, 426),
    (373, 556, 54, 52, 427),
    (435, 158, 69, 52, 423),
    (-69, -316, 35, 42, 320),
    (139, 494, 31, 24, 281),
    (-600, -238, 47, 37, 225),
    (705, 2, 27, 28, 244),
    (409, -860, 17, 18, 238),
    (-1310, 1400, 66, 66, 386),
    (-1300, 1285, 58, 45, 308),
    (-1295, 1190, 60, 42, 314),
    (-1018, 1440, 50, 40, 275),
    (-1020, 1360, 54, 42, 304),
    (-1460, 1360, 45, 46, 316),
]
for g in groups():
    x, z = g[0][0].mean(0)
    if x * x + z * z > 1660**2:
        continue
    if any(abs(x - X) < w * 0.7 and abs(z - Z) < d * 0.76 for X, Z, w, d, H in modern):
        continue
    s = style(max(max(h) for p, h in g))
    home = abs(x + 21) < 5 and abs(z - 4) < 6
    empire = abs(x - 93) < 26 and abs(z - 1288) < 12
    if home or empire:
        s = 210
    for p, h in g:
        if home and max(h) > 275.5:
            continue
        if empire and min(h) > 395:
            continue
        if np.ptp(h) < 0.04:
            if h[0] > 3:
                roof(p, h, s)
        elif len(p) == 4:
            add(np.column_stack((p, h))[[[0, 1, 2], [2, 3, 0]]], s)
        else:
            # Triangulate in the plane of the facade.
            dim = np.argmax(np.ptp(p, 0))
            idx = mapbox_earcut.triangulate_float64(
                np.column_stack((p[:, dim], h)), np.array([len(p)], np.uint32)
            )
            add(np.column_stack((p, h))[idx.reshape(-1, 3)], s)


def taper(x, z, sections, s):
    for (y, w, d, u), (Y, W, D, U) in pairwise(sections):

        def corners(h, width, depth, offset):
            return [
                (x + offset + i * width / 2, z + j * depth / 2, h)
                for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
            ]

        lo = corners(y, w, d, u)
        hi = corners(Y, W, D, U)
        for i in range(4):
            add([[lo[i - 1], lo[i], hi[i]], [hi[i], hi[i - 1], lo[i - 1]]], s)
    add([[hi[0], hi[1], hi[2]], [hi[0], hi[2], hi[3]]], s)


for x, z, w, d, H in modern:
    top = H + 16
    s = random.randrange(120, 198)
    if x == 373:  # Vanderbilt's asymmetric crown
        for i, (u, v, h) in enumerate([(-13, -12, 338), (13, -12, 367), (-13, 12, 379), (13, 12, 398)]):
            taper(x + u, z + v, [(0, 31, 31, 0), (h, 22, 23, -u * 0.23)], 229)
        box(x + 11, z + 10, 2.4, 2.4, top, 227, 396)
    elif x == -69:
        taper(x, z, [(0, 39, 56, 0), (170, 35, 53, 1), (258, 22, 34, 6), (top, 2, 5, 10)], 243)
    elif x == -532:
        box(x, z, 42, 37, top - 87, 165)
        box(x + 4, z, 34, 31, top, 165, top - 87)
    elif x == 435:
        for i in range(6):
            box(
                x, z, w - i * 8, d - i * 3, top - 45 * (5 - i), 245, 0 if i == 0 else top - 45 * (6 - i)
            )
    elif x == -196:
        for i in range(8):
            box(
                x,
                z + i * 0.85,
                w,
                d - i * 1.65,
                top - 18 * (7 - i),
                211,
                0 if i == 0 else top - 18 * (8 - i),
            )
    else:
        box(x, z, w, d, top, 238 if x == 419 else s)
        box(x, z, w * 1.23, d * 1.28, 53, s)
# Empire State antenna
for b, t, w in [(395, 410, 6), (410, 444, 3.7), (444, 455, 2.1)]:
    box(92.7, 1288, w, w, t, 227, b)
# Outlying buildings use generalised footprints.
for p, h in footprints():
    x, z = p.mean(0)
    dist = math.hypot(x, z)
    if dist < 1660 or h < max(6, dist * 0.004) or dist > 11200:
        continue
    if abs(x + 33) < 45 and abs(z - 5855) < 80:
        continue
    a, b = p.min(0)
    u, v = p.max(0)
    if (u - a) * (v - b) < 70:
        continue
    s = style(h)
    if dist < 3350 or h > 120:
        poly = shp.Polygon(p).simplify(4)
        if not poly.is_empty:
            prism(np.array(poly.exterior.coords)[:-1], h + 9, s)
    else:
        box((a + u) / 2, (v + b) / 2, (u - a) * 0.82, (v - b) * 0.82, h + 10, s)
# One World Trade Center
taper(-42, 5891, [(0, 64, 64, 0), (428, 42, 42, 0)], 228)
box(-42, 5891, 7, 7, 546, 227, 426)


def local(lon, lat):
    return (np.subtract(pr.transform(lon, lat), O) * 0.3048) @ R - [-11.7, 20.6]


land = []
for f in json.loads(Path("boroughs").read_text())["features"]:
    for poly in f["geometry"]["coordinates"]:
        p = shp.Polygon([local(*q) for q in poly[0]]).simplify(15)
        if p.area > 10000 and p.distance(shp.Point(0, 0)) < 21000:
            land.append(p)
land.append(
    shp.Polygon(
        [
            local(*q)
            for q in [
                (-74.18, 40.59),
                (-74.05, 40.67),
                (-74.034, 40.71),
                (-74.031, 40.736),
                (-74.023, 40.75),
                (-74.011, 40.763),
                (-74.009, 40.776),
                (-73.994, 40.79),
                (-73.977, 40.807),
                (-73.96, 40.83),
                (-73.94, 40.86),
                (-73.9, 40.94),
                (-74.23, 40.94),
            ]
        ]
    )
)
(out / "shore.json").write_text(
    json.dumps(
        [np.rint(p.exterior.coords).astype(int).tolist() for p in land],
        separators=(",", ":"),
    )
)
# Background neighbourhoods beyond the detailed Manhattan survey
for p in sorted(land, key=lambda p: -p.area):
    if p.contains(shp.Point(0, 0)) or p.area < 1e6:
        continue
    shp.prepare(p)
    for x in range(-9500, 9500, 86):
        for z in range(-9500, 9500, 89):
            if x * x + z * z > 9500**2 or not shp.contains_xy(p, x, z):
                continue
            h = 7 + rand() ** 4 * 47
            if rand() < 0.025:
                h += rand() * 90
            box(x, z, 28 + rand() * 34, 30 + rand() * 35, h, style(h))
for lon, lat, h in [
    (-74.034, 40.718, 238),
    (-74.042, 40.72, 274),
    (-74.035, 40.721, 217),
    (-73.939, 40.748, 237),
    (-73.9438, 40.747, 206),
    (-73.943, 40.750, 230),
    (-73.981, 40.69, 325),
]:
    box(*local(lon, lat), 48, 43, h, 149)

print(len(faces), "source triangles", flush=True)
tri = np.array(faces, dtype="f")
faces.clear()
lib = ctypes.CDLL("./raster.so")


def draw(points, w, h):
    depth = np.zeros((h, w), "f")
    owner = np.full((h, w), -1, np.int32)
    v = np.ascontiguousarray(points, dtype="f")
    lib.raster(
        ctypes.c_void_p(v.ctypes.data),
        len(v),
        w,
        h,
        ctypes.c_void_p(depth.ctypes.data),
        ctypes.c_void_p(owner.ctypes.data),
    )
    return depth, owner


x, z, y = tri.transpose(2, 0, 1)
# Orthographic sunset shadow map, 0.1 m depth units
depth, _ = draw(
    np.stack([z + 0.085 * x + 2048, (y + 0.132 * x + 270) * 2, 2200 - x], axis=-1), 4096, 1664
)
packed = np.clip(depth * 10, 0, 65535).astype("uint16")
Image.fromarray(np.stack((packed >> 8, packed & 255, packed * 0), axis=-1).astype("uint8")).save(
    out / "shade.png"
)
# Export the two destinations separately to keep headset downloads small.
visible = np.zeros(len(tri) + 1, bool)
if plank:
    # Keep nearby geometry intact for parallax when leaning over the board.
    visible[:-1] = ((x - 77)**2 + (z - 55)**2).min(1) < 240**2
    xs, zs, height = [72, 76, 77, 78, 82], [50, 55, 61], 150.7
else:
    xs, zs, height = [-30, -15, 0, 15, 30], [-4, 4], 277
for eye in xs:
    for ez in zs:
        for dx, dz, dy in [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, -1)]:
            d = (x - eye) * dx + (z - ez) * dz + (y - height) * dy
            a = (x - eye) * dz - (z - ez) * dx if dy == 0 else x - eye
            b = y - height if dy == 0 else z - ez
            mask = (
                (d.min(1) > 0.1) & (np.min(abs(a) - d * 1.1, 1) < 0) & (np.min(abs(b) - d * 1.1, 1) < 0)
            )
            ids = np.where(mask)[0]
            k = 1 / d[mask]
            _, owner = draw(
                np.stack([1280 + 1200 * a[mask] * k, 1280 + 1200 * b[mask] * k, k], axis=-1), 2560, 2560
            )
            visible[np.append(ids, -1)[owner]] = True
v = tri[visible[:-1]]
s = np.array(styles)[visible[:-1]]
print(len(v), "visible triangles")
# Pack each vertex as XYZ and finish. Far coordinates use 50cm steps.
far = np.max(abs(v), axis=(1, 2)) > 3275
v[far] *= 0.2
arr = np.empty((len(v), 3, 4), "<i2")
arr[:, :, :3] = np.rint(v[:, :, [0, 2, 1]] * 10)
arr[:, :, 3] = (s + far * 256)[:, None]
order = np.lexsort(
    (
        np.arctan2(v[:, 0, 0], v[:, 0, 1]),
        np.floor(np.log2(np.maximum(1, np.linalg.norm(v[:, 0, :2], axis=1)))),
    )
)
with gzip.GzipFile(out / ("plank.bin.gz" if plank else "city.bin.gz"), "wb", mtime=0) as f:
    f.write(arr[order].tobytes())
