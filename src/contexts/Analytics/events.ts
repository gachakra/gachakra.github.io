import type { Artwork } from '@/content/artworks/artworks'
import type { samples } from '@/content/software-projects/samples'
import type { Theme } from '@/stores/theme/Theme'

export type Language = 'ja' | 'en'
export type CardSide = 'front' | 'back'
export type ArtworkId = Artwork['id']
export type SampleId = typeof samples[number]['id']
export type ProjectId = 'nune' | 'enumex' | 'uriex'
export type SectionId = ProjectId | 'business_card' | 'about' | 'experience' | 'tech_stack' | 'artwork' | 'footer'
export type PlaybackAction = 'pause' | 'resume' | 'replay'
export type ContactControl = 'desktop' | 'mobile_envelope' | 'mobile_plane'

type SampleParams = { project_id: ProjectId; sample_id: SampleId }

// GA4 に渡す項目はイベントごとに限定する。DOM やコンテンツの本文は渡さない。
export type AnalyticsEvents = {
  theme_change: { from_theme: Theme; to_theme: Theme }
  language_change: { from_language: Language; to_language: Language }
  signature_interact: { interaction_type: 'hover' | 'open_qr' }
  contact_interact: { interaction_type: 'hover' }
  contact_click: { contact_control: ContactControl }
  qr_interact: { interaction_type: 'hover' | 'press' }
  business_card_open: { card_side: CardSide }
  artwork_open: { artwork_id: ArtworkId }
  artwork_zoom: { artwork_id: ArtworkId; zoom_direction: 'in' | 'out' }
  sample_open: SampleParams
  sample_playback: SampleParams & { playback_action: PlaybackAction }
  sample_copy: SampleParams
  section_view: { section_id: SectionId }
}
