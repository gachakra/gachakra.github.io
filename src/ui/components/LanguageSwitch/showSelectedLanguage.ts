/**
 * 文書の言語に合わせて、指定範囲に出力済みの日英の本文を切り替える。
 * 静的 HTML と、ダイアログを開いた後に挿入されるサンプルの補足に同じ条件を使う。
 */
export function showSelectedLanguage(root: ParentNode) {
  const language = document.documentElement.lang
  root.querySelectorAll<HTMLElement>('[data-language]').forEach(element => {
    element.hidden = element.dataset.language !== language
  })
}
