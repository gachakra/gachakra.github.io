import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { bindArtworkDialog } from './bindArtworkDialog'

/**
 * 名刺と作品一覧は開く操作と読み込みを共有する。作品だけをキーボードで操作できる Dialog にする。
 */
type ViewerProps = {
  container: RefObject<HTMLDivElement | null>
  kind: 'card' | 'artwork'
}

/**
 * 一回の表示に対応する画像。ブラウザーが選んだプレビューを先に出し、
 * 高解像度版をデコードできたときだけ同じ img の表示を切り替える。
 * 閉じた後や次の表示に、以前の読み込み結果を反映しない。
 */
function ViewerImage({ source, artwork }: { source: HTMLImageElement; artwork: boolean }) {
  const [src, setSrc] = useState(source.currentSrc || source.src)

  useEffect(() => {
    const fullSrc = source.dataset.fullSrc
    if (!fullSrc) {
      return
    }

    let active = true
    const full = new Image()
    full.src = fullSrc
    full.decode().then(() => {
      if (active) {
        setSrc(full.src)
      }
    }).catch(() => {
      // 読み込み失敗時もプレビューをそのまま使える。
    })

    return () => {
      active = false
      full.removeAttribute('src')
    }
  }, [source])

  return (
      <img src={src}
           alt={source.alt}
           draggable={artwork ? false : undefined}
      />
  )
}

/**
 * 操作の識別子を表示順や翻訳されたボタン名から独立させる。
 */
type ToolButtonProps = {
  action: 'zoom-out' | 'zoom-in' | 'fit' | 'close'
  name: string
  children: ReactNode
}

/**
 * 画像を開いた時点の言語で、操作名とツールチップを揃える。
 * 倍率に応じた disabled、倍率の表示とヒントの可視性は bindArtworkZoom が初期表示から管理する。
 */
function ToolButton({ action, name, children }: ToolButtonProps) {
  return (
      <button
          type="button"
          title={name}
          aria-label={name}
          data-viewer-action={action}
      >
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             strokeWidth="1.7"
             strokeLinecap="round"
             strokeLinejoin="round"
             aria-hidden="true"
        >
          {children}
        </svg>
      </button>
  )
}

/**
 * 指定された領域の画像にだけ拡大操作を結び付け、選択中の一枚を body 直下に表示する。
 * 名刺の時計はこの位置に現れる .enlarged-img を監視する。作品名の長押しが capture で
 * 抑止した click はここに届かず、短いタップだけが開く操作になる。
 */
export function ImageViewer({ container, kind }: ViewerProps) {
  const artwork = kind === 'artwork'
  const dialog = useRef<HTMLDialogElement>(null)
  const [selection, setSelection] = useState<{ source: HTMLImageElement; ja: boolean } | null>(null)

  useEffect(() => {
    const images = container.current?.querySelectorAll<HTMLImageElement>('img.zoomable')
    if (!images) {
      return
    }

    const listeners = new AbortController()
    const { signal } = listeners
    for (const source of images) {
      const open = () => setSelection({ source, ja: document.documentElement.lang === 'ja' })
      source.addEventListener('click', open, { signal })

      // JavaScript が動かない場合は通常の画像として読めるよう、操作と一緒にボタンの役割を付ける。
      if (artwork) {
        source.tabIndex = 0
        source.setAttribute('role', 'button')
        source.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            open()
          }
        }, { signal })
      }
    }

    return () => {
      listeners.abort()
      if (artwork) {
        for (const image of images) {
          image.removeAttribute('tabindex')
          image.removeAttribute('role')
        }
      }
    }
  }, [container, artwork])

  // 表示の開始を元画像に一度だけ通知する。高解像度版の読み込みや倍率変更は別の操作。
  useLayoutEffect(() => {
    if (!selection) {
      return
    }
    const { source } = selection
    const release = dialog.current ? bindArtworkDialog(dialog.current, source) : undefined
    source.dispatchEvent(new Event('notonza:image-open'))
    return release
  }, [selection])

  if (!selection) {
    return null
  }

  const { source, ja } = selection
  const image = <ViewerImage key={source.src} source={source} artwork={artwork}/>
  if (!artwork) {
    // document の click で名刺側が直下の画像を調べる前に、重なっている拡大表示を取り除く。
    return createPortal(
        <div className="enlarged-img"
             onClick={() => flushSync(() => setSelection(null))}
        >
          {image}
        </div>,
        document.body,
    )
  }

  const label = (en: string, jp: string) => ja ? jp : en
  const lens = (
      <>
        <circle cx="10" cy="10" r="6.5"/>
        <path d="m15 15 6 6"/>
      </>
  )

  return createPortal(
      <dialog
          ref={dialog}
          className="artwork-viewer"
          aria-label={source.alt}
          onClose={event => {
            // close は非同期。再び開いていれば前回の通知では閉じない。
            if (!event.currentTarget.open) {
              setSelection(null)
            }
          }}
      >
        <div className="artwork-viewer-viewport"
             tabIndex={0}
             autoFocus
             aria-label={label(
                 'Artwork. Click to zoom in, Shift-click to zoom out, drag or scroll to pan, Escape to close.',
                 'イラスト。クリックで拡大、Shift＋クリックで縮小、ドラッグまたはスクロールで移動、Escで閉じる。'
             )}
        >
          <div className="artwork-viewer-stage">{image}</div>
        </div>

        <div className="artwork-viewer-toolbar">
          <ToolButton action="zoom-out" name={label('Zoom out', '縮小')}>
            {lens}
            <path d="M7 10h6"/>
          </ToolButton>
          <output className="artwork-viewer-scale" aria-live="polite"/>
          <ToolButton action="zoom-in" name={label('Zoom in', '拡大')}>
            {lens}
            <path d="M7 10h6m-3-3v6"/>
          </ToolButton>
          <ToolButton action="fit" name={label('Fit entire image', '全体表示')}>
            <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>
            <rect x="8" y="8" width="8" height="8"/>
          </ToolButton>
          <ToolButton action="close" name={label('Close', '閉じる')}>
            <path d="m6 6 12 12M18 6 6 18"/>
          </ToolButton>
        </div>
        <span className="artwork-viewer-zoom-hint" aria-hidden="true">
          {label('Shift + click to zoom out', 'Shift + クリックで縮小')}
        </span>
      </dialog>,
      document.body,
  )
}
