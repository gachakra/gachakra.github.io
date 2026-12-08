// The concept diagram is shared by the preview and the legacy dialog template.
export const architectureConceptMarkup = `
  <span class="architecture-concept">
    <span class="concept-flow">
      <span class="concept-node">Imperative CQ UseCases</span>
      <span class="concept-arrow" aria-hidden="true">↓</span>
      <span class="concept-node">Reactive Execution State</span>
      <span class="concept-arrow" aria-hidden="true">↓</span>
      <span class="concept-node">Declarative UI</span>
    </span>
    <span class="concept-semantics concept-semantics--error">
      <span class="concept-semantics-label">
        <span>End-to-End</span> <span>Error</span> <span>Semantics &amp;</span> <span>Traceability</span>
      </span>
    </span>
    <span class="concept-semantics concept-semantics--value">
      <span class="concept-semantics-label">
        <span>End-to-End</span> <span>Value</span> <span>Semantics</span>
      </span>
    </span>
  </span>
`

// Full script from the Nuxt README (b6130c8b), grouped by its authored section boundaries.
// Preserve its whitespace, comments and code in both the preview and dialog.
const nuxtExecutionScriptBlocks = [
  "&lt;script setup lang=<span class=\"syntax-string\">\"ts\"</span>&gt;",
  "<span class=\"syntax-comment\">/* ===== Inputs ===== */</span>\n\n<span class=\"syntax-keyword\">const</span> planId = <span class=\"syntax-type\">TravelPlanId</span>.<span class=\"syntax-function\">parse</span>(<span class=\"syntax-function\">useRoute</span>().params.id <span class=\"syntax-keyword\">as</span> string)",
  "<span class=\"syntax-comment\">/* ===== Dependencies ===== */</span>\n\n<span class=\"syntax-keyword\">const</span> planFindUseCase = <span class=\"syntax-function\">useTravelPlanFindUseCase</span>()\n<span class=\"syntax-keyword\">const</span> planUpdateUseCase = <span class=\"syntax-function\">useTravelPlanUpdateUseCase</span>()",
  "<span class=\"syntax-comment\">/* ===== Command / Query Executions ===== */</span>\n\n<span class=\"syntax-keyword\">const</span> planFindQuery = <span class=\"syntax-function\">createQueryExecution</span>(\n  <span class=\"syntax-string\">`travel-plan:detail:${planId}`</span>, <span class=\"syntax-comment\">// State sharing の意図を明示するため key は暗黙生成しない</span>\n  planFindUseCase,\n  () =&gt; ({ id: planId }), <span class=\"syntax-comment\">// UseCase へ渡す引数を実行時に生成</span>\n  { initial: <span class=\"syntax-string\">'server'</span> }, <span class=\"syntax-comment\">// Server で初回実行</span>\n)\n\n<span class=\"syntax-keyword\">const</span> planUpdateCommand = <span class=\"syntax-function\">createCommandExecution</span>(planUpdateUseCase)",
  "<span class=\"syntax-comment\">/* ===== View Model / Derived State ===== */</span>\n\n<span class=\"syntax-keyword\">const</span> form = ref&lt;<span class=\"syntax-type\">TravelPlanContentForm</span>&gt;(<span class=\"syntax-type\">TravelPlanContentForm</span>.<span class=\"syntax-keyword\">new</span>())\n\n<span class=\"syntax-keyword\">const</span> plan = <span class=\"syntax-function\">computed</span>(() =&gt; planFindQuery.data.value)\n\n<span class=\"syntax-keyword\">const</span> isFetching = <span class=\"syntax-function\">computed</span>(() =&gt; planFindQuery.isPending.value)\n<span class=\"syntax-keyword\">const</span> isSaving = <span class=\"syntax-function\">computed</span>(() =&gt; planUpdateCommand.isPending.value)\n<span class=\"syntax-keyword\">const</span> isLoading = <span class=\"syntax-function\">computed</span>(() =&gt; isFetching.value || isSaving.value)\n\n<span class=\"syntax-keyword\">const</span> errorMessage = <span class=\"syntax-function\">computed</span>(\n  () =&gt; planUpdateCommand.uiErrorMessage.value ?? planFindQuery.uiErrorMessage.value,\n)",
  "<span class=\"syntax-comment\">/* ===== Synchronization / Reactions ===== */</span>\n\nplanFindQuery.<span class=\"syntax-function\">watch</span>({\n  <span class=\"syntax-function\">onDataUpdated</span>(plan) {\n    form.value = <span class=\"syntax-type\">TravelPlanContentForm</span>.<span class=\"syntax-function\">fromPlan</span>(plan)\n    <span class=\"syntax-comment\">// DOM 操作は import.meta.client で guard し、必要に応じて DOM 更新を待つ</span>\n  },\n  <span class=\"syntax-function\">onFailure</span>(error) {\n    <span class=\"syntax-keyword\">if</span> (<span class=\"syntax-keyword\">import</span>.meta.client) { <span class=\"syntax-comment\">// Query 側は SSR での実行もあり得るため</span>\n      toast.<span class=\"syntax-function\">error</span>(error.userMessage)\n    }\n  },\n})\n\nplanUpdateCommand.<span class=\"syntax-function\">watch</span>({\n  <span class=\"syntax-function\">onSuccess</span>() {\n    toast.<span class=\"syntax-function\">success</span>(<span class=\"syntax-string\">'更新しました。'</span>)\n    <span class=\"syntax-keyword\">void</span> planFindQuery.<span class=\"syntax-function\">refresh</span>() <span class=\"syntax-comment\">// 再取得</span>\n  },\n  <span class=\"syntax-function\">onFailure</span>(error) {\n    toast.<span class=\"syntax-function\">error</span>(error.userMessage)\n  },\n})",
  "<span class=\"syntax-comment\">/* ===== Actions ===== */</span>\n\n<span class=\"syntax-keyword\">async</span> <span class=\"syntax-keyword\">function</span> <span class=\"syntax-function\">updatePlan</span>(): <span class=\"syntax-type\">Promise</span>&lt;<span class=\"syntax-keyword\">void</span>&gt; {\n  <span class=\"syntax-keyword\">await</span> planUpdateCommand.<span class=\"syntax-function\">execute</span>(\n    <span class=\"syntax-type\">TravelPlanContentForm</span>.<span class=\"syntax-function\">toInput</span>(form.value),\n  )\n}\n&lt;/script&gt;",
]

export const nuxtExecutionScriptMarkup = nuxtExecutionScriptBlocks.join('\n\n\n')

export const nuxtExecutionPreviewMarkup = nuxtExecutionScriptBlocks
    .map(block => '<span class="execution-block">' + block.replace(
        /class="syntax-function">(createQueryExecution|createCommandExecution|computed|watch|refresh|execute)<\/span>/g,
        'class="syntax-function execution-signal">$1</span>',
    ) + '</span>')
    .join('')
