# Contact mail artwork

The desktop contact link uses the public address printed on the existing business card. The current trial uses a two-color Envelope Fill and a custom three-face paper-plane SVG with enlarged wings. The envelope retains the Bootstrap outline, transparent seams, 25px SVG box and no vertical optical offset. Both marks are optically shifted 0.5px to the right within the unchanged contact target. The plane uses the selected comparison paths: rounded outer wing corners and a transparent gap separating the left wing from the fold and right wing through the nose. The gap is formed by the path geometry, not an overlaid stroke or mask. The selected base-order palettes are Gofun B2, Sakura B1, Seiji B2, Aitetsu B1 and Sumi B0. The envelope reuses exactly two of the three plane palette colors: the fold and right wing for light themes, the right and left wings for dark themes (main face and bottom panel, respectively). The central fold uses comparison shape B, extending its lower tip by two viewBox units. The plane uses a 32.5px SVG box; both marks remain clamped to the available rail width. The contact rests 12px above its previous viewport-bottom position on the ELSEWHERE axis until the EXTERNAL X link's center plus a 3px downward optical offset reaches that height, then follows that offset as the link moves into view. It never interpolates over the whole scroll range. When the desktop contact is visible, the footer rule's left endpoint stays fixed and the EXTERNAL label and social marks move together so the X-to-contact center spacing is 1px greater than the Facebook-to-X center spacing (normally 58px, yielding 59px to contact). The extension can be negative in narrower windows; mobile and unavailable-rail layouts retain the original footer geometry. Short viewports prioritize avoiding overlap with the rail. Mobile remains deferred.

## Bootstrap Icons

- [Envelope Fill](https://icons.getbootstrap.com/icons/envelope-fill/): original silhouette and seams, separated bottom panel for two-color treatment.
- [Send Fill](https://icons.getbootstrap.com/icons/send-fill/): design reference for the custom three-face silhouette and transparent crease.

Copyright (c) 2019-2024 The Bootstrap Authors. MIT License. The complete upstream notice is retained in [bootstrap-icons-license.txt](bootstrap-icons-license.txt). Only the two SVGs are used; no icon library or font is loaded.

## Earlier artwork trial

The original PNG files remain in the draft history and working tree, but are not loaded by the current SVG implementation:

- `image/contact-envelope.png`: https://owl-stock.work/icon-color-00319/
- `image/contact-paper-plane.png`: https://owl-stock.work/icon-color-00318/

Copyright © OWL STOCK. The original assets are governed by the [OWL STOCK terms](https://owl-stock.work/about/), not any general license for this repository. Commercial use and modification are permitted within the terms; copyright remains with OWL STOCK. Redistribution or sale of the material itself as content or merchandise is prohibited. Public source-repository inclusion has not been expressly confirmed. This notice does not grant redistribution rights. Resolve retention and publication before final release.

## Validation

Check the desktop rail and footer alignment, short/resized windows, all five themes, keyboard focus, hover, reduced motion and mail-client dispatch. No browser regression testing has yet been completed.
