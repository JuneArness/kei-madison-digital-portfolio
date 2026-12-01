#!/usr/bin/env python3
"""
Kei Madison | tools/prep_photos.py
Gets a folder of Kei's photos ready for the website.
Built by SAP Development Solutions, LLC.

    pip install Pillow
    python tools/prep_photos.py  path/to/photos  [output-folder]

For every JPG, PNG, WebP (and HEIC, if pillow-heif is installed) it:
  1. Turns the photo the right way up (phones save it sideways and flag it).
  2. Removes hidden data, including GPS location. Important for photos of kids.
  3. Saves a 1600px version and a 720px "-sm" version as compressed JPGs.
  4. Writes photos.csv listing each file with empty title / caption / alt / credit
     columns, so Kei can fill them in before the photos go into Admin > Photos.

The originals are never changed.
"""
import csv
import re
import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("This tool needs Pillow. Install it with:  pip install Pillow")

try:  # optional: iPhone HEIC photos
    from pillow_heif import register_heif_opener
    register_heif_opener()
except ImportError:
    pass

SIZES = {"": 1600, "-sm": 720}
TYPES = {".jpg", ".jpeg", ".png", ".webp", ".heic"}


def safe_name(name):
    """lowercase-words-with-dashes, safe for web addresses and the database rules."""
    stem = re.sub(r"[^a-z0-9]+", "-", Path(name).stem.lower()).strip("-")
    return (stem or "photo")[:60]


def prep(src, out_dir):
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)          # fix rotation
        if im.mode != "RGB":
            im = im.convert("RGB")                # drop transparency, CMYK, etc.
        clean = Image.frombytes("RGB", im.size, im.tobytes())   # pixels only: no EXIF / GPS carried over
        name, made = safe_name(src.name), []
        for suffix, longest in SIZES.items():
            copy = clean.copy()
            copy.thumbnail((longest, longest), Image.LANCZOS)
            dest = out_dir / f"{name}{suffix}.jpg"
            copy.save(dest, "JPEG", quality=84, optimize=True, progressive=True)
            made.append(dest)
        return made, clean.size


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src_dir = Path(sys.argv[1]).expanduser()
    out_dir = Path(sys.argv[2]).expanduser() if len(sys.argv) > 2 else src_dir / "web-ready"
    if not src_dir.is_dir():
        sys.exit(f"Not a folder: {src_dir}")
    out_dir.mkdir(parents=True, exist_ok=True)

    photos = sorted(p for p in src_dir.iterdir() if p.suffix.lower() in TYPES)
    if not photos:
        sys.exit("No JPG, PNG, WebP or HEIC photos found in that folder.")

    rows = []
    for p in photos:
        try:
            made, size = prep(p, out_dir)
        except Exception as e:  # one bad file shouldn't stop the rest
            print(f"SKIPPED  {p.name}: {e}")
            continue
        print(f"OK       {p.name}  ->  {made[0].name} ({size[0]}x{size[1]} original)")
        rows.append({"file": made[0].name, "title": "", "caption": "", "alt": "", "credit": "", "kei_owns_or_has_permission": ""})

    with (out_dir / "photos.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()) if rows else ["file"])
        w.writeheader()
        w.writerows(rows)
    print(f"\n{len(rows)} photos ready in {out_dir}. Fill in photos.csv, then upload them in Admin > Photos.")


if __name__ == "__main__":
    main()
