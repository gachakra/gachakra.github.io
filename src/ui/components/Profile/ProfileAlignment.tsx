'use client'

import { useLayoutEffect } from 'react'

/**
 * 屋号の各文字の左端を、プロフィールの組版に使う CSS px に換算する。
 * 文字を span で分割すると字間が変わり得るため、すでに組まれた文字列の範囲を測る。
 */
function alignColumns(container: HTMLElement, header: HTMLElement, latin: Text, suffix: Text) {
  const origin = header.getBoundingClientRect().left
  const range = document.createRange()

  function align(text: Text, index: number, property: string) {
    range.setStart(text, index)
    range.setEnd(text, index + 1)
    const offset = range.getBoundingClientRect().left - origin
    if (Number.isFinite(offset)) {
      container.style.setProperty(property, offset + 'px')
    }
  }

  // About Me は末尾の a、Professional Experience は會の軸に合わせる。
  align(latin, latin.length - 1, '--wordmark-about-offset')
  align(suffix, 0, '--wordmark-sho-offset')
  align(suffix, 1, '--wordmark-kai-offset')
}

/**
 * プロフィールがある間だけ屋号を測る。本文は Server Component で出力したまま、
 * フォント読込や幅の変化に合わせて親の CSS 変数を更新する。屋号の構造が違うときは CSS の既定値を使う。
 */
export function ProfileAlignment() {
  useLayoutEffect(() => {
    const container = document.querySelector<HTMLElement>('.container')
    const header = container?.querySelector<HTMLElement>('.site-header')
    const name = header?.querySelector('.site-title-name')
    const suffix = header?.querySelector('.site-title-link > span:last-child')
    const latin = name?.lastChild
    const characters = suffix?.firstChild
    if (!container || !header || !name || !suffix
        || !(latin instanceof Text) || latin.data !== 'Notonza'
        || !(characters instanceof Text) || characters.data !== '商會') {
      return
    }

    const controller = new AbortController()
    const { signal } = controller
    const measure = () => {
      if (!signal.aborted) {
        alignColumns(container, header, latin, characters)
      }
    }

    measure()
    const observer = window.ResizeObserver && new ResizeObserver(measure)
    observer?.observe(header)
    observer?.observe(name)
    observer?.observe(suffix)
    window.addEventListener('resize', measure, { signal })
    void document.fonts?.ready.then(measure)

    return () => {
      // 解除できない fonts.ready の完了通知でも、離れたページを再計測しない。
      controller.abort()
      observer?.disconnect()
      container.style.removeProperty('--wordmark-about-offset')
      container.style.removeProperty('--wordmark-sho-offset')
      container.style.removeProperty('--wordmark-kai-offset')
    }
  }, [])

  return null
}
