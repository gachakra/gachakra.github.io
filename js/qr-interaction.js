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

    // The QR, signature and gap share one stable interaction area.
    // Only fine-pointer desktop layouts retain the artwork's home link.
    // Touch is decorative: press to disperse and release to restore.
    const desktop = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const homeHref = link.getAttribute('href');
    const homeLabel = link.getAttribute('aria-label');
    const movementTolerance = 10;
    let press = null;
    let touchClick = false;

    function finishPress() {
        press = null;
        link.classList.remove('is-qr-pressed');
    }

    function syncLinkCapability() {
        finishPress();
        if (desktop.matches) {
            link.setAttribute('href', homeHref);
            link.setAttribute('aria-label', homeLabel);
        } else {
            link.removeAttribute('href');
            link.removeAttribute('aria-label');
        }
    }

    syncLinkCapability();
    desktop.addEventListener('change', syncLinkCapability);

    link.addEventListener('pointerdown', event => {
        if (!event.isPrimary) return;
        finishPress();
        const isTouch = event.pointerType === 'touch';
        link.classList.toggle('is-touch-input', isTouch);
        touchClick = isTouch;
        if (!isTouch || reducedMotion.matches) return;
        press = { id: event.pointerId, x: event.clientX, y: event.clientY };
        link.classList.add('is-qr-pressed');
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

    for (const type of ['pointerup', 'pointercancel']) {
        window.addEventListener(type, event => {
            if (press && event.pointerId === press.id) finishPress();
        }, { passive: true });
    }

    link.addEventListener('lostpointercapture', event => {
        if (press && event.pointerId === press.id) finishPress();
    });
    window.addEventListener('scroll', finishPress, { capture: true, passive: true });
    window.addEventListener('blur', finishPress);
    window.addEventListener('pagehide', finishPress);
    window.addEventListener('pageshow', syncLinkCapability);
    document.addEventListener('visibilitychange', finishPress);
    reducedMotion.addEventListener('change', finishPress);

    // On hybrids, a physical mouse or keyboard may still use the native
    // desktop link, but a touch must never activate it.
    link.addEventListener('pointermove', event => {
        if (event.pointerType === 'mouse') link.classList.remove('is-touch-input');
    }, { passive: true });
    document.addEventListener('keydown', () => {
        link.classList.remove('is-touch-input');
        touchClick = false;
    });

    link.addEventListener('contextmenu', event => {
        if (touchClick || event.pointerType === 'touch') event.preventDefault();
    });

    link.addEventListener('click', event => {
        if (touchClick || event.pointerType === 'touch') {
            event.preventDefault();
        }
    });
})();
