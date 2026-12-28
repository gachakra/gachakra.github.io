import { useId } from 'react'

/**
 * ヘッダーと QR に同じ手描きの「の」を置く。字形を共有し、表示位置と添え字だけを切り替える。
 * SVG 自体は装飾として扱い、操作の意味やリンク名は外側の要素に委ねる。
 */
export function NotonzaSignature({ variant }: { variant: 'header' | 'qr' }) {
  // Only the header centres the curve on the gallery edge. The QR keeps its original viewport.
  const header = variant === 'header'

  return (
      <svg className={header ? 'header-signature-mark' : 'qr-signature'}
           xmlns="http://www.w3.org/2000/svg"
           viewBox={header ? '-0.166667 0.1875 88 73' : '0 0 88 73'}
           aria-hidden="true"
           focusable="false"
      >
        <path fill="currentColor"
              fillRule="evenodd"
              d="M33 1.5 Q27 3 21 6.5 Q15 10 12 13 Q9 16 5.5 21.5 Q2 27 1 31 Q0 35 0 41 Q0 47 2.5 53 Q5 59 8.5 61.5 Q12 64 16.5 64 Q21 64 23 63 Q25 62 31.5 55 Q38 48 38 47 Q38 46 39 45 Q40 44 44 35.5 Q48 27 48 25.5 Q48 24 49 22 Q50 20 50 14.5 Q50 9 52 8.5 Q54 8 59.5 10.5 Q65 13 68.5 17 Q72 21 73.5 25 Q75 29 75 35.5 Q75 42 72.5 47 Q70 52 66.5 55.5 Q63 59 59 61.5 Q55 64 50 65.5 Q45 67 44 68 Q43 69 43 70.5 Q43 72 43.5 72.5 Q44 73 49 73 Q54 73 60 71 Q66 69 69.5 67 Q73 65 78 59.5 Q83 54 84.5 51 Q86 48 87 44 Q88 40 87.5 33.5 Q87 27 85 22 Q83 17 79 12.5 Q75 8 67.5 4.5 Q60 1 49.5 0.5 Q39 0 33 1.5Z M32.5 10.5 Q39 8 39.5 8.5 Q40 9 40 12.5 Q40 16 36.5 26 Q33 36 30 40.5 Q27 45 23.5 48.5 Q20 52 18 52.5 Q16 53 13 49 Q10 45 10 41 Q10 37 12 31 Q14 25 20 19 Q26 13 32.5 10.5Z"
        />
        {header && <Rz/>}
      </svg>
  )
}

/**
 * ヘッダー用の「rz」は画像の不透明度をマスクに使い、色を「の」と同じ currentColor から取る。
 * 同じ文書内で別のマスクを参照しないよう、インスタンスごとに固有の ID を使う。
 * 「の」の中心をずらさず、13% に縮めた「rz」を右端から張り出させる。
 */
function Rz() {
  const maskId = useId()

  return (
      <>
        <defs>
          <mask id={maskId}
                maskUnits="userSpaceOnUse"
                x="78"
                y="61"
                width="19"
                height="12"
                style={{ maskType: 'alpha' }}
          >
            <image href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABYAAAAeCAYAAAAo5+5WAAAAv0lEQVR4AbXBMS7DYRgH4Mcv/9HgGL2BM1hqMRASq80BDGJwAJMewNCVSFhsBpygl2DqATQx0ETT70v6Ps/W8+nBLt6sdoSpX9s4wTlGll3gC5NBnzPcWu3aj71Bu3uMtfmMNvcYa/cxWO8SI33uYr2RPq+Yx+Y9WYjNe7Ew6DfDDSaWHWIH7xYGfR6w739Tf0S7GY41inZXmGsU7R51iDYzzHWIIlEkikSRKBJFokgUiSJRJIpEkSgSRaJIFPkGqX4a1ey+kJMAAAAASUVORK5CYII="
                   x="79.26423"
                   y="62.37843"
                   width="6.72398"
                   height="9.16907"
                   preserveAspectRatio="none"
            />
            <image href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABsAAAAeCAYAAADdGWXmAAABA0lEQVR4Ab3BIU6CYRgA4Md3RCqBG/w3sDiCRS0mA81pkgNo0IzBC/gnTY5oMAjF4DgENzBYOYBuuomKfN/P5vc8G+PDgyuc+l8D1KGgUFAoKBQUCgoFtXCGM831MZJ2i9q7sJ4djKRNcexTaG4TY2kz7FkQmqnwIO0V25hbEPJ1cY+OtB5e/BDytPGEStouZpYIaW08opI2wMQfQtodtqRdoLZCWO0G+9JucSkh/O0cR9KmOJYhLHeCobQZ9mQKv/VxLe0V25jLFL7bwUieHl40EL5UGMuzi5mGwocKz/IMMLGGQBf36Ei7QG1NLTyhkmeIofUMApVCQkGhoFBQKCgU9Abz7CnC3ITkfwAAAABJRU5ErkJggg=="
                   x="86.85366"
                   y="62.37843"
                   width="8.25216"
                   height="9.16907"
                   preserveAspectRatio="none"
            />
          </mask>
        </defs>
        <rect x="78"
              y="61"
              width="19"
              height="12"
              fill="currentColor"
              mask={`url(#${maskId})`}
        />
      </>
  )
}
