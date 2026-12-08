I created this pages so quickly asking ChatGPT raw html/css/js code first, because I needed my business cards once but couldn't get them printed in time.
<br>
(introduced a JS library for the grid layout later https://github.com/manumorante/mm-masonry)

You can see the website pages below

https://notonza.dev/<br>
https://notonza.dev/qr.html

## Shared page shell

The home page (`index.html`) is the canonical source for the shared header,
preferences, desktop contact link, mobile ELSEWHERE navigation, EXTERNAL footer
and their asset references. The QR page (`qr.html`) and privacy policy
(`privacy.html`) retain their own content and use the same shared CSS and
JavaScript. Their marked shell regions are synchronized as
static HTML; no runtime fetch or build step is required to serve either page.

After changing shared markup or asset versions on the home page:

```sh
python3 scripts/sync-qr-shell.py
python3 scripts/sync-qr-shell.py --check
```

Commit the updated QR and privacy pages with the home-page change.

## Copyright and license

The website source is publicly viewable, but its original materials are not released under an open-source license.
Original illustrations (including the published WebP versions), designs,
text and source code are subject to [LICENSE.md](LICENSE.md). Third-party
materials remain subject to their own terms; see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
