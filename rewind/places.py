"""Collect one location per publication. Never use login or profile locations."""
from math import cos, radians, sin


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


def nearby(first, second):
    """Haversine comparison across the antimeridian as well as near the poles."""
    a, b = map(radians, first)
    c, d = map(radians, second)
    return sin((a-c)/2)**2 + cos(a)*cos(c)*sin((b-d)/2)**2 < sin(50 / (2*6371))**2


def map_summary(locations):
    if len(locations) < 4:
        return None
    areas = []
    for _, point in sorted(locations):
        if not any(nearby(point, area) for area in areas):
            areas.append(point)
    if len(areas) < 3:
        return None
    # Keep only coarse first appearances, without timestamps or exact coordinates.
    return {"total": len(locations), "areas": [[round(x, 1) for x in p] for p in areas]}
