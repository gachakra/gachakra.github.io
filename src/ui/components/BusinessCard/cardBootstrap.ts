import { desktopCardQuery, mobileStartDistance } from './cardScroll'

// 静的 HTML の初回表示から hydration までの開始合図だけを拾う。
// 画像の表示時刻を記録し、React の準備時間を無操作の 3.5 秒に上乗せしない。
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
