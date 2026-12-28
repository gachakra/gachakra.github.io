import type { Artwork } from '@/content/artworks/artworks'
import type { samples } from '@/content/software-projects/samples'
import type { Theme } from '@/stores/theme/Theme'

/**
 * 言語切替の前後で比較する文書の言語。ボタン上の表記と異なり、日本語は ja とする。
 */
export type Language = 'ja' | 'en'

/**
 * 拡大した名刺の面を識別する data-card-side の値。
 */
export type CardSide = 'front' | 'back'

/**
 * 作品の差し替えや画像名の変更に左右されない、掲載データと共通の作品 ID。
 */
export type ArtworkId = Artwork['id']

/**
 * サンプル一覧から導出する ID。追加時には計測用のプロジェクト対応表にも項目が必要になる。
 */
export type SampleId = typeof samples[number]['id']

/**
 * サンプルの所属先と、プロジェクト紹介の見出しへの到達を結び付ける ID。
 */
export type ProjectId = 'nune' | 'enumex' | 'uriex'

/**
 * ホームで到達を測る区画。プロジェクト紹介は各プロジェクトを一つの区画として扱う。
 */
export type SectionId = ProjectId | 'business_card' | 'about' | 'experience' | 'tech_stack' | 'artwork' | 'footer'

/**
 * サンプル再生中の操作。途中からの再開と先頭からの再生し直しを区別する。
 */
export type PlaybackAction = 'pause' | 'resume' | 'replay'

/**
 * 同じメール連絡先をどの操作部から開いたかを区別する。
 */
export type ContactControl = 'desktop' | 'mobile_envelope' | 'mobile_plane'

type SampleParams = { project_id: ProjectId; sample_id: SampleId }

/**
 * サイトの操作と閲覧について、イベント名ごとに許可するパラメーターを定める。
 * 操作の初回・反復を示す interaction_stage は呼び出し側から受け取らず、送信時に付ける。
 * DOM や掲載内容の本文は送信対象に含めない。
 */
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
