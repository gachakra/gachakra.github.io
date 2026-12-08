# Next.js migration

Status: initial migration draft; not ready for release.

## Ownership

- `src/app/`: Next.js convention files and application composition.
- `src/contexts/Notonza/`: website-specific meaning and route contract.
- `src/contexts/Analytics/`: audience measurement, separate from UI.
- `src/content/`: authored content (initially profile, artworks, privacy text and static code samples).
- `src/stores/`: site-wide preferences; Theme is the first React-owned state.
- `src/ui/layouts/`, `components/`, `widgets/`: shared composition, concrete UI regions and independently meaningful interactions. Parts and UI Support will be introduced when concrete responsibilities exist.

No CQ execution framework, repository abstractions, generic hook directory or external state library are introduced.

## Initial migration boundary

The existing root HTML/CSS/JS/image tree remains as a temporary reference and unchanged legacy build during migration. Next pages render React components; the public CSS and assets initially reuse the existing blobs, without image conversion. The Theme switch is React-owned; language, contact, QR, viewer, and gallery interactions temporarily retain the legacy document-lifetime scripts behind a client bootstrap. This bridge requires ordinary full-document anchors, and is not the final lifecycle architecture. Do not add new feature code to the bridge. Replace each legacy interaction with its owning React component/hook and remove the corresponding copied script. Do not maintain the two versions indefinitely.

The existing sample templates and highlighted code previews preserve authored HTML and whitespace; they contain repository-authored content only, not untrusted HTML. Their data/rendering separation can be refined once the interactive sample design is decided.

## Local verification

```sh
npm install
npm run dev
npm run typecheck
npm run build
python3 -m http.server 8081 --bind 127.0.0.1 --directory out
```

Stop the development server before starting the static server on the same port. Next dev serves `/qr` and `/privacy`; static export is intended to serve `/qr.html` and `/privacy.html`, plus the existing `/business-card.html` redirect. Confirm actual output and direct loads before release. Lockfile and build/browser verification are pending. The legacy artwork optimizer still targets the reference HTML and must be adapted to the content manifest/public paths before release; never place original artwork in `public/`.

Pages publishing settings and main remain unchanged. Deployment workflow and rollback are separate approval/release tasks. Verify URL compatibility, original QR matrix, fonts, layouts, five themes, languages, contact, dialog/viewer, reduced motion, keyboard/touch and production-only analytics before promotion. Analytics consent/withdrawal remains unresolved; this migration does not claim legal compliance.
