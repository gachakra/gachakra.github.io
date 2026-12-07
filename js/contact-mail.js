(() => {
    const contact = document.querySelector('.contact-mail');
    const railX = document.querySelector('.social-rail a[aria-label="X"]');
    const footerX = document.querySelector('.footer-social-link--x');
    if (!contact || !railX || !footerX) return;

    const desktop = window.matchMedia('(min-width: 769px) and (min-height: 480px) and (hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const halfTarget = 22;
    let frame = 0;
    let artworkRequested = false;

    function loadArtwork() {
        if (artworkRequested) return;
        artworkRequested = true;
        for (const img of contact.querySelectorAll('img[data-src]')) {
            img.addEventListener('load', () => img.parentElement.classList.add('has-artwork'), { once: true });
            img.src = img.dataset.src;
        }
    }

    function updatePosition() {
        frame = 0;
        if (!desktop.matches) {
            contact.classList.remove('is-positioned');
            return;
        }

        const rail = railX.getBoundingClientRect();
        const footer = footerX.getBoundingClientRect();
        const viewportHeight = document.documentElement.clientHeight;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - viewportHeight);
        const scroll = Math.min(maxScroll, Math.max(0, window.scrollY));
        const progress = maxScroll > 0 ? scroll / maxScroll : 0;

        // One viewport-relative axis, measured from the existing X link.
        // The final Y is the footer X center at the document's scroll end,
        // not its current (usually off-screen) viewport position.
        const start = rail.bottom + halfTarget;
        const end = footer.top + footer.height / 2 + window.scrollY - maxScroll;
        const lower = viewportHeight - halfTarget;
        if (rail.width <= 0 || start > lower) {
            contact.classList.remove('is-positioned');
            return;
        }

        // When a short viewport leaves insufficient room, avoid the rail
        // and viewport edges rather than forcing an overlapping alignment.
        const finalY = Math.max(start, Math.min(lower, end));
        const y = reducedMotion.matches ? finalY : start + (finalY - start) * progress;

        contact.style.setProperty('--contact-mail-x', `${rail.left + rail.width / 2}px`);
        contact.style.setProperty('--contact-mail-y', `${y}px`);
        contact.style.setProperty('--contact-mail-target-width', `${rail.width}px`);
        contact.classList.add('is-positioned');
        loadArtwork();
    }

    function schedulePosition() {
        if (!frame) frame = requestAnimationFrame(updatePosition);
    }

    window.addEventListener('scroll', schedulePosition, { passive: true });
    window.addEventListener('resize', schedulePosition);
    window.addEventListener('pageshow', schedulePosition);
    desktop.addEventListener('change', schedulePosition);
    reducedMotion.addEventListener('change', schedulePosition);
    if (document.fonts) document.fonts.ready.then(schedulePosition);

    // Language switches and asynchronously loaded artwork can change the
    // document height and the footer's position without a scroll event.
    const observer = new ResizeObserver(schedulePosition);
    for (const element of [document.body, railX.closest('.site-header'), footerX.closest('.sns-icons')]) {
        if (element) observer.observe(element);
    }

    schedulePosition();
})();
