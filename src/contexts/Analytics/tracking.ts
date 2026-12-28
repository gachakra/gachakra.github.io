import type { Language } from '@/stores/language/Language'
import type { Theme } from '@/stores/theme/Theme'
import type {
  ArtworkId, CardSide, ContactControl, PlaybackAction, ProjectId, SampleId, SectionId,
} from './events'
import { currentTrackingSignal, sendEvent } from './googleAnalytics'

/**
 * 色見本の選択で配色が変わった場合に、変更前後のテーマ ID を記録する。
 * 現在の色をもう一度押しても変更には数えない。
 */
export function trackThemeChange({ from, to }: { from: Theme; to: Theme }) {
  if (from !== to) {
    sendEvent('theme_change', { from_theme: from, to_theme: to })
  }
}

/**
 * ボタンで選んだ言語が、直前の選択と異なる場合だけ記録する。
 */
export function trackLanguageChange({ from, to }: { from: Language; to: Language }) {
  if (from !== to) {
    sendEvent('language_change', { from_language: from, to_language: to })
  }
}

/**
 * ヘッダーの「の」へのホバーと、そこから QR ページを開く操作を区別する。
 * open_qr はリンクを操作した時点で記録する。
 */
export function trackSignatureInteraction({ type }: { type: 'hover' | 'open_qr' }) {
  sendEvent('signature_interact', { interaction_type: type })
}

/**
 * デスクトップの連絡先でアドレスの表示条件を満たしたホバーを記録する。
 * メールを開く操作は別に数える。
 */
export function trackContactHover() {
  sendEvent('contact_interact', { interaction_type: 'hover' })
}

/**
 * 連絡先を操作した箇所を記録する。メールアプリの起動や送信の成否は判定しない。
 */
export function trackContactClick({ control }: { control: ContactControl }) {
  sendEvent('contact_click', { contact_control: control })
}

/**
 * QR ページ上でのホバーとタッチによる押下を区別する。QR の読み取りは計測対象に含めない。
 */
export function trackQrInteraction({ type }: { type: 'hover' | 'press' }) {
  sendEvent('qr_interact', { interaction_type: type })
}

/**
 * 名刺を拡大表示したときに、開いた面を記録する。名刺の自動再生中の面の切替は含めない。
 */
export function trackBusinessCardOpen({ side }: { side: CardSide }) {
  sendEvent('business_card_open', { card_side: side })
}

/**
 * ギャラリーから開いた作品を、画像の URL に依存しない掲載用 ID で記録する。
 */
export function trackArtworkOpen({ artworkId }: { artworkId: ArtworkId }) {
  sendEvent('artwork_open', { artwork_id: artworkId })
}

/**
 * 表示中の作品に対する拡大・縮小の方向を記録する。倍率や操作位置は渡さない。
 */
export function trackArtworkZoom({ artworkId, direction }: { artworkId: ArtworkId; direction: 'in' | 'out' }) {
  sendEvent('artwork_zoom', { artwork_id: artworkId, zoom_direction: direction })
}

/**
 * サンプルを開いた後の操作も元のプロジェクトに紐付けるための対応表。
 * サンプル追加時に所属先の指定が漏れていれば、型検査で検出できる。
 */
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

/**
 * 画面から受け取った文字列のうち、対応表に直接登録したサンプル ID だけを受け付ける。
 */
function isSampleId(id: string | undefined): id is SampleId {
  return id !== undefined && Object.hasOwn(projects, id)
}

/**
 * 表示・再生・コピーのどの操作にも、同じ対応表から所属プロジェクトを付ける。
 */
function sampleParams(sampleId: SampleId) {
  return { project_id: projects[sampleId], sample_id: sampleId }
}

/**
 * ダイアログで開いたサンプルを記録する。登録のない ID は計測から除外する。
 */
export function trackSampleOpen({ sampleId }: { sampleId: string }) {
  if (isSampleId(sampleId)) {
    sendEvent('sample_open', sampleParams(sampleId))
  }
}

/**
 * サンプルの一時停止・再開・再生し直しを、ダイアログを開く操作と分けて記録する。
 */
export function trackSamplePlayback({ sampleId, action }: { sampleId: SampleId; action: PlaybackAction }) {
  sendEvent('sample_playback', { ...sampleParams(sampleId), playback_action: action })
}

/**
 * コピーを開始した時点のサンプルと計測期間を、完了後の通知に引き継ぐ。
 * 完了を待つ間に計測が停止した場合は、すでに再開していても記録しない。
 *
 * @returns クリップボードへの書き込みに成功したときに呼ぶ関数。
 */
export function prepareSampleCopyTracking({ sampleId }: { sampleId: string | undefined }) {
  const signal = currentTrackingSignal()
  return function trackSampleCopy() {
    if (signal && !signal.aborted && isSampleId(sampleId)) {
      sendEvent('sample_copy', sampleParams(sampleId))
    }
  }
}

/**
 * 閲覧条件を満たしたホームの区画を記録する。表示時間の判定と重複の除外は監視側で行う。
 */
export function trackSectionView({ sectionId }: { sectionId: SectionId }) {
  sendEvent('section_view', { section_id: sectionId })
}
