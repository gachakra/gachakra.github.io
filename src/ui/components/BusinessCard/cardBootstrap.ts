import { desktopCardQuery, mobileStartDistance } from './cardScroll'

/**
 * 初回の表示・スクロール・マウス操作を Performance Mark で BusinessCardImages に引き渡す。
 * 開始操作を記録したとき、React が監視を引き継いだとき、またはページを離れるときに監視を終える。
 * 初回表示から hydration までに経過した時間も無操作の 3.5 秒に含める。
 */
export const cardBootstrap = `(() => {
  const cards = document.querySelector('.business-card .images');
  const front = cards?.querySelector('img');
  if (!front || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const controller = new AbortController();
  const { signal } = controller;
  const initialY = Math.max(0, scrollY);
  const desktop = matchMedia('${desktopCardQuery}');
  performance.mark('card-scroll-origin', { detail: initialY });
  let visible = false;
  const recordView = () => {
    if (!visible || document.hidden || !front.complete || !front.naturalWidth || signal.aborted) {
      return;
    }
    performance.mark('card-first-view');
    observer.disconnect();
    front.removeEventListener('load', recordView);
    document.removeEventListener('visibilitychange', recordView);
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    recordView();
  }, { threshold: .25 });
  const stop = () => {
    observer.disconnect();
    controller.abort();
  };
  observer.observe(front);
  front.addEventListener('load', recordView, { signal });
  document.addEventListener('visibilitychange', recordView, { signal });
  window.addEventListener('scroll', () => {
    const distance = desktop.matches ? 1 : ${mobileStartDistance};
    if (!document.hidden && Math.abs(Math.max(0, scrollY) - initialY) >= distance) {
      performance.mark('card-early-scroll');
      stop();
    }
  }, { signal, passive: true });
  cards.addEventListener('pointerover', event => {
    if (!document.hidden && event.pointerType === 'mouse' && event.target.matches('.image-preview > img')
        && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      performance.mark('card-early-hover');
      stop();
    }
  }, { signal, passive: true });
  window.addEventListener('pagehide', stop, { signal });
  document.addEventListener('card-playback-ready', stop, { signal });
})();`
