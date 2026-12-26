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

// Both illustrations use the public Find and Create APIs. The caller mounts
// a fresh component for each plan ID so drafts never cross plan boundaries.
// The dialog wraps the same preview blocks with imports and a submit action.
function executionPreview(blocks: string[]) {
  return blocks.map(block => '<span class="execution-block">' + block.replace(
      /class="syntax-function">(createQueryExecution|createCommandExecution|useQueryExecution|useCommandExecution|watch|useQueryWatcher|useCommandWatcher|onDataUpdated|onSuccess)<\/span>/g,
      'class="syntax-function execution-signal">$1</span>',
  ) + '</span>').join('')
}

function executionScript(start: string, blocks: string[], end: string) {
  const body = blocks.join('\n\n').replace(/^(?=.)/gm, '  ')
  return [start, body, end].join('\n\n')
}

const nuxtExecutionBlocks = [
  `<span class="syntax-comment">// Query / Command</span>
<span class="syntax-keyword">const</span> findQuery = <span class="syntax-function">createQueryExecution</span>(
  <span class="syntax-string">\`travel-plan:copy:\${planId}\`</span>,
  <span class="syntax-function">useTravelPlanFindUseCase</span>(),
  () =&gt; planId,
  { initial: <span class="syntax-string">'server'</span> },
)
<span class="syntax-keyword">const</span> createCommand = <span class="syntax-function">createCommandExecution</span>(
  <span class="syntax-function">useTravelPlanCreateUseCase</span>(),
)`,

  `<span class="syntax-comment">// Editable draft</span>
<span class="syntax-keyword">const</span> draft = <span class="syntax-function">ref</span>&lt;<span class="syntax-type">TravelPlanContentForm</span>&gt;()
<span class="syntax-keyword">const</span> canEdit = <span class="syntax-function">computed</span>(() =&gt;
  draft.value !== <span class="syntax-keyword">undefined</span>
  &amp;&amp; !createCommand.isPending.value
  &amp;&amp; !createCommand.isSuccess.value
)`,

  `<span class="syntax-comment">// Keep edits across refreshes</span>
findQuery.<span class="syntax-function">watch</span>({
  <span class="syntax-function">onDataUpdated</span>(plan) {
    draft.value ??=
      <span class="syntax-type">TravelPlanContentForm</span>.<span class="syntax-function">fromPlan</span>(plan)
  },
  <span class="syntax-function">onFailure</span>(error) {
    <span class="syntax-keyword">if</span> (<span class="syntax-keyword">import</span>.meta.client) {
      <span class="syntax-function">notify</span>(error.userMessage)
    }
  },
})`,

  `<span class="syntax-comment">// Creation feedback</span>
createCommand.<span class="syntax-function">watch</span>({
  <span class="syntax-function">onSuccess</span>() {
    <span class="syntax-function">notify</span>(<span class="syntax-string">'旅行プランを作成しました。'</span>)
  },
  <span class="syntax-function">onFailure</span>(error) {
    <span class="syntax-function">notify</span>(error.userMessage)
  },
})`,
]

export const nuxtExecutionPreviewMarkup = executionPreview(nuxtExecutionBlocks)

