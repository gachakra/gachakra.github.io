import {
  architectureConceptMarkup, nextExecutionPreviewMarkup, nuxtExecutionPreviewMarkup,
} from '@/content/software-projects/architectureSamples'
import { byteUnitPreviewMarkup, enumAbstractionsMarkup, filePermissionPreviewMarkup } from '@/content/software-projects/enumSamples'
import { uriCompositionMarkup, uriOverlayMarkup, uriRouteComparisonMarkup } from '@/content/software-projects/uriSamples'

// Preview の行単位の演出に限って Span を追加する。Dialog のコードと Copy 内容は変更しない。
function codeLines(markup: string) {
  return markup.split('\n').map(line => '<span class="sample-code-line">' + line + '</span>').join('')
}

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
    diagram: false, className: '', html: { __html: codeLines(byteUnitPreviewMarkup) },
  },
  'file-permission': {
    id: 'sample-file-permission', title: 'FilePermission', kicker: 'PHP · Playing with Bits',
    diagram: false, className: '', html: { __html: codeLines(filePermissionPreviewMarkup) },
  },
  'enum-abstractions': {
    id: 'sample-enum-abstractions', title: 'Core Abstractions', kicker: 'Concept diagram',
    diagram: true, className: '', html: { __html: enumAbstractionsMarkup },
  },
  'uri-components': {
    id: 'sample-uri-components', title: 'URI Composition', kicker: 'Concept diagram',
    diagram: true, className: 'sample-card--uri-composition', html: { __html: uriCompositionMarkup },
  },
  'uri-route-comparison': {
    id: 'sample-uri-route-comparison', title: 'Route Comparison', kicker: 'PHP · HttpUri',
    diagram: false, className: '', html: { __html: codeLines(uriRouteComparisonMarkup) },
  },
  'uri-overlay': {
    id: 'sample-uri-overlay', title: 'Presence-based Overlay', kicker: 'PHP · HttpUri',
    diagram: false, className: '', html: { __html: codeLines(uriOverlayMarkup) },
  },
} as const

export type SamplePreviewKind = keyof typeof samplePreviews
