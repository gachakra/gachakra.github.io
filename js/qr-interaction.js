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

    // Short touches retain normal native link activation. A deliberate
    // hold consumes its ensuing click, but never intercepts scrolling.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const holdDuration = 450;
    const movementTolerance = 10;
    let press = null;
    let suppressClick = false;

    function finishPress() {
        if (press) clearTimeout(press.timer);
        press = null;
        link.classList.remove('is-qr-pressed');
    }

    link.addEventListener('pointerdown', event => {
        finishPress();
        suppressClick = false;
        link.classList.toggle('is-touch-input', event.pointerType === 'touch');
        if (event.pointerType !== 'touch' || !event.isPrimary || reducedMotion.matches) return;
        const candidate = { id: event.pointerId, x: event.clientX, y: event.clientY, timer: 0 };
        press = candidate;
        candidate.timer = window.setTimeout(() => {
            if (press !== candidate) return;
            suppressClick = true;
            link.classList.add('is-qr-pressed');
        }, holdDuration);
    }, { passive: true });

    // A second contact or movement belongs to the browser's native
    // scrolling/zooming gesture, not to the long-press interaction.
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

    link.addEventListener('lostpointercapture', finishPress);
    window.addEventListener('scroll', finishPress, { capture: true, passive: true });
    window.addEventListener('blur', finishPress);
    document.addEventListener('visibilitychange', finishPress);
    reducedMotion.addEventListener('change', finishPress);

    // Avoid sticky hover after a touch interaction on hybrid hardware.
    link.addEventListener('pointermove', event => {
        if (event.pointerType === 'mouse') link.classList.remove('is-touch-input');
    }, { passive: true });

    link.addEventListener('contextmenu', event => {
        if (press || suppressClick) event.preventDefault();
    });
    link.addEventListener('keydown', event => {
        if (event.key === 'Enter') suppressClick = false;
    });
    link.addEventListener('click', event => {
        if (!suppressClick) return;
        suppressClick = false;
        event.preventDefault();
    });
})();
