# Contact mail artwork

The desktop contact link uses the public address printed on the existing business card. The current trial uses the original single-color Bootstrap Icons SVG paths. Both marks use the existing theme accent token, except Gofun, which uses a slightly lighter ink-like color (#354b50) for a deeper contact mark without changing the shared accent. The envelope uses a 25px SVG box and is optically raised 1px within its target; the plane uses a 23px SVG box. Both widths are reduced further only if the rail is narrower. The contact rests 12px above its previous viewport-bottom position on the ELSEWHERE axis until the EXTERNAL X link's center plus a 2px downward optical offset reaches that height, then follows that offset as the link moves into view. It never interpolates over the whole scroll range. When the desktop contact is visible, the footer rule's left endpoint stays fixed and the EXTERNAL label and social marks move together so the X-to-contact center spacing is 1px greater than the Facebook-to-X center spacing (normally 58px, yielding 59px to contact). The extension can be negative in narrower windows; mobile and unavailable-rail layouts retain the original footer geometry. Short viewports prioritize avoiding overlap with the rail. Mobile remains deferred.

## Bootstrap Icons

- [Envelope Fill](https://icons.getbootstrap.com/icons/envelope-fill/): unmodified upstream compound path.
- [Send Fill](https://icons.getbootstrap.com/icons/send-fill/): unmodified upstream compound path.

Copyright (c) 2019-2024 The Bootstrap Authors. MIT License. The complete upstream notice is retained in [bootstrap-icons-license.txt](bootstrap-icons-license.txt). Only the two SVGs are used; no icon library or font is loaded.

## Earlier artwork trial

The original PNG files remain in the draft history and working tree, but are not loaded by the current SVG implementation:

- `image/contact-envelope.png`: https://owl-stock.work/icon-color-00319/
- `image/contact-paper-plane.png`: https://owl-stock.work/icon-color-00318/

Copyright © OWL STOCK. The original assets are governed by the [OWL STOCK terms](https://owl-stock.work/about/), not any general license for this repository. Commercial use and modification are permitted within the terms; copyright remains with OWL STOCK. Redistribution or sale of the material itself as content or merchandise is prohibited. Public source-repository inclusion has not been expressly confirmed. This notice does not grant redistribution rights. Resolve retention and publication before final release.

## Validation

Check the desktop rail and footer alignment, short/resized windows, all five themes, keyboard focus, hover, reduced motion and mail-client dispatch. No browser regression testing has yet been completed.