export const nuxtExecutionScriptMarkup = executionScript(
    `<span class="syntax-keyword">import</span> { computed, ref } from <span class="syntax-string">'vue'</span>
<span class="syntax-keyword">import</span> type { <span class="syntax-type">TravelPlanId</span> } from <span class="syntax-string">'~/contexts/TravelPlanner/kernel/TravelPlan/domain/ids/TravelPlanId'</span>
<span class="syntax-keyword">import</span> { <span class="syntax-type">TravelPlanContentForm</span> } from <span class="syntax-string">'~/contexts/TravelPlanner/kernel/TravelPlan/presentation/view-models/TravelPlanContentForm'</span>
<span class="syntax-keyword">import</span> { useTravelPlanFindUseCase } from <span class="syntax-string">'~/contexts/TravelPlanner/kernel/TravelPlan/usecases/useTravelPlanFindUseCase'</span>
<span class="syntax-keyword">import</span> { useTravelPlanCreateUseCase } from <span class="syntax-string">'~/contexts/TravelPlanner/kernel/TravelPlan/usecases/useTravelPlanCreateUseCase'</span>
<span class="syntax-keyword">import</span> { createQueryExecution } from <span class="syntax-string">'~/framework/cq-execution/query/createQueryExecution'</span>
<span class="syntax-keyword">import</span> { createCommandExecution } from <span class="syntax-string">'~/framework/cq-execution/command/createCommandExecution'</span>

<span class="syntax-keyword">export</span> <span class="syntax-keyword">function</span> <span class="syntax-function">usePlanCopy</span>(planId: <span class="syntax-type">TravelPlanId</span>, notify: (message: <span class="syntax-keyword">string</span>) =&gt; <span class="syntax-keyword">void</span>) {`,
    nuxtExecutionBlocks,
    `  <span class="syntax-comment">// Create a new plan</span>
  <span class="syntax-keyword">async</span> <span class="syntax-keyword">function</span> <span class="syntax-function">createPlan</span>() {
    <span class="syntax-keyword">const</span> form = draft.value
    <span class="syntax-keyword">if</span> (!canEdit.value || !form || !<span class="syntax-type">TravelPlanContentForm</span>.<span class="syntax-function">isValid</span>(form)) {
      <span class="syntax-keyword">return</span>
    }
    <span class="syntax-keyword">await</span> createCommand.<span class="syntax-function">execute</span>(<span class="syntax-type">TravelPlanContentForm</span>.<span class="syntax-function">toInput</span>(form))
  }

  <span class="syntax-keyword">return</span> { findQuery, draft, canEdit, createPlan }
}`,
)

const nextExecutionBlocks = [
  `<span class="syntax-comment">// Query / Command</span>
<span class="syntax-keyword">const</span> findQuery = <span class="syntax-function">useQueryExecution</span>(
  <span class="syntax-function">useTravelPlanFindUseCase</span>(planId),
)
<span class="syntax-keyword">const</span> createCommand = <span class="syntax-function">useCommandExecution</span>(
  <span class="syntax-function">useTravelPlanCreateUseCase</span>(),
)`,

  `<span class="syntax-comment">// Editable draft</span>
<span class="syntax-keyword">const</span> [draft, setDraft] =
  <span class="syntax-function">useState</span>&lt;<span class="syntax-type">TravelPlanContentForm</span>&gt;()
<span class="syntax-keyword">const</span> submitting = <span class="syntax-function">useRef</span>(<span class="syntax-keyword">false</span>)
<span class="syntax-keyword">const</span> canEdit = draft !== <span class="syntax-keyword">undefined</span>
  &amp;&amp; !createCommand.isPending
  &amp;&amp; !createCommand.isSuccess`,

  `<span class="syntax-comment">// Keep edits across refreshes</span>
<span class="syntax-function">useQueryWatcher</span>(findQuery, {
  <span class="syntax-function">onDataUpdated</span>(plan) {
    <span class="syntax-function">setDraft</span>(current =&gt;
      current ??
      <span class="syntax-type">TravelPlanContentForm</span>.<span class="syntax-function">fromPlan</span>(plan)
    )
  },
  <span class="syntax-function">onFailure</span>(error) {
    <span class="syntax-function">notify</span>(error.userMessage)
  },
})`,

  `<span class="syntax-comment">// Creation feedback</span>
<span class="syntax-function">useCommandWatcher</span>(createCommand, {
  <span class="syntax-function">onSuccess</span>() {
    <span class="syntax-function">notify</span>(<span class="syntax-string">'旅行プランを作成しました。'</span>)
  },
  <span class="syntax-function">onFailure</span>(error) {
    <span class="syntax-function">notify</span>(error.userMessage)
  },
})`,
]

