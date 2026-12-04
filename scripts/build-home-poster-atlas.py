"""Rebuild the decorative home wall after changing the local poster inventory."""
import re
from pathlib import Path

from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
inventory = (root / "collections/accueil-ma-art.js").read_text(encoding="utf-8")
paths = re.findall(r'"(assets/affiches-accueil/[a-f0-9]{24}\.jpg)"', inventory)
if len(paths) != 45 or len(set(paths)) != 45:
    raise ValueError("Le mur attend 45 affiches locales distinctes")

width, height = 180, 270
atlas = Image.new("RGB", (9 * width, 5 * height))
for index, path in enumerate(paths):
    with Image.open(root / path) as image:
        poster = ImageOps.fit(image.convert("RGB"), (width, height), method=Image.Resampling.LANCZOS)
    atlas.paste(poster, (index % 9 * width, index // 9 * height))
atlas.save(root / "assets/affiches-mosaique.webp", quality=84, method=6)
