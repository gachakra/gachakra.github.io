/**
 * UseCase から Execution State を経て UI に至る流れと、
 * 各層にまたがるエラーと値の扱いを一枚にまとめた概念図。
 * Preview と Dialog で同じ図を使う。
 */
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

/**
 * 共有するコード断片から、段落と関数名に目印を付けた Preview 用の HTML を作る。
 * 再生側は execution-block で表示範囲を測り、execution-signal で強調する語句を探す。
 * Nuxt と Next.js の例はいずれも公開の Find と Create を使い、プランごとにマウントし直して下書きを分ける。
 * Dialog では同じブロックに import と送信処理を加える。
 */
function executionPreview(blocks: string[]) {
  return blocks.map(block => '<span class="execution-block">' + block.replace(
      /class="syntax-function">(createQueryExecution|createCommandExecution|useQueryExecution|useCommandExecution|watch|useQueryWatcher|useCommandWatcher|onDataUpdated|onSuccess)<\/span>/g,
      'class="syntax-function execution-signal">$1</span>',
  ) + '</span>').join('')
}

/**
 * Dialog に掲載する usePlanCopy のコードを組み立てる。
 * 共有部分を関数本体の深さまで字下げし、コピー時にも段落間の空行が残るようにする。
 */
function executionScript(start: string, blocks: string[], end: string) {
  const body = blocks.join('\n\n').replace(/^(?=.)/gm, '  ')
  return [start, body, end].join('\n\n')
}

/**
 * Nuxt 版のプラン複製例で、Preview と Dialog が共有する四つの段落。
 * 再取得時も編集中の下書きを保つ処理と、新規作成の結果通知を別の段落に置く。
 */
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

/**
 * Nuxt 版のカードで、Query と Command の生成から結果の監視までを追うための抜粋。
 */
export const nuxtExecutionPreviewMarkup = executionPreview(nuxtExecutionBlocks)

/**
 * Nuxt 版の Dialog に掲載する Composable の例。
 * 下書きを検証してから Command を実行する createPlan まで含める。
 */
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

/**
 * Next.js 版のプラン複製例で、Preview と Dialog が共有する四つの段落。
 * Nuxt 版と同じ順に、実行状態、編集用の下書き、再取得時の扱い、作成結果の通知を示す。
 */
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

/**
 * Next.js 版のカード用抜粋。編集中の値を優先する箇所と作成成功の通知には、
 * ほかの関数呼び出しよりも長く強調するための目印を付ける。
 * 狭い画面で右辺が見切れても変数名から Hook を追えるようにし、Dialog とコピーには装飾を含めない。
 */
export const nextExecutionPreviewMarkup = executionPreview(nextExecutionBlocks)
    .replace(/(findQuery|createCommand|\[draft, setDraft\]) =/g,
        '<span class="execution-binding execution-signal">$1</span> =')
    .replace(/class="syntax-function">(useState|setDraft)<\/span>/g,
        'class="syntax-function execution-signal">$1</span>')
    .replace('current ??', '<span class="execution-current execution-signal">$&</span>')
    .replace('class="syntax-function">notify</span>(<span class="syntax-string">',
        'class="syntax-function execution-signal">notify</span>(<span class="syntax-string execution-signal">')

/**
 * Next.js 版の Dialog に掲載する Hook の例。
 * Watcher が失敗を捉えられない場合に備え、実行結果から再送を許可する処理まで含める。
 */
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