// 狭い Preview で右辺が見切れても、変数名から Hook の行を追えるようにする。
// 通知は成功時の呼び出しだけを対象にし、Dialog と Copy には装飾を持ち込まない。
export const nextExecutionPreviewMarkup = executionPreview(nextExecutionBlocks)
    .replace(/(findQuery|createCommand|\[draft, setDraft\]) =/g,
        '<span class="execution-binding execution-signal">$1</span> =')
    .replace(/class="syntax-function">(useState|setDraft)<\/span>/g,
        'class="syntax-function execution-signal">$1</span>')
    .replace('current ??', '<span class="execution-current execution-signal">$&</span>')
    .replace('class="syntax-function">notify</span>(<span class="syntax-string">',
        'class="syntax-function execution-signal">notify</span>(<span class="syntax-string execution-signal">')

export const nextExecutionScriptMarkup = executionScript(
    `<span class="syntax-string">'use client'</span>

<span class="syntax-keyword">import</span> { useRef, useState } from <span class="syntax-string">'react'</span>
<span class="syntax-keyword">import</span> type { <span class="syntax-type">TravelPlanId</span> } from <span class="syntax-string">'@/contexts/TravelPlanner/kernel/TravelPlan/domain/ids/TravelPlanId'</span>
<span class="syntax-keyword">import</span> { <span class="syntax-type">TravelPlanContentForm</span> } from <span class="syntax-string">'@/contexts/TravelPlanner/kernel/TravelPlan/presentation/view-models/TravelPlanContentForm'</span>
<span class="syntax-keyword">import</span> { useTravelPlanFindUseCase } from <span class="syntax-string">'@/contexts/TravelPlanner/kernel/TravelPlan/usecases/useTravelPlanFindUseCase'</span>
<span class="syntax-keyword">import</span> { useTravelPlanCreateUseCase } from <span class="syntax-string">'@/contexts/TravelPlanner/kernel/TravelPlan/usecases/useTravelPlanCreateUseCase'</span>
<span class="syntax-keyword">import</span> { useQueryExecution } from <span class="syntax-string">'@/framework/cq-execution/query/useQueryExecution'</span>
<span class="syntax-keyword">import</span> { <span class="syntax-type">CommandExecutionCompletionType</span> } from <span class="syntax-string">'@/framework/cq-execution/command/CommandExecutionCompletion'</span>
<span class="syntax-keyword">import</span> { useCommandExecution } from <span class="syntax-string">'@/framework/cq-execution/command/useCommandExecution'</span>
<span class="syntax-keyword">import</span> { useQueryWatcher } from <span class="syntax-string">'@/framework/cq-execution/query/useQueryWatcher'</span>
<span class="syntax-keyword">import</span> { useCommandWatcher } from <span class="syntax-string">'@/framework/cq-execution/command/useCommandWatcher'</span>

<span class="syntax-keyword">export</span> <span class="syntax-keyword">function</span> <span class="syntax-function">usePlanCopy</span>(planId: <span class="syntax-type">TravelPlanId</span>, notify: (message: <span class="syntax-keyword">string</span>) =&gt; <span class="syntax-keyword">void</span>) {`,
    nextExecutionBlocks,
    `  <span class="syntax-comment">// Create a new plan</span>
  <span class="syntax-keyword">async</span> <span class="syntax-keyword">function</span> <span class="syntax-function">createPlan</span>() {
    <span class="syntax-keyword">if</span> (submitting.current || !canEdit || !draft || !<span class="syntax-type">TravelPlanContentForm</span>.<span class="syntax-function">isValid</span>(draft)) {
      <span class="syntax-keyword">return</span>
    }
    <span class="syntax-keyword">const</span> input = <span class="syntax-type">TravelPlanContentForm</span>.<span class="syntax-function">toInput</span>(draft)
    submitting.current = <span class="syntax-keyword">true</span>
    <span class="syntax-keyword">const</span> completion = <span class="syntax-keyword">await</span> createCommand.<span class="syntax-function">execute</span>(input)

    <span class="syntax-comment">// A watcher can miss a failure while Suspense hides this component.</span>
    <span class="syntax-keyword">if</span> (completion.type === <span class="syntax-type">CommandExecutionCompletionType</span>.Failure) {
      submitting.current = <span class="syntax-keyword">false</span>
    }
  }

  <span class="syntax-keyword">return</span> { findQuery, draft, setDraft, canEdit, createPlan }
}`,
)
