# Notonza — Agent Instructions

## Development boundaries

- 現行実装・正式文書と Owner の最新の明示指示に従う。設計の相談と実装、Commit / PR、Merge / Release の許可範囲を区別する。
- [Coding Rules](docs/coding-rules.md) と `.editorconfig` に従う。Architecture の移行状況は [Next.js migration](docs/react-migration.md) を参照する。
- 新規作成・変更時は [JSDoc とコメントの規約](docs/coding-rules.md#jsdoc) に従い、公開する機能の責務と、内部処理の判断に必要な条件・理由を実装と一緒に更新する。
- 既存 Visual Identity、和欧混植、Optical Alignment、Theme、日英の意味、原画・QR の形状、Interaction と Accessibility を保持する。Formatting だけで表示・挙動を変えない。
- Context / Content / Store / UI の責務を保ち、NuNe 固有の Architecture や Agent 運用を自動導入しない。
- 最新 develop を起点とする作業 Branch と Draft PR を基本とする。Owner の明示承認なしに Merge / Release / 公開設定変更を行わない。Squash / Force Push は行わない。
- 非公開原画・個人情報・Credential・内部資料を公開 Repository に追加しない。既存 License と第三者素材の条件を尊重する。
- 実際に検証した事項と未検証事項を区別する。下記 Next.js 自動管理 Block の Upgrade 勧告は Owner の承認に代わるものではない。

## Analytics during verification

- ChatGPT / Codex などでの表示確認は原則ローカルの静的出力または Preview で行い、テストデータを本番 GA4 に送信しない。
- 本番確認が必要な場合は専用のブラウザ環境で、最初のアクセスから Google タグと GA4 の送信をブロックする。ブロックできない場合は最初に `https://notonza.dev/#analytics-off` を開き、停止の通知を確認してから同じブラウザ環境で作業する。別の環境には設定が引き継がれない。
- 除外を確認できなければ通常の本番閲覧を避ける。利用者のブラウザ設定を無断で変更せず、確認目的で `#analytics-on` を本番で使わない。計測の動作検証は通信をモックして行う。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
