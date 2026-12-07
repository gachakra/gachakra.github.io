(() => {
    const link = document.querySelector('.qr-code-link');
    const modules = link?.querySelector('.qr-code-modules');
    if (!link || !modules) return;

    // Derive stable particle offsets from the existing QR geometry.
    // Never change the encoded matrix; finder rings and centers move as
    // one mark. Bound the drift inside the transparent SVG viewBox.
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    for (const mark of modules.children) {
        const finder = mark.classList.contains('qr-particle-finder');
        const rect = finder ? mark.querySelector('.qr-finder') : mark;
        const stroke = finder ? .5 : 0;
        const x = Number(rect.getAttribute('x')) - stroke;
        const y = Number(rect.getAttribute('y')) - stroke;
        const width = Number(rect.getAttribute('width')) + 2 * stroke;
        const height = Number(rect.getAttribute('height')) + 2 * stroke;
        const cx = x + width / 2;
        const cy = y + height / 2;
        const seed = Math.sin(cx * 139.3 + cy * 48.7);
        const dx = clamp((cx - 14.5) * .28 + seed * 2.7, -3.5 - x, 32.5 - x - width);
        const dy = clamp((cy - 14.5) * .25 + Math.cos(cx * 27 + cy * 11) * 2.5,
            -3.5 - y, 32.5 - y - height);
        mark.style.setProperty('--qr-dx', `${dx.toFixed(3)}px`);
        mark.style.setProperty('--qr-dy', `${dy.toFixed(3)}px`);
        mark.style.setProperty('--qr-particle-fade', (.02 + (1 - Math.abs(seed)) * .20).toFixed(3));
        mark.classList.add('qr-particle');
    }

    // The entire anchor (QR, signature and intervening space) is the
    // stable hit area. Touch begins the effect immediately; a valid release
    // activates the destination regardless of the duration of the press.
    // Scrolling, pinching and canceled gestures must not navigate.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const movementTolerance = 10;
    let press = null;
    let suppressClick = false;

    function finishPress() {
        press = null;
        link.classList.remove('is-qr-pressed');
    }

    link.addEventListener('pointerdown', event => {
        if (!event.isPrimary) return;
        finishPress();
        const isTouch = event.pointerType === 'touch';
        link.classList.toggle('is-touch-input', isTouch);
        suppressClick = isTouch;
        if (!isTouch) return;
        press = { id: event.pointerId, x: event.clientX, y: event.clientY };
        if (!reducedMotion.matches) link.classList.add('is-qr-pressed');
    }, { passive: true });

    // Do not intercept the browser's scroll or pinch gestures.
    window.addEventListener('pointerdown', event => {
        if (press && event.pointerId !== press.id) finishPress();
    }, { capture: true, passive: true });

    function exceedsTolerance(event) {
        return Math.hypot(event.clientX - press.x, event.clientY - press.y) > movementTolerance;
    }

    window.addEventListener('pointermove', event => {
        if (press && event.pointerId === press.id && exceedsTolerance(event)) finishPress();
    }, { passive: true });

    window.addEventListener('pointerup', event => {
        if (!press || event.pointerId !== press.id) return;
        const bounds = link.getBoundingClientRect();
        const inside = event.clientX >= bounds.left && event.clientX <= bounds.right &&
            event.clientY >= bounds.top && event.clientY <= bounds.bottom;
        const activate = inside && !exceedsTolerance(event);
        finishPress();
        if (activate) window.location.assign(link.href);
    }, { passive: true });

    window.addEventListener('pointercancel', event => {
        if (press && event.pointerId === press.id) finishPress();
    }, { passive: true });
    link.addEventListener('lostpointercapture', event => {
        if (press && event.pointerId === press.id) finishPress();
    });
    window.addEventListener('scroll', finishPress, { capture: true, passive: true });
    window.addEventListener('blur', finishPress);
    window.addEventListener('pagehide', finishPress);
    window.addEventListener('pageshow', () => {
        finishPress();
        suppressClick = false;
    });
    document.addEventListener('visibilitychange', finishPress);
    reducedMotion.addEventListener('change', finishPress);

    // Restore keyboard and mouse behavior after using touch on hybrids.
    link.addEventListener('pointermove', event => {
        if (event.pointerType === 'mouse') link.classList.remove('is-touch-input');
    }, { passive: true });
    document.addEventListener('keydown', () => {
        link.classList.remove('is-touch-input');
        suppressClick = false;
    });

    link.addEventListener('contextmenu', event => {
        if (link.classList.contains('is-touch-input') && (press || suppressClick)) {
            event.preventDefault();
        }
    });

    // A touch release is already handled above. Suppress its synthesized
    // click (also after cancellation); keyboard activation stays native.
    link.addEventListener('click', event => {
        if (suppressClick && event.detail !== 0) {
            suppressClick = false;
            event.preventDefault();
        }
    });
})();
