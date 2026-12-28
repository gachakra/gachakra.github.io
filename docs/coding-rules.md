# Coding Rules（コーディング規約）

## Scope（適用範囲）

NuNe の Coding Rule における Dependency Visibility、Human Readability、Architecture Clarity、IDE Discoverability、Maintainability を Notonza の規模に合わせて継承する。新規作成・実質的に変更する Code に適用する。NuNe 固有の Architecture、Agent / Bot 運用、DI、CQ Execution の導入を意味しない。

Owner の指示、既存の UI / Content の意味と Runtime Semantics を優先する。規約と実装が衝突する場合、黙って仕様を変更せず理由を示す。

## Ownership and naming（責務と命名）

- 1 coherent responsibility per file。1 Export 1 File を強制せず、関連する Private Helper は同居してよい。
- Context / Content / Store / UI の意味・所有者に従って配置する。汎用 `hooks/`、`utils/` 等を実装形式だけで設けない。
- Named Concept / Class / Interface / Type は PascalCase.ts、Function-primary Module は camelCase.ts、React Component は PascalCase.tsx。Next.js 予約 File は Convention を優先する。
- 依存先を明示 import し、型だけの依存には `import type` を使う。巨大 Barrel で依存元を隠さない。
- State の identity / scope / lifetime、Server / Client 境界を明確にする。既存 Source から導出できる値を理由なく別 State にコピーしない。Effect は外部 System との同期を中心とし、Listener / Timer / Observer の解除を考慮する。

React 19 以降では Context を提供する JSX に `<SomeContext value={...}>` を用い、旧 `.Provider` 記法を新規 Code の既定としない。State の構成・同期を所有する Provider Component は必要性に応じて保持する。

## Formatting（整形）

### Indent and continuation（インデントと継続行）

通常の JS / TS / TSX / HTML の階層は **2 spaces**、引数・式・複数行の `return (` などの Continuation は元の行から追加 **4 spaces**。JSX の子要素、Object / Type Literal の Member、Array、Callback Body は通常の 2-space Nesting に戻る。CSS は通常の 2 spaces を使う。

120 columns は改行を検討する目安であり厳格な上限ではない。Import、文字列、SVG Geometry 等は一律に折り返さない。Object / Type の Member 順は意味順とし、複数行 Object の Value は読みやすく安定する場合に揃えてよい。

```tsx
export function SectionHeading() {
  return (
      <section aria-label="Profile">
        <h2>About Me</h2>
      </section>
  )
}
```

### JSX structure and attributes（JSX の構造と属性）

- 0〜2 個の短い属性と短い本文は一行でよい。属性が 2 個程度でも、属性値や本文を含めた行が長く読みづらくなるなら属性を改行する。3 個以上の属性、複雑な Props、Event Handler、長い式は複数行を優先する。120 columns は判断の目安であり文字数だけで強制しない。
- `a` / `p` / `h2` / `div` / `span` / `img` 等、タグ名が概ね 5 文字以下の HTML 要素は、複数行の属性でも先頭属性をタグ名と同行に置くことを優先し、後続属性はその桁に揃える。長い Tag / Component、先頭属性が長い場合は先頭から改行してよい。5 文字は目安であり、`section` 等でも同行の方が読みやすければ許容する。属性順を保持する。
- 開始 Tag が複数行なら構造的な Children を原則次の行へ置く。本文が単純な Text の場合や Inline Element と一体で意味を持つ場合は、最後の属性に続けて `>` と本文を置く形も許容する。複数の子要素を一行へ詰めず、親子関係が読めるように改行する。
- 意味の異なる UI 領域や独立した長い Section / Article / Sample の間には空行を設ける。長い説明文が連続する場合も、見出しと対応する本文を一まとまりとして前の節から空行で区切ってよい。一連の Page Composition、短い関連 Component、同じ責務に属する Sibling は空行を挟まずまとめることを優先する。子要素の数だけで空行を増やさない。
- Children を持たない JSX Element は HTML 要素・React Component を問わず Self-closing (`<span/>` / `<Component/>`) を優先する。複数行の属性では `/>` を開始 Tag と同じ桁の独立した行に置く。実際の Children、意図的な Text Node、Comment 等を削除してはならない。通常の HTML（非 JSX）には適用しない。
- Inline Text、隣接 Inline Element、Accessible Name、DOM の Text Node、Code Sample の空白を保持する。JSX では Tag 間に改行と Indent のみを置いても通常 Text Node は生成されないが、同一行の空白や一つの Text 内の改行には異なる規則がある。必要に応じて `{' '}` で既存の明示的な空白を表現する。既存の `&nbsp;` を保持し、本文を無条件に折り返さない。
- QR Matrix、SVG Path 等の反復する Geometry Data は可読性と原値保持を優先し、短い同種の要素は一要素一行にまとめてよい。原画やパスを再生成しない。

```tsx
export function HeaderExample() {
  return (
      <header className="site-header">

        <Wordmark/>

        <div className="site-preferences">
          <LanguageSwitch/>
          <ThemeSwitch/>
        </div>

        <SocialRail/>

      </header>
  )
}
```

短い Page Composition と長い属性の例：

