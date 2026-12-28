import {
  architectureConceptMarkup, nextExecutionPreviewMarkup, nuxtExecutionPreviewMarkup,
} from '@/content/software-projects/architectureSamples'
import {
  byteUnitPreviewLines, combatComboPolicies, combatComboResults, combatComboSections,
  combatEnumPreviewMarkup, enumAbstractionsMarkup,
} from '@/content/software-projects/enumSamples'
import { uriCompositionMarkup, uriLegacyMarkup, uriPathQueryMarkup } from '@/content/software-projects/uriSamples'

/**
 * 強調用の HTML を改行で分け、空行も含めて一行ずつ参照できるようにする。
 * 各行の中でタグが閉じていることを前提とする。
 * 行単位の span は Preview だけに追加し、Dialog のコードとコピー内容を保つ。
 */
function codeLines(markup: string) {
  return markup.split('\n').map(line => '<span class="sample-code-line">' + line + '</span>').join('')
}

// 行と文字幅は最初から確保し、入力中は内側の Span だけを切り抜く。
const byteUnitLines = byteUnitPreviewLines.map(parts => {
  const content = parts.map(part => '<span class="byte-part"><span>' + part + '</span></span>').join('')
  return '<span class="sample-code-line byte-line">' + content + '</span>'
}).join('')

/**
 * CombatCombo の構文色分けから、技の参照と得点の範囲を取り出して演出用の目印を付ける。
 * 対象は掲載例の Attack・Skill と結果コメントの表記に限る。
 * Preview 内で字間と改行を保ったまま技名を単位に光らせ、末尾の結果はコメント内の数字だけを光らせる。
 */
function combatLines(markup: string) {
  return codeLines(markup
      .replace(/^ +/gm, '<span class="combat-indent">$&</span>')
      .replace(/<span class="syntax-type">(Attack|Skill)<\/span>::<span class="syntax-type">\w+<\/span>/g,
          '<span class="combat-action">$&</span>')
      .replace(/(\/\/ +)([\d_]+)(?=<\/span>)/g, '$1<span class="combat-score">$2</span>'))
}

/**
 * CombatCombo の掲載順に沿って、クラスの各部分、Policy、得点を個別に参照できるようにする。
 * セクション名は演出側が対象行を特定する data-combat-section の値にもなる。
 */
const combatComboLines = [
  '<span class="combat-enums">' + combatLines(combatEnumPreviewMarkup) + '</span>',
  ...Object.entries(combatComboSections).map(([name, markup]) =>
      '<span class="combat-class" data-combat-section="' + name + '">' + combatLines(markup) + '</span>'),
  ...combatComboPolicies.map(policy => '<span class="combat-policy">' + combatLines(policy) + '</span>'),
  codeLines('') + '<span class="combat-results">' + combatLines(combatComboResults) + '</span>',
].join(codeLines(''))

/**
 * カードの表示内容と、開くサンプルの ID を対応付ける。
 * html はサイト内で作成した図か、演出用に加工したコード例。Dialog の本文は同じ ID で samples から引く。
 * 再生ボタンの再描画でも、各 HTML オブジェクトの参照を保つ。
 */
export const samplePreviews = {
  concept: {
    id: 'sample-architecture', title: 'Architecture Concept', kicker: 'Concept diagram',
    diagram: true, className: 'sample-card--architecture', html: { __html: architectureConceptMarkup },
  },
  nuxt: {
    id: 'sample-nuxt', title: 'Query / Command Execution', kicker: 'TypeScript · Nuxt',
    diagram: false, className: '', html: { __html: nuxtExecutionPreviewMarkup },
  },
  next: {
    id: 'sample-next', title: 'Query / Command Execution', kicker: 'TypeScript · Next.js',
    diagram: false, className: '', html: { __html: nextExecutionPreviewMarkup },
  },
  'byte-unit': {
    id: 'sample-byte-unit', title: 'ByteUnit', kicker: 'PHP · Playing with Bits',
    diagram: false, className: '', html: { __html: byteUnitLines },
  },
  'combat-combo': {
    id: 'sample-combat-combo', title: 'CombatCombo', kicker: 'PHP · Playing with Combinations',
    diagram: false, className: '', html: { __html: combatComboLines },
  },
  'enum-abstractions': {
    id: 'sample-enum-abstractions', title: 'Core Abstractions', kicker: 'Concept diagram',
    diagram: true, className: '', html: { __html: enumAbstractionsMarkup },
  },
  'uri-components': {
    id: 'sample-uri-components', title: 'URI Composition', kicker: 'Concept diagram',
    diagram: true, className: 'sample-card--uri-composition', html: { __html: uriCompositionMarkup },
  },
  'uri-legacy': {
    id: 'sample-uri-legacy', title: 'Playing with legacy URIs', kicker: 'PHP · HttpUri',
    diagram: false, className: '', html: { __html: codeLines(uriLegacyMarkup) },
  },
  'uri-path-query': {
    id: 'sample-uri-path-query', title: 'Playing with paths and queries', kicker: 'PHP · UriPath / UriQuery',
    diagram: false, className: '', html: { __html: codeLines(uriPathQueryMarkup) },
  },
} as const

/**
 * カードの内容と再生する演出を一緒に選ぶためのキー。
 * たとえば concept は、Dialog で sample-architecture を開くカードを指す。
 */
export type SamplePreviewKind = keyof typeof samplePreviews
