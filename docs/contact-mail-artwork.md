# Contact mail artwork — draft preview

The desktop contact link uses the public email address printed on the site's existing business card. Its two image states are provided by OWL STOCK:

- Envelope: https://owl-stock.work/icon-color-00319/
- Paper plane: https://owl-stock.work/icon-color-00318/
- Terms: https://owl-stock.work/about/

The site permits commercial use and editing under its terms; it prohibits redistribution or sale of the material itself as content or merchandise. Copyright remains with OWL STOCK. Whether committing the original files to a public source repository is permitted has not been confirmed. Do not publish the original files in Git until that boundary is resolved.

For the local trial, download the transparent PNG versions directly from the respective material pages and place them, unchanged, at:

```
image/contact-envelope.png
image/contact-paper-plane.png
```

No conversion, recoloring, cropping, or background is required. Leave the files untracked until the publication decision. The HTML includes simple monochrome fallback marks so the link and scroll behavior can be tested before those files are present. The fallbacks are not the selected artwork.

Mobile placement is intentionally deferred. The draft uses the existing desktop rail's display conditions and measures its X-link center and the footer X-link center rather than copying their offsets. Test scroll at top, middle and bottom, both scroll directions, resized/short windows, language changes, all five themes, keyboard focus, reduced motion, and mail client dispatch before release.
