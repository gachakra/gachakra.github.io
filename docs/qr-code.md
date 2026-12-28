# QR artwork

The QR page uses an inline SVG derived from the QR matrix for
`https://notonza.dev/` (version 3, error correction H; generated with Python
qrcode). No image-generation output is used as the encoded data.

The transparent viewBox includes a four-module quiet zone on all sides.
The data modules are rounded rectangles; timing, format and alignment
modules retain their square geometry. The three finder rings have a rounded
outer outline and two-tone centers. Sparse data modules use the accent color.
The QR SVG is displayed at up to 280px wide. The original 36px-wide の sits alone below the QR code with 16px of extra space beyond the quiet zone. Its fill follows the theme accent; Gofun uses the softer #b85f54 accent for both the QR and signature.

On fine-pointer devices, hover or keyboard focus lifts the QR by 2px and
fades it to opacity 0.84. Each encounter changes the speed, direction and
reach of the marks. Accent dots move a little faster on average. Each finder
ring travels with its centre. The theme sets the overall motion.

- Gofun spreads in all directions.
- Sakura drifts down like petals.
- Seiji sends waves to the left and right.
- Aitetsu spirals around the centre.
- Sumi rises like smoke.

The original SVG moves into viewport space during flight. A square reserves
its grid slot so the link stays put. Some marks travel beyond the screen
while others float close to the original grid. The signature lifts 4px and
stays below the link's square. On release the marks return from their current
positions over 230ms. At rest the animation frame loop stops, the SVG returns
to normal flow and the original matrix, quiet zone and palette remain intact.

When the artwork link takes a visitor home, the page keeps the current
particle offsets in memory. If the browser restores the page from its
back/forward cache, the marks gather from those positions over 960ms.
A restored hover state alone does not restart the drift. A fresh page load
starts with the original matrix. Reduced motion skips the return animation.

On touch devices, pressing the QR, signature or gap starts the same effect.
Releasing restores the artwork without navigation. Movement beyond 10px,
scrolling, a second pointer, cancellation or losing visibility cancels the
press.

The static HTML includes both the artwork link and the home text link.
An inline guard prevents taps on the artwork from navigating while React
hydrates. Mouse and keyboard navigation on desktop and the separate home
text link remain available. Once `QRArtworkLink` binds the input handlers,
it signals `notonza:qr-ready` to remove the guard. Only a fine primary
pointer with hover keeps the artwork link. Touch activation is suppressed
even on hybrid devices.

With scripting disabled the artwork is a native link. To leave that link
usable if hydration fails, the guard also ends on page hide or one second
after the window load event. If hydration takes longer, a tap can follow
the native link until the handlers attach.

Reduced motion keeps the QR still. Scan the resting code. Scanning during
dispersion is unreliable. Check touch gestures and scanning on real devices
as well as in browser emulation.

On the QR page the sticky header has no backdrop, so particles remain
visible behind the lettering up to the top edge. The home page uses the
theme background at 85% opacity. The privacy page keeps an opaque header.
The signature, wordmark and controls retain their own colors and hit areas.

The shared header links to the QR page with の and a 13% rz suffix.
The bounding box of の is approximately 6.5 times the area of the initial N on desktop.
On desktop the 32px wordmark scales to 31px around the left edge of the N at its baseline. On wide desktops the centre of the first o in Notonza aligns with the O in Open Source Libraries. The title shifts right on narrower desktops to preserve room for the signature. The profile columns still follow the final a and 會.
At widths up to 768px, the heading box sits at the header's 12px right inset for both mouse and touch. Its left edge stays clear of the の link so the centre of the mark opens the QR page even at the top of the page.
On coarse-pointer screens up to 480px wide, the 23px lettering and its reading scale together to 24px around the top right. As the header sticks, 5px remain above the reading. Other narrow layouts use 24px lettering. On wider touch-first screens, the N remains above the right half of the E in EN. Touch targets retain at least 44px of height. The touch signature is still 45.7px wide.
On desktop the mark descends gently from the first scroll. As the sheep enters the viewport from below, the mark accelerates along the gallery's left edge and settles 5px above the envelope centre, over the full EXTERNAL rule.
When the left margin is narrow, the QR link shifts left and scales down just enough to clear the project text. The vertical timing stays the same.

On narrow or touch-first layouts the drawing settles 4px lower within the link over the first 12px of scrolling. The mark and its QR link pass behind the preference controls on two trips.
In a narrow desktop window, the mark slides left as it reaches the upper left corner of EN. On touch screens the card and social links still determine the shift. The background behind JP lets 15% of the stroke show through. Both language buttons keep their original hit areas.

- The first follows the left margin of the cards and social links. The approaching About Me heading turns the mark back up. The link stays at least 4px above the heading while moving, with extra space below the visible stroke. The mark stays home through the profile and projects.
- The second begins when the sheep reaches the header. The link stays at least 16px above the bottom edge and returns before About This Website.

The small viewport height limits the descent and the large viewport height determines the end of the scroll range, keeping the path stable as browser controls appear and disappear. Browsers without registered CSS lengths fall back to the current viewport. Both directions follow the same scroll positions. Keyboard focus brings the mobile link back to the header. Pages without these sections skip the trips, and reduced motion disables all scroll effects on the mark.

The five theme palettes are defined in public/css/qr.css. Dark themes use inverted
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
