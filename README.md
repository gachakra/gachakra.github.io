Back in 2023, I quickly put this little website together by asking ChatGPT for some plain HTML, CSS and JavaScript code, because I needed business cards but couldn't get them printed in time.

It's now built with Next.js / React and hosted on GitHub Pages.

Here are the pages:

https://notonza.dev/<br>
https://notonza.dev/qr.html

Business cards are available on a print-it-yourself basis.

## Development

Requires Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:8081/.

## Build

```sh
npm run build
npm run typecheck
```

The static export is generated in `out/`.

To preview the exported website locally, stop the development server and run:

```sh
python3 -m http.server 8081 --bind 127.0.0.1 --directory out
```

## Deployment

GitHub Actions builds and checks the website on pull requests targeting `develop` or `main` and on pushes to `develop`. The Pages workflow deploys only the static export in `out/` from `main`.

See [Next.js migration](docs/react-migration.md) for deployment details and [React interactions](docs/react-interactions.md) for a walkthrough of the UI code in Japanese.

## Copyright and license

The website source is publicly viewable, but its original materials are not released under an open-source license.
Original illustrations (including the published WebP versions), designs,
text and source code are subject to [LICENSE.md](LICENSE.md). Third-party
materials remain subject to their own terms; see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
