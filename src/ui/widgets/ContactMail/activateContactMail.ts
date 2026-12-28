import type { KeyboardEvent, MouseEvent } from 'react'

/**
 * 表示とメール作成で使う同じ宛先を、利用者の操作時に組み立てる。
 * 断片化は単純な自動収集を避けるためのもので、公開アドレスの秘匿は意図しない。
 */
export function getContactAddress() {
  return [
    'gachakra',
    '.',
    'kangin',
    '@',
    'notonza',
    '.dev',
  ].join('')
}

/**
 * 三つのメールリンクの click と Enter に応じる。href があればブラウザーに任せ、
 * ホバーやフォーカスを経ずに操作された場合とモバイルでのみ直接 mailto を開く。
 * notonza:contact-activate は利用者の操作を示し、起動の成否や宛先は通知しない。
 */
export function activateContactMail(event: MouseEvent<HTMLAnchorElement> | KeyboardEvent<HTMLAnchorElement>) {
  const link = event.currentTarget
  const nativeLink = link.hasAttribute('href')

  // href のあるリンクでは Enter に続いて発生する click だけを数える。
  if ('key' in event && (event.key !== 'Enter' || event.repeat || nativeLink)) {
    return
  }

  link.dispatchEvent(new Event('notonza:contact-activate'))
  if (!nativeLink) {
    event.preventDefault()
    window.location.href = `mailto:${getContactAddress()}`
  }
}
