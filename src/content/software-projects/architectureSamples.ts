// The concept diagram is shared by the preview and dialog.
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

// Excerpt from the Nuxt README (b6130c8b), grouped by its authored section boundaries.
// Omit the script wrapper, Inputs, Dependencies, Actions and line comments; inline the UseCase factories.
// The excerpt assumes planId is already defined.
const nuxtExecutionScriptBlocks = [
  "<span class=\"syntax-comment\">/* ===== Command / Query Executions ===== */</span>\n\n<span class=\"syntax-keyword\">const</span> planFindQuery = <span class=\"syntax-function\">createQueryExecution</span>(\n  <span class=\"syntax-string\">`travel-plan:detail:${planId}`</span>,\n  <span class=\"syntax-function\">useTravelPlanFindUseCase</span>(),\n  () =&gt; ({ id: planId }),\n  { initial: <span class=\"syntax-string\">'server'</span> },\n)\n\n<span class=\"syntax-keyword\">const</span> planUpdateCommand = <span class=\"syntax-function\">createCommandExecution</span>(<span class=\"syntax-function\">useTravelPlanUpdateUseCase</span>())",
  "<span class=\"syntax-comment\">/* ===== View Model / Derived State ===== */</span>\n\n<span class=\"syntax-keyword\">const</span> form = ref&lt;<span class=\"syntax-type\">TravelPlanContentForm</span>&gt;(<span class=\"syntax-type\">TravelPlanContentForm</span>.<span class=\"syntax-keyword\">new</span>())\n<span class=\"syntax-keyword\">const</span> plan = <span class=\"syntax-function\">computed</span>(() =&gt; planFindQuery.data.value)\n\n<span class=\"syntax-keyword\">const</span> isFetching = <span class=\"syntax-function\">computed</span>(() =&gt; planFindQuery.isPending.value)\n<span class=\"syntax-keyword\">const</span> isSaving = <span class=\"syntax-function\">computed</span>(() =&gt; planUpdateCommand.isPending.value)\n<span class=\"syntax-keyword\">const</span> isLoading = <span class=\"syntax-function\">computed</span>(() =&gt; isFetching.value || isSaving.value)\n\n<span class=\"syntax-keyword\">const</span> errorMessage = <span class=\"syntax-function\">computed</span>(\n  () =&gt; planUpdateCommand.uiErrorMessage.value ?? planFindQuery.uiErrorMessage.value,\n)",
  "<span class=\"syntax-comment\">/* ===== Synchronization / Reactions ===== */</span>\n\nplanFindQuery.<span class=\"syntax-function\">watch</span>({\n  <span class=\"syntax-function\">onDataUpdated</span>(plan) {\n    form.value = <span class=\"syntax-type\">TravelPlanContentForm</span>.<span class=\"syntax-function\">fromPlan</span>(plan)\n  },\n  <span class=\"syntax-function\">onFailure</span>(error) {\n    <span class=\"syntax-keyword\">if</span> (<span class=\"syntax-keyword\">import</span>.meta.client) {\n      toast.<span class=\"syntax-function\">error</span>(error.userMessage)\n    }\n  },\n})\n\nplanUpdateCommand.<span class=\"syntax-function\">watch</span>({\n  <span class=\"syntax-function\">onSuccess</span>() {\n    toast.<span class=\"syntax-function\">success</span>(<span class=\"syntax-string\">'更新しました。'</span>)\n    <span class=\"syntax-keyword\">void</span> planFindQuery.<span class=\"syntax-function\">refresh</span>()\n  },\n  <span class=\"syntax-function\">onFailure</span>(error) {\n    toast.<span class=\"syntax-function\">error</span>(error.userMessage)\n  },\n})",
]

export const nuxtExecutionScriptMarkup = nuxtExecutionScriptBlocks.join('\n\n\n')

export const nuxtExecutionPreviewMarkup = nuxtExecutionScriptBlocks
    .map(block => '<span class="execution-block">' + block.replace(
        /class="syntax-function">(createQueryExecution|createCommandExecution|computed|watch|refresh)<\/span>/g,
        'class="syntax-function execution-signal">$1</span>',
    ) + '</span>')
    .join('')

// PlanList と PlanCreate の現行 API (58a4f34) に基づく合成例。実際の単一画面の抜粋ではない。
const nextExecutionScriptBlocks = [
  "<span class=\"syntax-comment\">/* ===== Command / Query Executions ===== */</span>\n\n<span class=\"syntax-keyword\">const</span> planListQuery = <span class=\"syntax-function\">useQueryExecution</span>(<span class=\"syntax-function\">useTravelPlanListUseCase</span>())\n<span class=\"syntax-keyword\">const</span> planCreateCommand = <span class=\"syntax-function\">useCommandExecution</span>(<span class=\"syntax-function\">useTravelPlanCreateUseCase</span>())",
  "<span class=\"syntax-comment\">/* ===== View Model / Derived State ===== */</span>\n\n<span class=\"syntax-keyword\">const</span> plans = planListQuery.data ?? []\n\n<span class=\"syntax-keyword\">const</span> isFetching = planListQuery.isPending\n<span class=\"syntax-keyword\">const</span> isCreating = planCreateCommand.isPending\n<span class=\"syntax-keyword\">const</span> isLoading = isFetching || isCreating",
  "<span class=\"syntax-comment\">/* ===== Synchronization / Reactions ===== */</span>\n\n<span class=\"syntax-keyword\">const</span> notifiedFailure = useRef&lt;<span class=\"syntax-type\">symbol</span> | <span class=\"syntax-keyword\">undefined</span>&gt;(<span class=\"syntax-keyword\">undefined</span>)\n\n<span class=\"syntax-function\">useEffect</span>(<span class=\"syntax-keyword\">function</span> <span class=\"syntax-function\">notifyPlanListQueryFailure</span>() {\n  <span class=\"syntax-keyword\">if</span> (planListQuery.failureId === <span class=\"syntax-keyword\">undefined</span> || notifiedFailure.current === planListQuery.failureId) {\n    <span class=\"syntax-keyword\">return</span>\n  }\n\n  notifiedFailure.current = planListQuery.failureId\n  <span class=\"syntax-function\">notifyError</span>(<span class=\"syntax-string\">'旅行プランを取得できませんでした。'</span>)\n}, [planListQuery.failureId])\n\n<span class=\"syntax-function\">useCommandWatcher</span>(planCreateCommand, {\n  onSuccess: () =&gt; {\n    <span class=\"syntax-function\">notifySuccess</span>(<span class=\"syntax-string\">'旅行プランを作成しました。'</span>)\n    planListQuery.<span class=\"syntax-function\">refresh</span>()\n  },\n  onFailure: uiError =&gt; {\n    <span class=\"syntax-function\">notifyError</span>(uiError.userMessage)\n  },\n})",
]

export const nextExecutionScriptMarkup = nextExecutionScriptBlocks.join('\n\n\n')

export const nextExecutionPreviewMarkup = nextExecutionScriptBlocks
    .map(block => '<span class="execution-block">' + block.replace(
        /class="syntax-function">(useQueryExecution|useCommandExecution|useEffect|useCommandWatcher|refresh)<\/span>/g,
        'class="syntax-function execution-signal">$1</span>',
    ) + '</span>')
    .join('')
