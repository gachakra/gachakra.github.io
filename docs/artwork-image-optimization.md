# Artwork image optimization

The React gallery uses generated WebP files under `public/image/artworks/`.
The original PNGs are no longer tracked in the current site tree. Keep
HITUJI.png, SARU.png, USAGI.png and TATSU.png in a separate local source
directory outside this repository, and pass that directory explicitly
to the generator. Original PNGs are never modified. Earlier public Git
revisions still contain the PNGs. Never put originals in public/ or
serve them from any local document root.

During migration, the old root HTML and image/ tree remain an unchanged
reference. The generator now updates only the React gallery manifest
(`src/content/artworks/artworks.ts`) and its published WebP files.

## Generate and inspect locally

From the repository root:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install 'Pillow>=11.0'
.venv/bin/python scripts/optimize-artwork.py --source-dir /path/to/originals --width 1500
npm run build
python3 -m http.server 8081 --bind 127.0.0.1 --directory out
```

Open http://127.0.0.1:8081/. On macOS, use a LAN-only server binding
(`--bind 0.0.0.0`) and the Mac's local IP for testing on a phone on
the same trusted Wi-Fi network. Stop the server after testing.

The generator prints byte counts for the PNGs, original-resolution
lossless WebPs, and selected list WebPs. The list uses the smaller
encoded file; ties prefer the original resolution. A resized candidate
may be larger because resampling creates new colors. When the full
variant wins, the same asset serves both list and zoom without an
extra full-image request. Only resized winners get a separate preview
file and fullSrc manifest property (rendered as data-full-src). The generator validates the expected catalog and manifest shape, and removes obsolete
generator-owned NAME-preview.webp files after updating the manifest. It validates decoded RGBA
pixel equality and ICC profile equality and rejects unsupported source
modes or ambiguous color metadata. It does not claim pixel equality
between original and resized previews. The manifest records intrinsic dimensions and descriptive alt text for the gallery. List images are eager loaded; when a separate resized preview is selected,
the full-resolution image is requested only when opened.
If an original is smaller than the requested preview width it is not enlarged.

Try `--width 1200` or another maximum resized-candidate width to compare
if necessary. Original-resolution winners can exceed that width.
Inspect original-size variants, preview visual quality at mobile/desktop
DPR, total network transfer, layout stability, opening/closing an image
before the full image loads, and the existing business-card zoom behavior.
Check actual image metadata/color appearance; lossless pixel comparison
is not a guarantee of identical color rendering in every browser.
Only commit generated WebPs and the React gallery manifest after evaluation; never commit the original PNGs. Do not merge or deploy changes until the owner accepts the
comparison.
