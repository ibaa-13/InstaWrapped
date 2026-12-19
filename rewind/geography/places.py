"""Collect one location per publication. Never use login or profile locations."""
from collections import defaultdict
from functools import lru_cache
import json
from pathlib import Path
from math import floor, cos, radians, sin


def location(item):
    if isinstance(item, list):
        for child in item:
            if point := location(child):
                return point
    if not isinstance(item, dict):
        return None
    lat, lon = item.get("latitude"), item.get("longitude")
    if lat is not None and lon is not None and not isinstance(lat, bool) and not isinstance(lon, bool):
        try:
            lat, lon = float(lat), float(lon)
            if -90 <= lat <= 90 and -180 <= lon <= 180 and (lat or lon):
                return lat, lon
        except (TypeError, ValueError, OverflowError):
            pass
    for key in ("media", "media_metadata", "photo_metadata", "video_metadata",
                "exif_data", "location", "label_values"):
        if key in item and (point := location(item[key])):
            return point
    return None


def separation(first, second):
    """Haversine comparison across the antimeridian as well as near the poles."""
    a, b = map(radians, first)
    c, d = map(radians, second)
    return sin((a-c)/2)**2 + cos(a)*cos(c)*sin((b-d)/2)**2


def radius(km):
    return sin(km / (2*6371))**2


@lru_cache(maxsize=1)
def gazetteer():
    # Bucket by latitude so lookups work across the date line.
    cities, borders = defaultdict(list), defaultdict(list)
    here = Path(__file__).parent
    for line in (here / "cities.tsv").read_text("utf8").splitlines():
        lat, lon, code, name = line.split("\t")
        cities[floor(float(lat))].append(((float(lat), float(lon)), code, name))
    for code, ring in json.loads((here / "world.json").read_text("utf8")):
        xs, ys = zip(*ring)
        for band in range(floor(min(ys)), floor(max(ys))+1):
            borders[band].append((min(xs), max(xs), code, ring))
    return cities, borders


def identify(point):
    lat, lon = point
    cities, borders = gazetteer()
    band = floor(lat)
    # Test smaller polygons first for enclaves. Fall back to a nearby city
    # for small islands and coastal points outside the simplified outlines.
    country = ""
    for left, right, code, ring in sorted(borders[band], key=lambda r: r[1]-r[0]):
        if not left <= lon <= right:
            continue
        hits = sum((y > lat) != (v > lat) and lon < x+(u-x)*(lat-y)/(v-y)
                   for (x, y), (u, v) in zip(ring, ring[1:]))
        if hits % 2:
            country = code
            break
    distance, code, name = min(
        ((separation(point, city), cc, name) for k in range(band-1, band+2)
         for city, cc, name in cities[k] if not country or cc == country),
        default=(1, "", ""))
    return (name, code) if distance <= radius(35) else ("", country)


def map_summary(locations):
    if len(locations) < 4:
        return None
    areas = []
    for _, point in sorted(locations):
        if not any(separation(point, area) < radius(50) for area in areas):
            areas.append(point)
    if len(areas) < 3:
        return None
    # Keep only coarse first appearances, without timestamps or exact coordinates.
    names = {point: identify(point) for point in {p for _, p in locations}}
    countries = {code for _, code in names.values() if code}
    return {"total": len(locations), "areas": [[round(x, 1) for x in p] for p in areas],
            "labels": [names[p] for p in areas], "countries": len(countries),
            "partial": any(not code for _, code in names.values())}
