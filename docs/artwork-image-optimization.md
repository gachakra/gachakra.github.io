# Artwork image optimization experiment

This branch is a local verification candidate, not a production release.
The source PNGs remain untouched. Before generation, the page continues
to use the existing PNGs; no references to nonexistent WebP assets are committed.

## Generate and inspect locally

From the repository root:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install 'Pillow>=11.0'
.venv/bin/python scripts/optimize-artwork.py --width 1500
python3 -m http.server 8081 --bind 127.0.0.1
```

Open http://127.0.0.1:8081/. On macOS, use a LAN-only server binding
(`--bind 0.0.0.0`) and the Mac's local IP for testing on a phone on
the same trusted Wi-Fi network. Stop the server after testing.

The generator prints byte counts for the PNGs, original-resolution
lossless WebPs, and preview lossless WebPs. It validates decoded RGBA
pixel equality and ICC profile equality and rejects unsupported source
modes or ambiguous color metadata. It does not claim pixel equality
between original and resized previews. Generated image tags include
intrinsic dimensions and descriptive alt text. The previews are eager
loaded; full-resolution images are requested only when opened.
If an original is smaller than the requested preview width it is not enlarged.

Try `--width 1200` or another maximum width to compare if necessary.
Inspect original-size variants, preview visual quality at mobile/desktop
DPR, total network transfer, layout stability, opening/closing an image
before the full image loads, and the existing business-card zoom behavior.
Check actual image metadata/color appearance; lossless pixel comparison
is not a guarantee of identical color rendering in every browser.
Only commit generated WebPs and HTML after evaluation; keep originals.
Do not merge or deploy until the owner accepts the comparison.
