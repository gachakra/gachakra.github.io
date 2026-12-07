# Contact mail artwork

The desktop contact link uses the public address printed on the existing business card. The current trial uses three-color SVG adaptations of Bootstrap Icons, with an explicit palette for each of the five page themes. The contact is fixed in the viewport on the ELSEWHERE axis at the footer alignment when space permits; it no longer follows scroll progress. Mobile remains deferred.

## Bootstrap Icons

- [Envelope Fill](https://icons.getbootstrap.com/icons/envelope-fill/): original silhouette and negative spaces; separate the compound path into three color roles.
- [Send Fill](https://icons.getbootstrap.com/icons/send-fill/): original silhouette and cutout, with three clipped color regions.

Copyright (c) 2019-2024 The Bootstrap Authors. MIT License. The complete upstream notice is retained in [bootstrap-icons-license.txt](bootstrap-icons-license.txt). Only the two SVGs are used; no icon library or font is loaded.

## Earlier artwork trial

The original PNG files remain in the draft history and working tree, but are not loaded by the current SVG implementation:

- `image/contact-envelope.png`: https://owl-stock.work/icon-color-00319/
- `image/contact-paper-plane.png`: https://owl-stock.work/icon-color-00318/

Copyright © OWL STOCK. The original assets are governed by the [OWL STOCK terms](https://owl-stock.work/about/), not any general license for this repository. Commercial use and modification are permitted within the terms; copyright remains with OWL STOCK. Redistribution or sale of the material itself as content or merchandise is prohibited. Public source-repository inclusion has not been expressly confirmed. This notice does not grant redistribution rights. Resolve retention and publication before final release.

## Validation

Check the desktop rail and footer alignment, short/resized windows, all five themes, keyboard focus, hover, reduced motion and mail-client dispatch. No browser regression testing has yet been completed.
