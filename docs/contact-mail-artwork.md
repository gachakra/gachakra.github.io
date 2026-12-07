# Contact mail artwork

The desktop contact link uses the public address printed on the existing business card. The current trial uses a two-color Envelope Fill and the B3 custom three-face paper-plane SVG. The envelope retains the Bootstrap outline and transparent seams; only the bottom panel receives a separate color. The plane has expanded right-wing geometry and a constant-width 0.9-unit transparent crease, cut out with a luminance mask and stopping short of the nose. Theme-specific wing and fold colors are shared with the envelope: light themes use the fold color for its main face and dark themes use the lighter right-wing color for visibility; the bottom panel always uses the left-wing color. The envelope remains a 25px SVG box, optically raised 1px within its target; the plane uses a 30px SVG box. Widths are clamped to the available rail width. The contact rests 12px above its previous viewport-bottom position on the ELSEWHERE axis until the EXTERNAL X link's center plus a 3px downward optical offset reaches that height, then follows that offset as the link moves into view. It never interpolates over the whole scroll range. When the desktop contact is visible, the footer rule's left endpoint stays fixed and the EXTERNAL label and social marks move together so the X-to-contact center spacing is 1px greater than the Facebook-to-X center spacing (normally 58px, yielding 59px to contact). The extension can be negative in narrower windows; mobile and unavailable-rail layouts retain the original footer geometry. Short viewports prioritize avoiding overlap with the rail. Mobile remains deferred.

## Bootstrap Icons

- [Envelope Fill](https://icons.getbootstrap.com/icons/envelope-fill/): original silhouette and seams, separated bottom panel for two-color treatment.
- [Send Fill](https://icons.getbootstrap.com/icons/send-fill/): design reference for the custom B3 three-face silhouette and transparent crease.

Copyright (c) 2019-2024 The Bootstrap Authors. MIT License. The complete upstream notice is retained in [bootstrap-icons-license.txt](bootstrap-icons-license.txt). Only the two SVGs are used; no icon library or font is loaded.

## Earlier artwork trial

The original PNG files remain in the draft history and working tree, but are not loaded by the current SVG implementation:

- `image/contact-envelope.png`: https://owl-stock.work/icon-color-00319/
- `image/contact-paper-plane.png`: https://owl-stock.work/icon-color-00318/

Copyright © OWL STOCK. The original assets are governed by the [OWL STOCK terms](https://owl-stock.work/about/), not any general license for this repository. Commercial use and modification are permitted within the terms; copyright remains with OWL STOCK. Redistribution or sale of the material itself as content or merchandise is prohibited. Public source-repository inclusion has not been expressly confirmed. This notice does not grant redistribution rights. Resolve retention and publication before final release.

## Validation

Check the desktop rail and footer alignment, short/resized windows, all five themes, keyboard focus, hover, reduced motion and mail-client dispatch. No browser regression testing has yet been completed.
