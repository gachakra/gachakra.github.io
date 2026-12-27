import {
  architectureConceptMarkup, nextExecutionPreviewMarkup, nuxtExecutionPreviewMarkup,
} from '@/content/software-projects/architectureSamples'
import {
  byteUnitPreviewLines, combatComboPolicies, combatComboResults, combatComboSections,
  combatEnumPreviewMarkup, enumAbstractionsMarkup,
} from '@/content/software-projects/enumSamples'
import { uriCompositionMarkup, uriLegacyMarkup, uriPathQueryMarkup } from '@/content/software-projects/uriSamples'

// Preview の行単位の演出に限って Span を追加する。Dialog のコードと Copy 内容は変更しない。
function codeLines(markup: string) {
  return markup.split('\n').map(line => '<span class="sample-code-line">' + line + '</span>').join('')
}

// 行と文字幅は最初から確保し、入力中は内側の Span だけを切り抜く。
const byteUnitLines = byteUnitPreviewLines.map(parts => {
  const content = parts.map(part => '<span class="byte-part"><span>' + part + '</span></span>').join('')
  return '<span class="sample-code-line byte-line">' + content + '</span>'
}).join('')

// Preview だけで技名を単位に発光させ、元の字間・改行は維持する。
// 末尾の実行結果はコメント内の数字だけを光らせる。
function combatLines(markup: string) {
  return codeLines(markup
      .replace(/^ +/gm, '<span class="combat-indent">$&</span>')
      .replace(/<span class="syntax-type">(Attack|Skill)<\/span>::<span class="syntax-type">\w+<\/span>/g,
          '<span class="combat-action">$&</span>')
      .replace(/(\/\/ +)([\d_]+)(?=<\/span>)/g, '$1<span class="combat-score">$2</span>'))
}

const combatComboLines = [
  '<span class="combat-enums">' + combatLines(combatEnumPreviewMarkup) + '</span>',
  ...Object.entries(combatComboSections).map(([name, markup]) =>
      '<span class="combat-class" data-combat-section="' + name + '">' + combatLines(markup) + '</span>'),
  ...combatComboPolicies.map(policy => '<span class="combat-policy">' + combatLines(policy) + '</span>'),
  codeLines('') + '<span class="combat-results">' + combatLines(combatComboResults) + '</span>',
].join(codeLines(''))

// 各 HTML Object は再生 Control の再描画でも同じ参照を保持する。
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

export type SamplePreviewKind = keyof typeof samplePreviews
