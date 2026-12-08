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

// Syntax-highlighted excerpt, grouped by responsibility for the animated preview.
export const nuxtExecutionPreviewMarkup = "<span class=\"execution-block execution-block--query\"><span class=\"syntax-keyword\">const</span> planFindQuery = <span class=\"syntax-function execution-signal\">createQueryExecution</span>(\n  <span class=\"syntax-string\">`travel-plan:detail:${planId}`</span>,\n  planFindUseCase,\n  () =&gt; ({ id: planId }),\n  { initial: <span class=\"syntax-string\">'server'</span> },\n)</span>\n\n<span class=\"execution-block execution-block--command\"><span class=\"syntax-keyword\">const</span> planUpdateCommand =\n  <span class=\"syntax-function execution-signal\">createCommandExecution</span>(planUpdateUseCase)</span>\n\n<span class=\"execution-block execution-block--form\"><span class=\"syntax-keyword\">const</span> form = ref&lt;<span class=\"syntax-type\">TravelPlanContentForm</span>&gt;(<span class=\"syntax-type\">TravelPlanContentForm</span>.<span class=\"syntax-keyword\">new</span>())</span>\n\n<span class=\"execution-block execution-block--state\"><span class=\"syntax-keyword\">const</span> plan = <span class=\"syntax-function execution-signal\">computed</span>(() =&gt; planFindQuery.data.value)\n\n<span class=\"syntax-keyword\">const</span> isFetching = <span class=\"syntax-function execution-signal\">computed</span>(() =&gt; planFindQuery.isPending.value)\n<span class=\"syntax-keyword\">const</span> isSaving = <span class=\"syntax-function execution-signal\">computed</span>(() =&gt; planUpdateCommand.isPending.value)\n<span class=\"syntax-keyword\">const</span> isLoading = <span class=\"syntax-function execution-signal\">computed</span>(() =&gt; isFetching.value || isSaving.value)</span>"
