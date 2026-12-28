/**
 * QR の粒子表現とホームへの遷移を、入力方法に応じて制御する。
 * ホバー可能な高精度ポインターの環境ではリンクを残す。タッチはその環境でも演出専用とする。
 * 操作状態と粒子の座標はこの文書内だけで持ち、ページを離れる際に描画を止める。
 */
(() => {
    const link = document.querySelector('.qr-code-link');
    const modules = link?.querySelector('.qr-code-modules');
    if (!link || !modules) return;

    const desktop = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const homeHref = link.getAttribute('href');
    const homeLabel = link.getAttribute('aria-label');
    const movementTolerance = 10;
    let press = null;
    let touchClick = false;
    let hovered = false;

    /**
     * 粒子の原点は余白を除いた 29 × 29 の図柄の中心。親要素で図柄を右と下へ 4 単位ずつずらしている。
     * 各要素の中心を表す x, y は固定し、そこからの変位 dx, dy だけを SVG に反映する。
     * 余白込みで 37 単位。三つの位置検出パターンは中心ごとゆっくり動かし、アクセントの粒は速く動かす。
     */
    const particles = Array.from(modules.children, mark => {
        const finder = mark.classList.contains('qr-particle-finder');
        const rect = finder ? mark.querySelector('.qr-finder') : mark;
        const x = +rect.getAttribute('x') + rect.getAttribute('width') / 2 - 14.5;
        const y = +rect.getAttribute('y') + rect.getAttribute('height') / 2 - 14.5;
        return { mark, finder, accent: mark.classList.contains('qr-accent'), x, y, dx: 0, dy: 0 };
    });

    const random = () => Math.random() * 2 - 1;
    const returnTime = 230;
    const historyReturnTime = 960;
    let frame = 0;
    let returnDuration = 0;
    let departure = null;
    let start = 0;
    let theme = '';
    let span = 0;

    /**
     * 拡散・復帰中の SVG を、スクロールやリサイズ後のリンク位置に合わせる。
     * 遠くへ飛ぶ粒子用に、画面の長辺を余白込みの viewBox と同じ単位に換算しておく。
     * リンクの正方形を元の位置に残し、粒子が遠くに飛んでもスクロール範囲が広がらないようにする。
     */
    function positionField() {
        if (!link.classList.contains('is-in-flight')) return;
        const { left, top, width } = link.getBoundingClientRect();
        if (!width) return;
        link.style.setProperty('--qr-left', left + 'px');
        link.style.setProperty('--qr-top', top + 'px');
        link.style.setProperty('--qr-size', width + 'px');
        const viewport = document.documentElement;
        span = Math.max(viewport.clientWidth, viewport.clientHeight) * 37 / width;
    }

    /**
     * 拡散を始めるときに一粒の軌道を決める。位置検出パターンは遠くへ飛ばさない。
     * 復帰中の再操作やテーマ変更で位置が飛ばないよう、直前の変位も残す。
     */
    function release(dot) {
        dot.fromX = dot.dx;
        dot.fromY = dot.dy;
        dot.angle = Math.atan2(dot.y, dot.x) + random() * .7;
        dot.phase = Math.random() * 2 * Math.PI;
        dot.speed = (.95 + random() * .38) * (dot.finder ? .45 : dot.accent ? 1.3 : 1);
        // A few particles escape. The others keep moving near the artwork.
        dot.far = !dot.finder && Math.random() < .23;
        dot.range = dot.finder ? 8 : dot.far ? .98 + .29 * random() : 24 + 16 * random();
    }

    function place(dot, dx, dy) {
        dot.dx = dx;
        dot.dy = dy;
        dot.mark.setAttribute('transform', `translate(${dx.toFixed(3)} ${dy.toFixed(3)})`);
    }

    /**
     * 拡散開始からの秒数でテーマごとの軌道を辿る。
     * `blend` は前の軌道から引き継いだ変位の残り具合で、開始時の 1 から 0 へ減衰する。
     */
    function drift(dot, seconds, blend) {
        const t = seconds * dot.speed;
        const reach = dot.far ? dot.range * span : dot.range;
        const r = reach * (1 - Math.exp(-t / (dot.far ? 7 : 3.6)));
        const phase = dot.phase + t;
        const sway = Math.sin(phase) + .45 * Math.sin(phase * 1.9);
        const lift = Math.cos(phase * .8);
        const angle = dot.angle;
        let x, y;
        switch (theme) {
            case 'sakura': // Petals take a winding path down.
                x = r * (.55 * Math.cos(angle) + .28 * sway);
                y = r * (.8 + .28 * Math.sin(angle) + .09 * lift);
                break;
            case 'seiji-a': // Ripples moving to either side.
                x = r * (Math.cos(angle) > 0 ? 1 : -1) * (.94 + .08 * lift);
                y = r * (.36 * Math.sin(angle) + .23 * Math.sin(t * 1.4 - Math.abs(dot.x) * .25));
                break;
            case 'aitetsu': { // Rotate around the QR centre, not each mark.
                const turn = .54 * t;
                x = dot.x * (Math.cos(turn) - 1) - dot.y * Math.sin(turn) + r * Math.cos(angle + turn);
                y = dot.y * (Math.cos(turn) - 1) + dot.x * Math.sin(turn) + r * Math.sin(angle + turn);
                break;
            }
            case 'sumi': // A rising plume bends in the same light breeze.
                x = r * (.19 * Math.cos(angle) + .15 * Math.sin(t * .78) + .09 * sway);
                y = -r * (.94 + .16 * lift);
                break;
            default: // Gofun: expand in every direction.
                x = r * (Math.cos(angle) + .11 * sway);
                y = r * (Math.sin(angle) + .14 * lift);
        }
        place(dot, x + dot.fromX * blend, y + dot.fromY * blend);
    }

    /**
     * 描画予約と各粒子の変換を取り除き、元の SVG の配置に戻す。
     * 復帰が完了したときも、ページの非表示などで即時に打ち切るときも同じ静止状態になる。
     */
    function settle() {
        cancelAnimationFrame(frame);
        frame = 0;
        returnDuration = 0;
        link.classList.remove('is-dispersing', 'is-in-flight');
        for (const dot of particles) {
            dot.mark.removeAttribute('transform');
            dot.dx = dot.dy = 0;
        }
    }

    /**
     * 拡散と復帰を一つの描画ループで進める。`returnDuration` が 0 の間は拡散し続ける。
     * 復帰中は新しい軌道を計算せず、復帰開始時の変位に残りの割合を掛ける。
     */
    function draw(now) {
        const elapsed = Math.max(0, now - start);
        if (returnDuration && elapsed >= returnDuration) {
            settle();
            return;
        }
        // Give a history return a gentle start, unlike the quick pointer release.
        const progress = Math.min(1, elapsed / (returnDuration || returnTime));
        const blend = returnDuration === historyReturnTime
            ? 1 - progress * progress * (3 - 2 * progress)
            : (1 - progress) ** 3;
        for (const dot of particles) {
            if (returnDuration) place(dot, dot.fromX * blend, dot.fromY * blend);
            else drift(dot, elapsed / 1000, blend);
        }
        frame = requestAnimationFrame(draw);
    }

    /**
     * 通常の操作終了では、その時点の変位から短い復帰を始める。復帰中の再通知では時計を戻さない。
     * ページ非表示時や動きを減らす設定では、次のフレームを待たず静止させる。
     */
    function stopMotion() {
        if (!frame) return;
        if (reducedMotion.matches || document.hidden) {
            settle();
        } else if (!returnDuration) {
            returnDuration = returnTime;
            link.classList.remove('is-dispersing');
            start = performance.now();
            for (const dot of particles) {
                dot.fromX = dot.dx;
                dot.fromY = dot.dy;
            }
        }
    }

    /**
     * 押下、キーボードなどによるフォーカス表示、ホバーのうち一つでも有効なら拡散を続ける。
     * 同じテーマで拡散中なら軌道を保ち、テーマ変更や復帰中の再操作では軌道を選び直す。
     */
    function syncMotion() {
        const focused = desktop.matches && !touchClick && link.matches(':focus-visible');
        if (reducedMotion.matches || document.hidden || !(press || focused || (desktop.matches && hovered))) {
            stopMotion();
            return;
        }
        const next = document.documentElement.dataset.theme || 'gofun';
        if (frame && !returnDuration && theme === next) return;

        theme = next;
        returnDuration = 0;
        link.classList.add('is-in-flight', 'is-dispersing');
        positionField();
        for (const dot of particles) release(dot);
        start = performance.now();
        if (!frame) frame = requestAnimationFrame(draw);
    }

    window.addEventListener('resize', positionField);
    window.addEventListener('scroll', positionField, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(positionField).observe(link.parentElement);
    }
    new MutationObserver(() => {
        if (frame && !returnDuration) syncMotion();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    function finishPress() {
        if (!press) return;
        press = null;
        syncMotion();
    }

    function reset() {
        press = null;
        hovered = false;
        if (frame) settle();
    }

    /**
     * 履歴から同じ文書に戻ったとき、遷移前の粒子位置からゆっくり図柄を組み直す。
     * `offsets` はクリック時点の変位を `particles` と同じ順序で持つ。
     */
    function restoreParticles(offsets) {
        link.classList.add('is-in-flight');
        positionField();
        particles.forEach((dot, index) => {
            [dot.fromX, dot.fromY] = offsets[index];
            place(dot, dot.fromX, dot.fromY);
        });
        returnDuration = historyReturnTime;
        start = performance.now();
        frame = requestAnimationFrame(draw);
    }

    /**
     * 初期化・入力環境の変化・ページ再表示のたびに、図柄自体をリンクとして使えるか判定する。
     * 履歴キャッシュからの復元時だけ退避した変位を使い、次の入力までホバー判定を保留する。
     */
    function syncLinkCapability(event) {
        reset();
        const offsets = departure;
        departure = null;
        if (!desktop.matches) {
            link.removeAttribute('href');
            link.removeAttribute('aria-label');
            return;
        }

        link.setAttribute('href', homeHref);
        link.setAttribute('aria-label', homeLabel);
        if (event?.persisted) {
            // A restored :hover may describe the pointer on the previous page.
            // Wait for new input before allowing another dispersion.
            if (offsets && !document.hidden && !reducedMotion.matches) restoreParticles(offsets);
            return;
        }
        hovered = !touchClick && link.matches(':hover');
        syncMotion();
    }

    syncLinkCapability();
    desktop.addEventListener('change', syncLinkCapability);
    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) press = null;
        syncMotion();
    });
    link.addEventListener('focus', syncMotion);
    link.addEventListener('blur', syncMotion);

    function enter(event) {
        if (event.pointerType === 'touch' || press || hovered) return;
        hovered = true;
        touchClick = false;
        syncMotion();
    }
    link.addEventListener('pointerenter', enter);
    link.addEventListener('pointermove', enter, { passive: true });
    link.addEventListener('pointerleave', () => {
        hovered = false;
        syncMotion();
    });

    link.addEventListener('pointerdown', event => {
        if (!event.isPrimary) return;
        if (event.pointerType !== 'touch') {
            enter(event);
            return;
        }
        hovered = false;
        touchClick = true;
        press = reducedMotion.matches ? null : { id: event.pointerId, x: event.clientX, y: event.clientY };
        syncMotion();
    }, { passive: true });

    // Do not intercept the browser's scroll or pinch gestures.
    window.addEventListener('pointerdown', event => {
        if (press && event.pointerId !== press.id) finishPress();
    }, { capture: true, passive: true });

    window.addEventListener('pointermove', event => {
        if (!press || event.pointerId !== press.id) return;
        if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > movementTolerance) {
            finishPress();
        }
    }, { passive: true });

    // スクロール・複数指・許容距離超過などで解除された押下は、演出を終えても完了通知を送らない。
    for (const type of ['pointerup', 'pointercancel']) {
        window.addEventListener(type, event => {
            if (!press || event.pointerId !== press.id) {
                return;
            }
            const completed = type === 'pointerup'
                && Math.hypot(event.clientX - press.x, event.clientY - press.y) <= movementTolerance;
            finishPress();
            if (completed) {
                link.dispatchEvent(new Event('notonza:qr-press'));
            }
        }, { passive: true });
    }

    link.addEventListener('lostpointercapture', event => {
        if (press && event.pointerId === press.id) finishPress();
    });
    window.addEventListener('scroll', finishPress, { capture: true, passive: true });
    window.addEventListener('blur', reset);
    window.addEventListener('pagehide', reset);
    window.addEventListener('pageshow', syncLinkCapability);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) reset();
    });

    // On hybrids, a physical mouse or keyboard may still use the native
    // desktop link, but a touch must never activate it.
    document.addEventListener('keydown', () => {
        touchClick = false;
    });

    link.addEventListener('contextmenu', event => {
        if (touchClick || event.pointerType === 'touch') event.preventDefault();
    });

    link.addEventListener('click', event => {
        if (touchClick || event.pointerType === 'touch') {
            event.preventDefault();
            return;
        }
        // Snapshot before blur and pagehide reset the drawing. Only a cached
        // document retains the offsets, and no storage or network is needed.
        if (desktop.matches && frame && !event.defaultPrevented && event.button === 0
            && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            departure = particles.map(dot => [dot.dx, dot.dy]);
        }
    });
})();
