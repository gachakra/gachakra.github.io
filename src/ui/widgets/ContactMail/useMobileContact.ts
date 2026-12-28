import { useEffect, useRef, useState } from 'react'
import { observeContactLayout } from './observeContactLayout'

/**
 * 動く SVG の代わりに静止したリンクとヘッダーとの距離で、封筒の開閉と紙飛行機の浮遊を決める。
 * 各リンクが自身の表示状態を持ち、モバイル配置を外れたら初期状態に戻す。
 */
export function useMobileContact(mark: 'envelope' | 'plane') {
  const linkRef = useRef<HTMLAnchorElement>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const link = linkRef.current
    const header = link?.closest('.container')?.querySelector('.site-header')
    if (!link || !header) {
      return
    }

    /**
     * 判定の上端は固定ヘッダーの下端。スクロール方向が変わっても同じフレームの矩形を使う。
     */
    const update = (visible: boolean) => {
      if (!visible) {
        setActive(false)
        return
      }

      const top = Math.max(0, header.getBoundingClientRect().bottom)
      const rect = link.getBoundingClientRect()
      if (mark === 'envelope') {
        // ヘッダーの下端から 36px で開き、戻りは 48px を超えて閉じる。境界での点滅を防ぐ。
        setActive(open => rect.top <= top + (open ? 48 : 36))
      }
      else {
        // ヘッダー下に操作領域の一部でも見えている間は浮遊を続ける。
        setActive(rect.bottom > top && rect.top < document.documentElement.clientHeight)
      }
    }

    const layout = observeContactLayout(
        '(max-width: 768px), (hover: none), (pointer: coarse)',
        [header, link],
        update,
    )
    return layout.dispose
  }, [mark])

  return { linkRef, active }
}
