import { architectureConceptMarkup, nextExecutionScriptMarkup, nuxtExecutionScriptMarkup } from './architectureSamples'
import { combatComboMarkup, enumAbstractionsMarkup } from './enumSamples'
import { uriCompositionMarkup, uriLegacyDialogMarkup, uriPathQueryDialogMarkup } from './uriSamples'

/**
 * 共通の Dialog に渡すサンプル一件分の本文。カードの data-sample と id で対応付ける。
 * html は直接 DOM に挿入するため、サイト内で作成した静的な内容に限る。
 */
export interface Sample {
  readonly id: string
  readonly html: string
}

/**
 * 各サンプルの詳細を、出典や必要に応じた日英の補足とともに掲載する。
 * Dialog は最初の pre code のテキストをコピーに使い、図だけの例ではコピー操作を隠す。
 * 整形した HTML の空白はコードの表示とコピーの両方に使う。
 */
export const samples = [
  {
    "id": "sample-nuxt",
    "html": `
    <pre class="project-code"><code>${nuxtExecutionScriptMarkup}</code></pre>
    <p lang="ja" data-language="ja" hidden>既存の旅行プランをもとに新しいプランを作る例です。元のプランを再取得しても、編集中の内容は残ります。複数の実装を組み合わせ、プラン ID ごとにコンポーネントを再マウントする想定です。表示部分は省略しています。</p>
    <p lang="en" data-language="en">This example combines existing APIs to create a new plan from an earlier one. Refreshing the original leaves edits intact. It assumes a fresh component for each plan ID and omits the view.</p>
    <p class="sample-source">Based on <a href="https://github.com/gachakra/nuxt-cq-usecase-to-ui-state-architecture/blob/9286fdc09d1519b0c6cc426d781e8e4aac67ff67/app/ui/pages/travel-plans/%5Bid%5D/edit.vue" target="_blank" rel="noopener noreferrer">Edit<span class="external-link-mark" aria-hidden="true">↗️</span></a> / <a href="https://github.com/gachakra/nuxt-cq-usecase-to-ui-state-architecture/blob/9286fdc09d1519b0c6cc426d781e8e4aac67ff67/app/ui/pages/travel-plans/new.vue" target="_blank" rel="noopener noreferrer">Create<span class="external-link-mark" aria-hidden="true">↗️</span></a></p>
    `
  },
  {
    "id": "sample-next",
    "html": `
    <pre class="project-code"><code>${nextExecutionScriptMarkup}</code></pre>
    <p lang="ja" data-language="ja" hidden>既存の旅行プランをもとに新しいプランを作る例です。元のプランを再取得しても、編集中の内容は残ります。複数の実装を組み合わせ、プラン ID ごとにコンポーネントを再マウントする想定です。表示部分は省略しています。</p>
    <p lang="en" data-language="en">This example combines existing APIs to create a new plan from an earlier one. Refreshing the original leaves edits intact. It assumes a fresh component for each plan ID and omits the view.</p>
    <p class="sample-source">Based on <a href="https://github.com/gachakra/next-cq-usecase-to-ui-state-architecture/blob/64f6daf9d2e73886af8ebf6e82eb834b5e5ce13c/src/ui/components/TravelPlan/PlanDetail/PlanDetail.tsx" target="_blank" rel="noopener noreferrer">Detail<span class="external-link-mark" aria-hidden="true">↗️</span></a> / <a href="https://github.com/gachakra/next-cq-usecase-to-ui-state-architecture/blob/64f6daf9d2e73886af8ebf6e82eb834b5e5ce13c/src/framework/cq-execution/query/useQueryWatcher.ts" target="_blank" rel="noopener noreferrer">Query watcher<span class="external-link-mark" aria-hidden="true">↗️</span></a> / <a href="https://github.com/gachakra/next-cq-usecase-to-ui-state-architecture/blob/64f6daf9d2e73886af8ebf6e82eb834b5e5ce13c/src/ui/components/TravelPlan/PlanCreate/PlanCreate.tsx" target="_blank" rel="noopener noreferrer">Create<span class="external-link-mark" aria-hidden="true">↗️</span></a></p>
    `
  },
  {
    "id": "sample-byte-unit",
    "html": "\n    <pre class=\"project-code\"><code><span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpEnumEx</span>\\<span class=\"syntax-type\">Extension</span>\\<span class=\"syntax-type\">Case</span>\\<span class=\"syntax-type\">EnumCase</span>;\n<span class=\"syntax-keyword\">use</span> <span class=\"syntax-type\">Notonza</span>\\<span class=\"syntax-type\">PhpEnumEx</span>\\<span class=\"syntax-type\">Extension</span>\\<span class=\"syntax-type\">Collection</span>\\<span class=\"syntax-type\">EnumCollection</span>;\n\n<span class=\"syntax-keyword\">enum</span> <span class=\"syntax-type\">ByteUnit</span>: <span class=\"syntax-keyword\">int</span> {\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">BYTE</span>     = <span class=\"syntax-number\">1</span>;\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">KIBIBYTE</span> = <span class=\"syntax-number\">1</span> &lt;&lt; <span class=\"syntax-number\">10</span>;\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">MEBIBYTE</span> = <span class=\"syntax-number\">1</span> &lt;&lt; <span class=\"syntax-number\">20</span>;\n    <span class=\"syntax-keyword\">case</span> <span class=\"syntax-type\">GIBIBYTE</span> = <span class=\"syntax-number\">1</span> &lt;&lt; <span class=\"syntax-number\">30</span>;\n}\n\n<span class=\"syntax-comment\">/** @extends EnumCase&lt;ByteUnit&gt; */</span>\n<span class=\"syntax-keyword\">final</span> <span class=\"syntax-keyword\">readonly</span> <span class=\"syntax-keyword\">class</span> <span class=\"syntax-type\">ByteUnitDecimal</span> <span class=\"syntax-keyword\">extends</span> <span class=\"syntax-type\">EnumCase</span> {\n\n    <span class=\"syntax-keyword\">public</span> <span class=\"syntax-keyword\">static</span> <span class=\"syntax-keyword\">function</span> <span class=\"syntax-keyword\">from</span>(<span class=\"syntax-type\">ByteUnit</span> <span class=\"syntax-variable\">$unit</span>): <span class=\"syntax-keyword\">self</span> {\n        <span class=\"syntax-keyword\">return</span> <span class=\"syntax-keyword\">new</span> <span class=\"syntax-keyword\">self</span>(<span class=\"syntax-variable\">$unit</span>);\n    }\n\n    <span class=\"syntax-keyword\">public</span> <span class=\"syntax-keyword\">function</span> <span class=\"syntax-function\">format</span>(): <span class=\"syntax-keyword\">string</span> {\n        <span class=\"syntax-keyword\">return</span> <span class=\"syntax-function\">number_format</span>(<span class=\"syntax-variable\">$this</span>-&gt;<span class=\"syntax-function\">unwrap</span>()-&gt;value);\n    }\n}\n\n<span class=\"syntax-comment\">/** @extends EnumCase&lt;ByteUnit&gt; */</span>\n<span class=\"syntax-keyword\">final</span> <span class=\"syntax-keyword\">readonly</span> <span class=\"syntax-keyword\">class</span> <span class=\"syntax-type\">ByteUnitHex</span> <span class=\"syntax-keyword\">extends</span> <span class=\"syntax-type\">EnumCase</span> {\n\n    <span class=\"syntax-keyword\">public</span> <span class=\"syntax-keyword\">static</span> <span class=\"syntax-keyword\">function</span> <span class=\"syntax-keyword\">from</span>(<span class=\"syntax-type\">ByteUnit</span> <span class=\"syntax-variable\">$unit</span>): <span class=\"syntax-keyword\">self</span> {\n        <span class=\"syntax-keyword\">return</span> <span class=\"syntax-keyword\">new</span> <span class=\"syntax-keyword\">self</span>(<span class=\"syntax-variable\">$unit</span>);\n    }\n\n    <span class=\"syntax-keyword\">public</span> <span class=\"syntax-keyword\">function</span> <span class=\"syntax-function\">format</span>(): <span class=\"syntax-keyword\">string</span> {\n        <span class=\"syntax-keyword\">return</span> <span class=\"syntax-string\">'0x'</span> . <span class=\"syntax-function\">strtoupper</span>(<span class=\"syntax-function\">dechex</span>(<span class=\"syntax-variable\">$this</span>-&gt;<span class=\"syntax-function\">unwrap</span>()-&gt;value));\n    }\n}\n\n<span class=\"syntax-variable\">$units</span> = <span class=\"syntax-type\">EnumCollection</span>::<span class=\"syntax-function\">of</span>(<span class=\"syntax-type\">ByteUnit</span>::<span class=\"syntax-keyword\">class</span>);\n\n<span class=\"syntax-variable\">$decimal</span> = <span class=\"syntax-variable\">$units</span>-&gt;<span class=\"syntax-function\">wrapCasesAs</span>(<span class=\"syntax-type\">ByteUnitDecimal</span>::<span class=\"syntax-keyword\">from</span>(...));\n<span class=\"syntax-variable\">$hex</span>     = <span class=\"syntax-variable\">$units</span>-&gt;<span class=\"syntax-function\">wrapCasesAs</span>(<span class=\"syntax-type\">ByteUnitHex</span>::<span class=\"syntax-keyword\">from</span>(...));\n\n<span class=\"syntax-variable\">$name</span> = <span class=\"syntax-type\">ByteUnit</span>::<span class=\"syntax-type\">MEBIBYTE</span>-&gt;name;\n<span class=\"syntax-comment\">// Same case, different behavior</span>\n<span class=\"syntax-variable\">$decimal</span>-&gt;<span class=\"syntax-function\">fromName</span>(<span class=\"syntax-variable\">$name</span>)-&gt;<span class=\"syntax-function\">format</span>(); <span class=\"syntax-comment\">// '1,048,576'</span>\n<span class=\"syntax-variable\">$hex</span>-&gt;<span class=\"syntax-function\">fromName</span>(<span class=\"syntax-variable\">$name</span>)-&gt;<span class=\"syntax-function\">format</span>();     <span class=\"syntax-comment\">// '0x100000'</span>\n<span class=\"syntax-variable\">$units</span>-&gt;<span class=\"syntax-function\">fromName</span>(<span class=\"syntax-variable\">$name</span>)-&gt;<span class=\"syntax-function\">value</span>();    <span class=\"syntax-comment\">// 1048576</span></code></pre>\n    <p class=\"sample-source\"><a href=\"https://github.com/gachakra/php-enumex/blob/main/README.md\" target=\"_blank\" rel=\"noopener noreferrer\">Source on GitHub<span class=\"external-link-mark\" aria-hidden=\"true\">↗️</span></a></p>\n"
  },
  {
    "id": "sample-combat-combo",
    "html": `\n    <pre class="project-code"><code>${combatComboMarkup}</code></pre>\n    <p lang="ja" data-language="ja" hidden>同じアクションを異なる Policy で組み立てると、異なるボーナスが得られます。Import とクラス実装の一部を省略しています。</p>\n    <p lang="en" data-language="en">The same actions composed with different policies yield different bonuses. Imports and parts of the class implementation are omitted.</p>\n    <p class="sample-source"><a href="https://github.com/gachakra/php-enumex/blob/v4.0.0/examples/NativeExtension/Composite/CombatGameCombo.php" target="_blank" rel="noopener noreferrer">Source on GitHub<span class="external-link-mark" aria-hidden="true">↗️</span></a></p>\n`
  },
  {
    "id": "sample-enum-abstractions",
    "html": `\n    <div class="sample-diagram">${enumAbstractionsMarkup}</div><dl class="abstraction-details"><dt>Case</dt><dd>Wraps one native case.</dd><dt>Collection</dt><dd>Represents all declared cases of one enum.</dd><dt>Composite</dt><dd>Retains a sequence of native cases.</dd></dl>\n    <p class="sample-source"><a href="https://github.com/gachakra/php-enumex/blob/main/README.md#core-native-enum-abstractions" target="_blank" rel="noopener noreferrer">Source on GitHub<span class="external-link-mark" aria-hidden="true">↗️</span></a></p>\n`
  },
  {
    "id": "sample-architecture",
    "html": `\n    <div class="sample-diagram">${architectureConceptMarkup}</div>\n    <p class="sample-source"><a href="https://github.com/gachakra/nuxt-cq-usecase-to-ui-state-architecture/blob/main/README.md" target="_blank" rel="noopener noreferrer">Source on GitHub<span class="external-link-mark" aria-hidden="true">↗️</span></a></p>\n`
  },
  {
    "id": "sample-uri-components",
    "html": `\n    <div class="sample-diagram">${uriCompositionMarkup}</div>\n    <p lang="ja" data-language="ja" hidden>一つの URI から異なる用途の構成を選択する概念図です。元の URI は変更されません。</p>\n    <p lang="en" data-language="en">Select different compositions from one URI without modifying the original value.</p>\n    <p class="sample-source"><a href="https://github.com/gachakra/php-uriex/blob/cac51ef28c184f25d6d0f2209ca9ba6881c6ddff/README.md" target="_blank" rel="noopener noreferrer">Source on GitHub<span class="external-link-mark" aria-hidden="true">↗️</span></a></p>\n`
  },
  {
    "id": "sample-uri-legacy",
    "html": `\n    <pre class="project-code"><code>${uriLegacyDialogMarkup}</code></pre>\n    <p lang="ja" data-language="ja" hidden>同じ入力から、Policy に応じて異なる URI を構成できます。</p>\n    <p lang="en" data-language="en">Same input, different policies, different URI values.</p>\n    <p class="sample-source"><a href="https://github.com/gachakra/php-uriex/blob/v1.2.0/examples/HttpUri/PublishingReferences.php" target="_blank" rel="noopener noreferrer">Source on GitHub<span class="external-link-mark" aria-hidden="true">↗️</span></a></p>\n`
  },
  {
    "id": "sample-uri-path-query",
    "html": `\n    <pre class="project-code"><code>${uriPathQueryDialogMarkup}</code></pre>\n    <p lang="ja" data-language="ja" hidden>一つの検索 URI から異なる用途の URI を構成します。既存フィルタの表記を失わず、パスとクエリを独立して操作できます。</p>\n    <p lang="en" data-language="en">One search, multiple compositions. Transform path and query components independently without losing the original spelling of retained fields.</p>\n    <p class="sample-source"><a href="https://github.com/gachakra/php-uriex/blob/v1.2.0/examples/HttpUri/CatalogExport.php" target="_blank" rel="noopener noreferrer">Source on GitHub<span class="external-link-mark" aria-hidden="true">↗️</span></a></p>\n`
  }
] as const satisfies readonly Sample[]
