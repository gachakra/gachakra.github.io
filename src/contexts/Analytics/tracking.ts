import type { Theme } from '@/stores/theme/Theme'
import type {
  ArtworkId, CardSide, ContactControl, Language, PlaybackAction, ProjectId, SampleId, SectionId,
} from './events'
import { currentTrackingSignal, sendEvent } from './googleAnalytics'

export function trackThemeChange({ from, to }: { from: Theme; to: Theme }) {
  if (from !== to) {
    sendEvent('theme_change', { from_theme: from, to_theme: to })
  }
}

export function trackLanguageChange({ from, to }: { from: Language; to: Language }) {
  if (from !== to) {
    sendEvent('language_change', { from_language: from, to_language: to })
  }
}

export function trackSignatureInteraction({ type }: { type: 'hover' | 'open_qr' }) {
  sendEvent('signature_interact', { interaction_type: type })
}

export function trackContactHover() {
  sendEvent('contact_interact', { interaction_type: 'hover' })
}

export function trackContactClick({ control }: { control: ContactControl }) {
  sendEvent('contact_click', { contact_control: control })
}

export function trackQrInteraction({ type }: { type: 'hover' | 'press' }) {
  sendEvent('qr_interact', { interaction_type: type })
}

export function trackBusinessCardOpen({ side }: { side: CardSide }) {
  sendEvent('business_card_open', { card_side: side })
}

export function trackArtworkOpen({ artworkId }: { artworkId: ArtworkId }) {
  sendEvent('artwork_open', { artwork_id: artworkId })
}

export function trackArtworkZoom({ artworkId, direction }: { artworkId: ArtworkId; direction: 'in' | 'out' }) {
  sendEvent('artwork_zoom', { artwork_id: artworkId, zoom_direction: direction })
}

const projects: Record<SampleId, ProjectId> = {
  'sample-architecture': 'nune',
  'sample-nuxt': 'nune',
  'sample-next': 'nune',
  'sample-byte-unit': 'enumex',
  'sample-combat-combo': 'enumex',
  'sample-enum-abstractions': 'enumex',
  'sample-uri-components': 'uriex',
  'sample-uri-legacy': 'uriex',
  'sample-uri-path-query': 'uriex',
}

function isSampleId(id: string | undefined): id is SampleId {
  return id !== undefined && Object.hasOwn(projects, id)
}

function sampleParams(sampleId: SampleId) {
  return { project_id: projects[sampleId], sample_id: sampleId }
}

export function trackSampleOpen({ sampleId }: { sampleId: string }) {
  if (isSampleId(sampleId)) {
    sendEvent('sample_open', sampleParams(sampleId))
  }
}

export function trackSamplePlayback({ sampleId, action }: { sampleId: SampleId; action: PlaybackAction }) {
  sendEvent('sample_playback', { ...sampleParams(sampleId), playback_action: action })
}

// ボタンを押した時のサンプルを固定し、Clipboard API の成功後にだけ呼び出す。
export function prepareSampleCopyTracking({ sampleId }: { sampleId: string | undefined }) {
  const signal = currentTrackingSignal()
  return function trackSampleCopy() {
    if (signal && !signal.aborted && isSampleId(sampleId)) {
      sendEvent('sample_copy', sampleParams(sampleId))
    }
  }
}

export function trackSectionView({ sectionId }: { sectionId: SectionId }) {
  sendEvent('section_view', { section_id: sectionId })
}