```tsx
<Shell>
  <BusinessCard/>
  <Profile/>
  <SoftwareProjects/>
  <ArtworkGallery/>
  <Colophon/>
</Shell>

<SampleDialog/>
<LegacyInteractions page="home"/>

<main className="inner-container privacy-page-content"
      aria-labelledby="privacy-title"
>
  <PrivacyText/>
</main>
```

### Vertical whitespace（縦方向の余白）

空行は無駄ではなく、概念上の境界を表す。最小行数を目的としない。

- Input / Dependency / Derived Value / Action / Effect / Return 等、異なる処理 Phase を区切る。
- 非自明な Function / Class / Interface の開始 Brace 後や独立 Member の間に、必要に応じて空行を置く。
- 短い Function / Callback / Guard、Named Constant Set、関連する短い Declaration の間に機械的な空行を入れない。
- 大きな JSX Container の最初・最後の子要素との空行は、複数の独立した領域を視覚的に分ける場合だけ使う。短い Shell や一連の構成要素の前後には機械的に置かない。
- 一つの処理を構成する短い Declaration / Property Assignment はまとめ、準備した値を実際に適用する Side Effect（例: script の構成と DOM への追加）の前には必要に応じて空行を置く。

### TypeScript / JavaScript

- `if` / `else if` / `else` の Body は単一 Statement でも Brace を使う。`else` / `else if` / `catch` は直前の閉じ Brace の次行。
- 位置 Parameter / Argument が 3 個以上なら原則 1 個ずつ改行する。短い呼び出し・Object・Callback は Compact でよい。
- 長い Ternary の `?` / `:`、複合条件の `&&` / `||` は後続行の先頭に置く。長い Chain は意味のある Operation Boundary で区切る。
- 意味のある Named Constant Set は `as const` Object と対応する Literal Union Type を検討する。規約のためだけに抽象化や Alias を増やさない。
- 型・評価順・Short-circuit・副作用・初期化順を Formatting で変更しない。Template Literal や文字列の内部は通常の整形対象外。

### CSS（スタイル）

短い CSS Rule は Compact でよい。Cascade、Specificity、Selector / Property 順、Optical Alignment の補正値を維持する。

## JSDoc

宣言を開いた人が、その機能をどこから使い、どの条件を守れば変更できるか判断できるようにする。説明は原則日本語とし、識別子と API 名はコードと同じ表記を使う。一文でも宣言の直前に複数行の `/** ... */` で書く。

### 何を書くか

- **公開する関数・Component・Hook・型・定数群**には役割を記す。入力の前提、戻り値の意味、副作用、呼び出し側との分担のうち、名前と型から分かりにくい点を補う。
- **内部の関数や型**にも、独自の判定、座標変換、同期、例外処理など、変更時に判断が必要な箇所には説明を付ける。自明な代入や短い Callback の逐語説明は省く。
- **状態を持つ処理**では、誰が状態を持ち、いつ開始・中断・再開・破棄するかを明らかにする。複数の処理が連動する場合は、何を待ち、誰がどの合図で待機を解くかを示す。画面外、別ページへの移動、履歴復元、再読み込みで扱いが変わる場合はその違いを残す。
- **数値や特別な値**は、単位、基準座標や時刻、未開始・待機・完了などの意味を必要に応じて示す。`@param` や `@returns` で TypeScript の型を繰り返さない。

### 具体例と更新

呼び出し方や結果が読み取りにくい公開処理には、入力と結果が対になる短い例を添える。UI では操作と画面の変化が例になる。実装と照合できる値や条件を使う。

```ts
/**
 * 旧版の桜色を現在のテーマ ID に読み替える。
 * 対応しない値には undefined を返し、既定色の選択は呼び出し側に委ねる。
 *
 * @example
 * normalizeTheme('sakura-a') // 'sakura'
 * normalizeTheme('unknown') // undefined
 */
```

実装例は [テーマの保存値の読み替え](../src/stores/theme/Theme.ts)、[名刺の表裏の待ち合わせ](../src/ui/components/BusinessCard/BusinessCardImages.tsx)、[「の」が本文に近づいたときの補正](../src/ui/layouts/Shell/HeaderSignature.tsx) を参照する。

分岐の理由、ブラウザ固有の制約、見た目を整える補正の根拠は該当箇所の近くに書く。機能をまたぐ設計や検証手順は `docs/` にまとめる。仕様変更時は関連する JSDoc、例、機能文書も見直す。既存の意味ある Comment・空行を無関係な変更で消さない。著作権・第三者 License Notice は保持する。

## Formatter and verification（整形と検証）

- `.editorconfig` は IDE の設定。特に `ij_html_*` は TSX 整形全体の保証ではない。IntelliJ の実出力と Diff を確認する。
- Formatter は必要に応じ、Task が許可する File を明示して実行する。IntelliJ CLI は有効な候補だが必須ではない。全 Repository の Auto-fix、保存時整形、CI Gate、追加 Formatter / Library は別途判断する。
- 生成物、非公開原画、Ignore File、無関係な既存 File、他者の変更は対象外。文字列、Code Sample、SVG Data、Inline Text、DOM / Accessibility を維持する。
- 整形後に Diff を直接確認し、可能な範囲で Typecheck / Build / Browser を検証する。実行していない検証を成功扱いしない。Lint / Build 成功だけで意味のある余白や表示の一致を保証しない。
