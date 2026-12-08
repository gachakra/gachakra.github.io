#!/usr/bin/env python3
"""Generate artwork WebP variants and update the four gallery image tags.

Run manually with source PNGs stored outside the public site checkout.
Original PNG files are never modified or copied into the site. A failed
validation stops before writing HTML. Review and commit only generated files.
"""

import argparse
from io import BytesIO
from pathlib import Path
import re

from PIL import Image, features

ROOT = Path(__file__).resolve().parents[1]
ARTWORK = {
    "HITUJI": "Sheep illustration",
    "SARU": "Monkey illustration",
    "USAGI": "Rabbit illustration",
    "TATSU": "Dragon illustration",
}


def encode_lossless(image, icc_profile):
    output = BytesIO()
    options = dict(lossless=True, quality=100, method=6, exact=True)
    if icc_profile:
        options["icc_profile"] = icc_profile
    image.save(output, format="WEBP", **options)
    data = output.getvalue()
    with Image.open(BytesIO(data)) as decoded:
        assert decoded.size == image.size, "Dimensions changed"
        assert decoded.convert("RGBA").tobytes() == image.convert("RGBA").tobytes(), "Pixel mismatch"
        assert decoded.info.get("icc_profile") == icc_profile, "ICC profile changed"
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, required=True, help="Private directory outside the site checkout containing the original PNGs")
    parser.add_argument("--width", type=int, default=1500, help="Maximum width of the resized candidate in pixels")
    args = parser.parse_args()
    if args.width <= 0:
        parser.error("--width must be positive")
    source_dir = args.source_dir.expanduser().resolve()
    if not source_dir.is_dir() or source_dir.is_relative_to(ROOT):
        parser.error("--source-dir must be an existing directory outside the site checkout")
    for name in ARTWORK:
        original = (source_dir / f"{name}.png").resolve()
        if not original.is_file() or original.is_relative_to(ROOT):
            parser.error(f"{name}.png must exist outside the site checkout")
    if not features.check("webp"):
        raise RuntimeError("Pillow must include WebP support")
    index = ROOT / "index.html"
    html = index.read_text(encoding="utf-8")
    outputs = {}
    unused_previews = []
    totals = [0, 0, 0]
    print(f'{"Image":<10} {"Original":>12} {"Full WebP":>12} {"List WebP":>12}  Dimensions')
    for name, alt in ARTWORK.items():
        original = source_dir / f"{name}.png"
        with Image.open(original) as source:
            # WebP stores 8-bit pixels. Do not silently quantize higher bit depth.
            if source.mode not in ("1", "L", "LA", "P", "RGB", "RGBA"):
                raise ValueError(f"{name}: unsupported source mode {source.mode}")
            if getattr(source, "n_frames", 1) != 1:
                raise ValueError(f"{name}: animated source is unsupported")
            if source.getexif().get(274, 1) != 1:
                raise ValueError(f"{name}: nonstandard EXIF orientation")
            profile = source.info.get("icc_profile")
            # Preserve embedded color profiles. Reject explicit gamma/chromaticity
            # without an ICC or sRGB declaration rather than silently changing color.
            if not profile and "srgb" not in source.info and (
                "gamma" in source.info or "chromaticity" in source.info
            ):
                raise ValueError(f"{name}: inspect PNG color metadata before conversion")
            rgba = source.convert("RGBA")
        full = encode_lossless(rgba, profile)
        preview = rgba.copy()
        if preview.width > args.width:
            height = max(1, round(preview.height * args.width / preview.width))
            preview = preview.resize((args.width, height), Image.Resampling.LANCZOS)
        small = full if preview.size == rgba.size else encode_lossless(preview, profile)
        full_path = f"image/{name}-full.webp"
        preview_path = f"image/{name}-preview.webp"
        outputs[ROOT / full_path] = full
        # Resampling can introduce colors that compress poorly. Prefer the
        # original resolution whenever it is no larger than the resized variant.
        if len(full) <= len(small):
            preview = rgba
            small = full
            selected_path = full_path
            full_attribute = ""
            unused_previews.append(ROOT / preview_path)
        else:
            selected_path = preview_path
            full_attribute = f'data-full-src="{full_path}" '
            outputs[ROOT / preview_path] = small
        tag = (
            f'<img class="mm-columns__img zoomable" src="{selected_path}" '
            f'{full_attribute}width="{preview.width}" height="{preview.height}" '
            f'decoding="async" alt="{alt}"/>'
        )
        pattern = rf'<img class="mm-columns__img zoomable" src="image/{name}(?:\.png|-(?:preview|full)\.webp)"[^>]*>'
        html, count = re.subn(pattern, lambda _: tag, html)
        if count != 1:
            raise ValueError(f"{name}: expected one gallery image tag, found {count}")
        sizes = (original.stat().st_size, len(full), len(small))
        totals = [a + b for a, b in zip(totals, sizes)]
        print(f"{name:<10} {sizes[0]:>12,} {sizes[1]:>12,} {sizes[2]:>12,}  {rgba.width}x{rgba.height} -> {preview.width}x{preview.height}  ({selected_path})")
    for path, data in outputs.items():
        path.write_bytes(data)
    index.write_text(html, encoding="utf-8")
    # Only remove obsolete generator-owned preview files after validation
    # and writing the new HTML. Never remove the source PNGs.
    for path in unused_previews:
        path.unlink(missing_ok=True)
    print(f'{"Total":<10} {totals[0]:>12,} {totals[1]:>12,} {totals[2]:>12,}')
    print("Validated lossless RGBA pixels and ICC profiles; original PNGs untouched.")
    print("Inspect the generated images and page locally before committing them.")


if __name__ == "__main__":
    main()
