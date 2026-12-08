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

The existing root HTML/CSS/JS/image tree remains as a temporary reference and unchanged legacy build during migration. Next pages render React components; the public CSS and assets initially reuse the existing blobs, without image conversion. The Theme switch and SampleDialog are React-lifecycle-owned; language, contact, QR and artwork viewer interactions temporarily retain the legacy document-lifetime scripts behind a client bootstrap. This bridge requires ordinary full-document anchors, and is not the final lifecycle architecture. Do not add new feature code to the bridge. Replace each legacy interaction with its owning React component/hook and remove the corresponding copied script. Do not maintain the two versions indefinitely.

Published image assets are organized under `public/image/artworks/`, `public/image/business-card/`, and `public/image/brands/`. The unidentified existing `2147f5eb606cba20f0da8292934098dfc68ea68e.png` is retained at its previous location until its purpose is established. The old root image tree is unchanged; existing individual image URLs will change when the React export becomes the production site. The page URLs remain unchanged.

The sample dialog and highlighted code previews preserve authored HTML and whitespace; they contain repository-authored content only, not untrusted HTML. SampleDialog binds its native dialog lifecycle with cleanup and reads the authored sample data directly instead of depending on a separate template DOM.

The Architecture Concept trial shares one authored diagram markup between the preview and dialog. Its three-step CQ flow remains the central process; End-to-End Error Semantics & Traceability and End-to-End Value Semantics are independent cross-cutting principles, based on the Nuxt reference README. The desktop trial places the Error bar to the left of the flow and the Value bar to its right, using equal-width columns with horizontal multiline labels, a 20px column gap, a .35:1:.35 column ratio and a 474px maximum diagram width; narrow and touch-first layouts place them below with horizontal text. The concept preview uses content-driven height so the labels are not constrained by the original fixed aspect ratio. Motion (15.0.1) is introduced only for the two Architecture Research previews. `ArchitectureSamplePreview` is a client component with a scoped `useAnimate` timeline. While visible, the diagram starts visually empty, reveals the three nodes and connecting arrows in order, and reveals both semantics bars together last (1.9 seconds). The Nuxt preview and expanded dialog share an excerpt from the Nuxt README's first UI example (b6130c8b), including both Executions, View Model and Synchronization / Reactions. The script wrapper, Inputs, Dependencies, Actions and all line comments are omitted. The UseCase factories are called directly in the Execution definitions; planId is assumed to be defined outside the excerpt. The remaining code, whitespace and section headings are preserved. The preview includes signals for watch and refresh. The Nuxt preview reveals responsibility-based blocks and highlights visible function names before scrolling to the next readable range. Its relaxed timing uses 0.72s block entrances, 0.42s block staggering, 0.9s signals with 0.6s staggering, a 1.1s reading hold, and 1.05s scroll transitions. The Nuxt preview uses more of its existing card height, with 8px bottom padding, 4px clearance before the expand icon and a 12px bottom fade. Scroll distances are measured from the actual code line height and preview height minus the CSS-defined fade, with one overlapping line where possible. Both previews automatically play while in view. Hover or visible keyboard focus pauses the current timeline and leaving resumes it. Offscreen, hidden-document and open-dialog states also pause; reduced motion restores static content. Each preview automatically plays two cycles on desktop and touch devices, with a two-second interval. A separate native playback button stays at the lower left. The two-bar pause glyph is shown in playback mode; clicking it pauses persistently and switches to the triangular resume glyph. Clicking resume continues from the same playhead and restores the pause glyph. Transient hover, visibility and dialog changes do not clear manual pause. On completion it restores static content and shows circular replay arrows. Manual Replay restores the pause glyph and plays two cycles with the same two-second interval as autoplay. Explicit resume/replay overrides the initiating hover until the pointer leaves the shell; the control retains keyboard focus. Leaving and re-entering the viewport does not re-arm completed autoplay. Reduced motion hides the playback control and restores static content. Resize during playback may rebuild the sequence. Card geometry, clipping and native page scrolling remain unchanged. After the reported recurrence of failed expansion, SampleDialog owns its native dialog listeners through an effect and removes them on cleanup. The current sample button is resolved by document capture delegation; authored HTML comes directly from samples.ts, not a separate template node or asynchronously loaded gallery script. Modal scroll locking, focus restoration, copying and dismissal rules are retained. The copied public gallery script and SampleTemplates component are removed; the root legacy reference remains. Shared authored markup is in `src/content/software-projects/architectureSamples.ts`.

## Local verification

```sh
npm ci
npm run dev
npm run build
npm run typecheck
python3 -m http.server 8081 --bind 127.0.0.1 --directory out
```

Stop the development server before starting the static server on the same port. Next dev serves `/qr` and `/privacy`; static export is intended to serve `/qr.html` and `/privacy.html`, plus the existing `/business-card.html` redirect. Confirm actual output and direct loads before release. The dependency lockfile is committed; build/browser verification must be recorded separately. The artwork optimizer targets the React gallery manifest and `public/image/artworks/`; original PNGs must remain outside the repository. Regeneration with the original artworks is not yet verified. See [Artwork image optimization](artwork-image-optimization.md).

Pages publishing settings and main remain unchanged. The deployment workflow is prepared, but the first production release and publishing-source switch require Owner approval. Verify URL compatibility, original QR matrix, fonts, layouts, five themes, languages, contact, dialog/viewer, reduced motion, keyboard/touch and production-only analytics before promotion. Analytics consent/withdrawal remains unresolved; this migration does not claim legal compliance.

## CI / Pages deployment

- `.github/workflows/ci.yml` runs on pull requests targeting develop or main, pushes to develop, and manual dispatch. It installs the locked dependencies, builds, typechecks, and checks required exported HTML files and icon declarations. Node.js 22 matches the current Node type dependencies. No deployment permissions are granted.
- `.github/workflows/deploy-pages.yml` builds the same static output and uploads only `out/`. The deployment job is restricted to main, uses the github-pages environment, and receives only the necessary Pages and OIDC write permissions. It never runs on pull_request. No generated output is committed.
- Before the first approved release, confirm the GitHub Pages environment permits main, and switch Settings → Pages → Source to GitHub Actions. Keep the existing custom domain and HTTPS settings. This workflow does not enable Pages or change those settings itself. If the source has already been switched, verify it rather than switching again.
- To retry an approved production revision, rerun its deployment workflow or dispatch on main. For rollback, restore a reviewed known-good revision on main; if reverting to the old branch-based publishing mechanism, coordinate the Pages source switch separately. Do not force-push history.
- The site icon uses the original QR signature SVG path in `src/app/icon.svg`. Its fixed Gofun accent and square transparent viewport are independent of the page theme. Check actual browser tab rendering and exported icon URL before release.
