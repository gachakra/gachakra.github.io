/**
 * 名刺の表裏を PC 用のタイミングで連動させる条件。幅に加えて主ポインターの精度とホバーの可否を見る。
 * 静的 HTML から React へ引き継ぐ際も同じ判定を使い、開始距離と計測の起点を変えない。
 */
export const desktopCardQuery = '(min-width: 769px) and (hover: hover) and (pointer: fine)'

/**
 * PC 条件を満たさないときに再生の合図とする、初期位置からの上下いずれかへの変位（CSS px）。
 */
export const mobileStartDistance = 18
