"""Optimize built public images and rewrite references in generated assets.

Usage: python scripts/optimize-images.py [dist]
Requires Pillow. Originals in public/ are not modified.
"""
import re
import sys
from pathlib import Path
from PIL import Image, ImageOps

root = Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
image_dir = root / "images"
if not image_dir.is_dir():
    raise SystemExit(f"Image directory not found: {image_dir}")

extensions = {".png", ".jpg", ".jpeg", ".bmp", ".tif", ".tiff"}
# Apple touch icons require broad PNG compatibility. Keep the original icon.
keep = {"isotipo.png"}
mapping = {}
original_bytes = 0
optimized_bytes = 0
converted = []

for source in sorted(image_dir.rglob("*")):
    if not source.is_file() or source.suffix.lower() not in extensions:
        continue
    target = source.with_suffix(".webp")
    if target.exists():
        raise SystemExit(f"WebP name collision: {target}")
    if source.name in mapping:
        raise SystemExit(f"Duplicate image name: {source.name}")
    with Image.open(source) as img:
        img = ImageOps.exif_transpose(img)
        if getattr(img, "is_animated", False):
            raise SystemExit(f"Animated source requires manual review: {source}")
        has_alpha = "A" in img.getbands() or "transparency" in img.info
        mode = "RGBA" if has_alpha else "RGB"
        # Preserve transparent artwork without lossy color changes.
        img.convert(mode).save(target, "WEBP", quality=88, method=6, lossless=has_alpha)
        with Image.open(target) as check:
            check.load()
            if check.size != img.size or check.format != "WEBP":
                raise SystemExit(f"Invalid conversion: {target}")
    # Already well-compressed images should never become heavier on the site.
    if target.stat().st_size >= source.stat().st_size:
        target.unlink()
        print(f"Retained smaller original: {source.name}")
        continue
    mapping[source.name] = target.name
    converted.append(source)
    original_bytes += source.stat().st_size
    optimized_bytes += target.stat().st_size

if mapping:
    # Vite bundles image names both as full URLs and as standalone filename strings.
    pattern = re.compile(r"(?<![\w.\-])(?:" + "|".join(re.escape(k) for k in sorted(mapping, key=len, reverse=True)) + r")(?![\w.\-])")
    for file in root.rglob("*"):
        if not file.is_file() or file.suffix.lower() not in {".html", ".js", ".mjs", ".css", ".json", ".xml", ".txt", ".webmanifest"}:
            continue
        old = file.read_text(encoding="utf-8")
        # Keep original social-preview formats for clients that do not accept WebP,
        # and keep PNG icons in HTML. The runtime site assets use WebP.
        if file.suffix == ".html":
            protected = re.compile(r"<(?:meta|link)\b[^>]*>", re.IGNORECASE)
            def rewrite_tag(match):
                tag = match.group(0)
                if re.search(r'og:image|twitter:image|apple-touch-icon|rel="(?:shortcut )?icon"', tag, re.I):
                    for filename in mapping:
                        if filename in tag:
                            keep.add(filename)
                    return tag
                return pattern.sub(lambda m: mapping[m.group(0)], tag)
            pieces = []
            pos = 0
            for match in protected.finditer(old):
                pieces.append(pattern.sub(lambda m: mapping[m.group(0)], old[pos:match.start()]))
                pieces.append(rewrite_tag(match))
                pos = match.end()
            pieces.append(pattern.sub(lambda m: mapping[m.group(0)], old[pos:]))
            new = "".join(pieces)
        else:
            new = pattern.sub(lambda m: mapping[m.group(0)], old)
        if new != old:
            file.write_text(new, encoding="utf-8")

for source in converted:
    if source.name not in keep:
        source.unlink()

print(f"WebP: {len(converted)} converted; {original_bytes:,} -> {optimized_bytes:,} bytes for optimized versions.")
print("Compatibility originals retained:", ", ".join(sorted(keep)))
