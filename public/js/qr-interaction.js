(() => {
    const link = document.querySelector('.qr-code-link');
    const modules = link?.querySelector('.qr-code-modules');
    if (!link || !modules) return;

    // Derive stable particle offsets from the existing QR geometry.
    // Finder rings and centers move together. Allow just one extra module
    // towards the signature, which lifts into the gap.
    const side = 29;
    const quietZone = 4;
    const maxMargin = quietZone + 4;
    const bottomMargin = quietZone + 1;
    const spread = 1.6;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const horizontalOffsets = [];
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
        const dx = ((cx - side / 2) * .28 + seed * 2.7) * spread;
        horizontalOffsets.push({ mark, x, width, dx });
        const dy = clamp(((cy - side / 2) * .25 + Math.cos(cx * 27 + cy * 11) * 2.5) * spread,
            -maxMargin - y, side + bottomMargin - y - height);
        mark.style.setProperty('--qr-dy', `${dy.toFixed(3)}px`);
        mark.style.setProperty('--qr-particle-fade', (.02 + (1 - Math.abs(seed)) * .20).toFixed(3));
        mark.classList.add('qr-particle');
    }

    // The 40px padding is vertical only. Measure the fixed link, not the
    // moving particles, and leave one CSS pixel for subpixel rounding.
    function fitHorizontalTravel() {
        const { left, right, width } = link.getBoundingClientRect();
        if (!width) return;
        const room = Math.min(left, document.documentElement.clientWidth - right);
        const moduleWidth = width / (side + 2 * quietZone);
        const margin = Math.min(maxMargin, quietZone + Math.max(0, room - 1) / moduleWidth);
        for (const { mark, x, width: markWidth, dx } of horizontalOffsets) {
            const offset = clamp(dx, -margin - x, side + margin - x - markWidth);
            mark.style.setProperty('--qr-dx', `${offset.toFixed(3)}px`);
        }
    }

    fitHorizontalTravel();
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(fitHorizontalTravel).observe(link.parentElement);
    } else {
        window.addEventListener('resize', fitHorizontalTravel);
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
