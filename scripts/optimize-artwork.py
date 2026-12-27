#!/usr/bin/env python3
"""Generate artwork WebP variants and update the React gallery manifest.

Run manually with the four source PNGs in an external source directory.
Original PNGs are never modified. A failed validation stops before writing
output files or the manifest. Review and commit only generated files.
"""

import argparse
from io import BytesIO
from pathlib import Path
import json

from PIL import Image, features

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
ARTWORK_DIR = PUBLIC / "image" / "artworks"
MANIFEST = ROOT / "src" / "content" / "artworks" / "artworks.ts"
MANIFEST_DECLARATION = "export const artworks: readonly Artwork[] = "
ARTWORK = {
    "HITUJI": ("sheep", "Kinoto No.8 Sheep Rev"),
    "SARU": ("monkey", "Kanoe No.9 Monkey Dev"),
    "USAGI": ("rabbit", "Mizonoto No.4 Rabbit Arch"),
    "TATSU": ("dragon", "Mizunoe No.5 Dragon Des"),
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
    parser.add_argument("--source-dir", type=Path, required=True, help="Directory outside the repository containing original PNGs")
    parser.add_argument("--width", type=int, default=1500, help="Maximum width of the resized candidate in pixels")
    args = parser.parse_args()
    if args.width <= 0:
        parser.error("--width must be positive")
    if not features.check("webp"):
        raise RuntimeError("Pillow must include WebP support")
    source_dir = args.source_dir.resolve()
    if source_dir.is_relative_to(ROOT):
        parser.error("--source-dir must be outside the repository")
    if not source_dir.is_dir():
        parser.error("--source-dir must be an existing directory")

    # Preserve the TypeScript declaration and reject unexpected manifest entries
    # rather than silently replacing authored content or new artwork metadata.
    manifest = MANIFEST.read_text(encoding="utf-8")
    prefix, marker, body = manifest.partition(MANIFEST_DECLARATION)
    if not marker:
        raise ValueError("Artwork manifest declaration not found")
    existing = json.loads(body)
    if not isinstance(existing, list) or len(existing) != len(ARTWORK):
        raise ValueError("Artwork manifest does not match the generator catalog")
    for item, (name, (artwork_id, alt)) in zip(existing, ARTWORK.items()):
        full_url = f"/image/artworks/{name}-full.webp"
        preview_url = f"/image/artworks/{name}-preview.webp"
        if not isinstance(item, dict) or set(item) - {"id", "src", "width", "height", "alt", "fullSrc"}:
            raise ValueError(f"{name}: unexpected artwork manifest shape")
        if item.get("id") != artwork_id:
            raise ValueError(f"{name}: unexpected artwork ID")
        if item.get("alt") != alt or item.get("src") not in (full_url, preview_url):
            raise ValueError(f"{name}: unexpected artwork manifest entry")
        if item.get("fullSrc") != (full_url if item["src"] == preview_url else None):
            raise ValueError(f"{name}: unexpected full-resolution URL")

    entries = []
    outputs = {}
    unused_previews = []
    totals = [0, 0, 0]
    print(f'{"Image":<10} {"Original":>12} {"Full WebP":>12} {"List WebP":>12}  Dimensions')
    for name, (artwork_id, alt) in ARTWORK.items():
        original = source_dir / f"{name}.png"
        if original.resolve().is_relative_to(ROOT):
            raise ValueError(f"{name}: original must be outside the repository")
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
        full_path = f"/image/artworks/{name}-full.webp"
        preview_path = f"/image/artworks/{name}-preview.webp"
        outputs[ARTWORK_DIR / f"{name}-full.webp"] = full
        # Resampling can introduce colors that compress poorly. Prefer the
        # original resolution whenever it is no larger than the resized variant.
        if len(full) <= len(small):
            preview = rgba
            small = full
            selected_path = full_path
            unused_previews.append(ARTWORK_DIR / f"{name}-preview.webp")
        else:
            selected_path = preview_path
            outputs[ARTWORK_DIR / f"{name}-preview.webp"] = small
        entry = {
            "id": artwork_id,
            "src": selected_path,
            "width": preview.width,
            "height": preview.height,
            "alt": alt,
        }
        if selected_path != full_path:
            entry["fullSrc"] = full_path
        entries.append(entry)
        sizes = (original.stat().st_size, len(full), len(small))
        totals = [a + b for a, b in zip(totals, sizes)]
        print(f"{name:<10} {sizes[0]:>12,} {sizes[1]:>12,} {sizes[2]:>12,}  {rgba.width}x{rgba.height} -> {preview.width}x{preview.height}  ({selected_path})")
    ARTWORK_DIR.mkdir(parents=True, exist_ok=True)
    for path, data in outputs.items():
        path.write_bytes(data)
    MANIFEST.write_text(prefix + marker + json.dumps(entries, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    # Only remove obsolete generator-owned preview files after validation
    # and writing the new manifest. Never remove the source PNGs.
    for path in unused_previews:
        path.unlink(missing_ok=True)
    print(f'{"Total":<10} {totals[0]:>12,} {totals[1]:>12,} {totals[2]:>12,}')
    print("Validated lossless RGBA pixels and ICC profiles; original PNGs untouched.")
    print("Inspect the generated images and page locally before committing them.")


if __name__ == "__main__":
    main()
