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

// Syntax-highlighted preview, distinct from the full code in the dialog.
export const nuxtExecutionPreviewMarkup = "<span class=\"syntax-keyword\">const</span> planFindQuery = <span class=\"syntax-function\">createQueryExecution</span>(\n  <span class=\"syntax-string\">`travel-plan:detail:${planId}`</span>,\n  planFindUseCase,\n  () =&gt; ({ id: planId }),\n  { initial: <span class=\"syntax-string\">'server'</span> },\n)\n\n<span class=\"syntax-keyword\">const</span> planUpdateCommand =\n  <span class=\"syntax-function\">createCommandExecution</span>(planUpdateUseCase)"
