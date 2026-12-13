"""Build src/data/canada.json: a dot-grid map of Canada for the mission section.

    python tools/canada_dots.py <ne_50m_admin_0_countries.geojson>

Outline: Natural Earth 1:50m (public domain). Lambert conformal conic projection,
the one Statistics Canada uses, so the country has the shape people expect.
Coordinates come out on a 0-1000 wide canvas.
"""
import json
import sys
from math import cos, log, pi, radians, sin, tan

LAT1, LAT2, LAT0, LON0 = map(radians, (49, 77, 63.4, -91.87))
N = log(cos(LAT1) / cos(LAT2)) / log(tan(pi / 4 + LAT2 / 2) / tan(pi / 4 + LAT1 / 2))
F = cos(LAT1) * tan(pi / 4 + LAT1 / 2) ** N / N
RHO0 = F / tan(pi / 4 + LAT0 / 2) ** N
WIDTH, STEP = 1000, 15.5

CITIES = {  # the cities givevugs.com/partners names on its own map
    "Vancouver": (49.28, -123.12), "Whitehorse": (60.72, -135.06), "Yellowknife": (62.45, -114.37),
    "Edmonton": (53.55, -113.49), "Calgary": (51.05, -114.07), "Saskatoon": (52.13, -106.67),
    "Winnipeg": (49.90, -97.14), "Toronto": (43.65, -79.38), "Montreal": (45.50, -73.57),
    "Halifax": (44.65, -63.57), "Iqaluit": (63.75, -68.52), "St. John's": (47.56, -52.71),
}


def project(lon, lat):
    rho = F / tan(pi / 4 + radians(lat) / 2) ** N
    theta = N * (radians(lon) - LON0)
    return rho * sin(theta), -(RHO0 - rho * cos(theta))


def inside(x, y, ring):
    hit, j = False, len(ring) - 1
    for i, (xi, yi) in enumerate(ring):
        xj, yj = ring[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            hit = not hit
        j = i
    return hit


world = json.load(open(sys.argv[1], encoding="utf8"))
canada = next(f for f in world["features"] if f["properties"]["ADMIN"] == "Canada")
polys = [[[project(min(lon, -50), min(lat, 83.5)) for lon, lat in ring] for ring in poly]
         for poly in canada["geometry"]["coordinates"]]
xs = [p[0] for poly in polys for p in poly[0]]
ys = [p[1] for poly in polys for p in poly[0]]
k = WIDTH / (max(xs) - min(xs))
place = lambda p: ((p[0] - min(xs)) * k, (p[1] - min(ys)) * k)
polys = [[[place(p) for p in ring] for ring in poly] for poly in polys]
height = (max(ys) - min(ys)) * k

dots, row, y = [], 0, STEP / 2
while y < height:
    x = STEP / 2 + (STEP / 2 if row % 2 else 0)
    while x < WIDTH:
        if any(inside(x, y, p[0]) and not any(inside(x, y, h) for h in p[1:]) for p in polys):
            dots.append([round(x), round(y)])
        x += STEP
    y += STEP * 0.87
    row += 1

cities = [{"name": n, "x": round(place(project(lon, lat))[0]), "y": round(place(project(lon, lat))[1])}
          for n, (lat, lon) in CITIES.items()]
json.dump({"width": WIDTH, "height": round(height), "dots": dots, "cities": cities},
          open("src/data/canada.json", "w"), separators=(",", ":"))
print(len(dots), "dots", round(height), cities)
