'use client'

import { useLayoutEffect, useRef } from 'react'
import type { Sample } from '@/content/software-projects/samples'
import { bindSampleDialog } from './bindSampleDialog'

/**
 * 各プロジェクトのサンプルを一つの Dialog で開くための枠を用意する。
 * React は枠と操作ボタンを描画し、選択したカードに応じた見出しと本文の差し替えは
 * {@link bindSampleDialog} に委ねる。samples の更新時には以前の Listener も解除する。
 */
export function SampleDialog({ samples }: { samples: readonly Sample[] }) {

  const dialogRef = useRef<HTMLDialogElement>(null)

  // Server から届いた Content と同じ Commit で Listener を更新する。
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (dialog) {
      return bindSampleDialog(dialog, samples)
    }
  }, [samples])

  return (
      <dialog
          ref={dialogRef}
          className="sample-dialog"
          id="sample-dialog"
          aria-labelledby="sample-dialog-title"
      >
        <div className="sample-dialog-shell">

          <div className="sample-dialog-header">
            <h2 id="sample-dialog-title"
                tabIndex={-1}
                autoFocus
            />
            <div className="sample-dialog-actions">
              <button
                  type="button"
                  id="sample-copy"
                  className="sample-copy-button"
                  hidden
              >
                <svg width="20"
                     height="20"
                     viewBox="0 0 24 24"
                     fill="none"
                     stroke="currentColor"
                     strokeWidth="1.8"
                     strokeLinecap="round"
                     strokeLinejoin="round"
                     aria-hidden="true"
                     focusable="false"
                >
                  <rect
                      x="8"
                      y="8"
                      width="12"
                      height="12"
                      rx="2"
                  />
                  <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>
                </svg>
                <span className="visually-hidden"
                      lang="ja"
                      data-language="ja"
                      hidden
                >
                  コードをコピー
                </span>
                <span className="visually-hidden"
                      lang="en"
                      data-language="en"
                >
                  Copy code
                </span>
              </button>
              <button type="button" id="sample-close">
                <span lang="ja"
                      data-language="ja"
                      hidden
                >
                  閉じる
                </span>
                <span lang="en" data-language="en">Close</span>
              </button>
            </div>
            <p className="sample-tap-hint">
              <span lang="ja"
                    data-language="ja"
                    hidden
              >
                タップで閉じる
              </span>
              <span lang="en" data-language="en">Tap to close</span>
            </p>
            <p className="sample-status"
               id="sample-status"
               role="status"
            />
          </div>

          <div className="sample-dialog-content" id="sample-dialog-content"/>

        </div>
      </dialog>
  )
}
