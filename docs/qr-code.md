# QR artwork

The QR page uses an inline SVG derived from the QR matrix for
`https://notonza.dev/` (version 3, error correction H; generated with Python
qrcode). No image-generation output is used as the encoded data.

The transparent viewBox includes a four-module quiet zone on all sides.
The data modules are rounded rectangles; timing, format and alignment
modules retain their square geometry. The three finder rings have a rounded
outer outline and two-tone centers. Sparse data modules use the accent color.
The QR SVG is displayed at up to 280px wide. The signature の is a 36px-wide vector trace of the approved reference artwork, outside the quiet zone with 16px additional spacing. Its fill follows the theme accent; Gofun uses the softer #b85f54 accent for both the QR and signature.

On fine-pointer devices, hover or keyboard focus lifts the QR artwork by 2px
and reduces its opacity to 0.96 over 230ms, matching the existing signature
lift without fading the signature or moving the link hit area. Reduced motion
removes the QR movement and transition. The slight hover contrast change
has not been scan-tested.

The five theme palettes are defined in css/qr.css. Dark themes use inverted
polarity to keep the background transparent. Some readers do not support
inverted QR; switch to a light theme if scanning fails.

Validation: ZBar decoded equivalent rasterized SVG geometry at 222, 272, 296,
300, 320, 333 and 370px in all five palettes; the two dark palettes were
explicitly inverted before decoding. OpenCV also decoded the light geometry
at several tested sizes, but not all. This is not an actual phone-camera or
browser test. Retain the quiet zone and re-test after future visual changes.

After the palette and size adjustment, ZBar decoded equivalent geometry at
280px for all three light palettes directly, and for both dark palettes after
inversion. The physical-camera check remains open.
