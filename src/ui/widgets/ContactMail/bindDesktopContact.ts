import { getContactAddress } from './activateContactMail'
import { observeContactLayout } from './observeContactLayout'

/**
 * 操作領域の半分の高さ、画面下端の余白、フッターに並ぶときの縦横の光学補正（CSS px）。
 * 図柄の見た目を調整しても操作領域が画面や SNS 列に食い込まないように使い分ける。
 */
const halfTarget = 22
const bottomInset = 12
const footerOpticalOffset = 3
const footerHorizontalInset = 1

/**
 * デスクトップのメールリンクを同じ Shell のヘッダーとフッターに合わせ、操作中に宛先を表示する。
 * リンクの起動は React 側で扱う。ここで書き込む配置と宛先は、返した解除処理ですべて外す。
 */
export function bindDesktopContact(contact: HTMLAnchorElement, address: HTMLSpanElement) {
  const shell = contact.closest('.container')
  const header = shell?.querySelector('.site-header')
  const railX = header?.querySelector('.social-rail a[aria-label="X"]')
  const railXMark = railX?.querySelector<HTMLElement>('.social-rail-icon--x')
  const footerRow = shell?.querySelector<HTMLElement>('.sns-icons')
  const footerX = footerRow?.querySelector('.footer-social-link--x')
  const footerFacebook = footerRow?.querySelector('.footer-social-link--facebook')
  if (!header || !railX || !footerX || !footerFacebook || !footerRow) {
    return
  }

  const diagonalAddress = Boolean(shell?.querySelector('.qr-page-content'))
  address.classList.toggle('is-diagonal', diagonalAddress)

  let footerExtension = 0
  let clearAddressTimer: number | undefined

  /**
   * アイコンとラベルの間も同じリンクなので、ホバーかフォーカス表示が続く限り宛先を保つ。
   * 解除時は href を直ちに外す。紙飛行機と「の」が現在の高さから着地できるよう、
   * ラベルの文字列だけはフェード終了まで残し、再進入時に消去を取り消す。
   */
  const syncAddress = () => {
    window.clearTimeout(clearAddressTimer)
    if (contact.matches('.is-positioned:is(:hover, :focus-visible)')) {
      const value = getContactAddress()
      if (address.textContent !== value) {
        address.textContent = value
      }
      contact.setAttribute('href', `mailto:${value}`)
      contact.classList.add('is-address-active')
      layout.schedule()
      return
    }

    contact.classList.remove('is-address-active')
    contact.removeAttribute('href')

    // 動きを減らす設定を含め、実際の遷移時間に 20ms の猶予を足す。
    const duration = getComputedStyle(address).transitionDuration.split(',')[0].trim()
    const durationMs = parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000)
    clearAddressTimer = window.setTimeout(() => {
      address.textContent = ''
    }, (Number.isFinite(durationMs) ? durationMs : 0) + 20)
  }

  /**
   * 幅の補正値は 0.1px 単位。計測に伴う小さな揺れで ResizeObserver を再発火させない。
   */
  const setFooterExtension = (value: number) => {
    if (Math.abs(value - footerExtension) < 0.1) {
      return
    }

    footerExtension = value
    if (value === 0) {
      footerRow.style.removeProperty('--contact-footer-extension')
    }
    else {
      footerRow.style.setProperty('--contact-footer-extension', `${value}px`)
    }
  }

  const reset = () => {
    window.clearTimeout(clearAddressTimer)
    contact.classList.remove('is-positioned', 'has-address-space', 'is-address-active')
    contact.removeAttribute('href')
    address.textContent = ''
    contact.style.removeProperty('--contact-mail-x')
    contact.style.removeProperty('--contact-mail-y')
    contact.style.removeProperty('--contact-mail-target-width')
    setFooterExtension(0)
  }

  /**
   * 文字の出現時の移動を除いた座標で 4px の余白を確認する。
   * ラベルだけが収まらないときはリンクの位置と操作を維持する。
   */
  const hasAddressSpace = (y: number, rail: DOMRect) => {
    if (!address.textContent) {
      return false
    }

    const addressTop = y - halfTarget + address.offsetTop
    if (diagonalAddress) {
      // QR ページだけは左上 45° に傾けたラベルの遠い角を固定ヘッダーと照合する。
      const pivot = addressTop + address.offsetHeight
      const top = pivot - (address.offsetHeight + address.offsetWidth / 2) * Math.SQRT1_2
      return top >= header.getBoundingClientRect().bottom + 4
    }

    // X のホバー移動や広い操作領域に引きずられないよう、中央にある図柄の高さを使う。
    const markHeight = railXMark?.offsetHeight ?? 0
    const visualBottom = markHeight > 0 ? rail.top + (rail.height + markHeight) / 2 : rail.bottom
    return addressTop >= visualBottom + 4
  }

  /**
   * ヘッダーの X と同じ縦軸にリンクを置き、画面下端からフッターの列へ合流させる。
   * 短い画面では SNS 列との重なりを避け、操作領域が収まらなければ配置を解除する。
   */
  const update = (visible: boolean) => {
    if (!visible) {
      reset()
      return
    }

    const rail = railX.getBoundingClientRect()
    const upper = rail.bottom + halfTarget
    const lower = document.documentElement.clientHeight - halfTarget
    if (rail.width <= 0 || upper > lower) {
      reset()
      return
    }

    // EXTERNAL が待機位置に届くまでは画面下で待ち、以降は X の中心より少し下を追う。
    const footer = footerX.getBoundingClientRect()
    const restingY = Math.max(upper, lower - bottomInset)
    const footerCenter = footer.top + footer.height / 2
    const y = Math.max(upper, Math.min(restingY, footerCenter + footerOpticalOffset))

    const railCenter = rail.left + rail.width / 2
    const footerXCenter = footer.left + footer.width / 2
    const facebook = footerFacebook.getBoundingClientRect()
    const footerPitch = footerXCenter - (facebook.left + facebook.width / 2)

    // 罫線の左端を保ち、既に適用した延長分を実測値から引いて補正の累積を防ぐ。
    const baseXCenter = footerXCenter - footerExtension
    const desiredXCenter = railCenter - footerPitch - footerHorizontalInset
    setFooterExtension(Math.round((desiredXCenter - baseXCenter) * 10) / 10)

    contact.style.setProperty('--contact-mail-x', `${railCenter}px`)
    contact.style.setProperty('--contact-mail-y', `${y}px`)
    contact.style.setProperty('--contact-mail-target-width', `${rail.width}px`)
    contact.classList.add('is-positioned')

    // 履歴復元や再配置では、ポインターやフォーカスのイベントを経ずに表示条件が変わり得る。
    if (contact.matches(':hover, :focus-visible') !== contact.classList.contains('is-address-active')) {
      syncAddress()
    }
    contact.classList.toggle('has-address-space', hasAddressSpace(y, rail))
  }

  const layout = observeContactLayout(
      '(min-width: 769px) and (min-height: 480px) and (hover: hover) and (pointer: fine)',
      [header, footerRow, address],
      update,
  )
  const listeners = new AbortController()
  for (const type of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
    contact.addEventListener(type, syncAddress, { signal: listeners.signal })
  }

  return () => {
    listeners.abort()
    layout.dispose()
    reset()
    address.classList.remove('is-diagonal')
  }
}
