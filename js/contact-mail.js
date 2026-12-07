(() => {
    const contact = document.querySelector('.contact-mail');
    const railX = document.querySelector('.social-rail a[aria-label="X"]');
    const footerX = document.querySelector('.footer-social-link--x');
    if (!contact || !railX || !footerX) return;

    const desktop = window.matchMedia('(min-width: 769px) and (min-height: 480px) and (hover: hover) and (pointer: fine)');
    const halfTarget = 22;
    const bottomInset = 12;
    const footerOpticalOffset = 2;
    let frame = 0;

    function updatePosition() {
        frame = 0;
        if (!desktop.matches) {
            contact.classList.remove('is-positioned');
            return;
        }

        const rail = railX.getBoundingClientRect();
        const footer = footerX.getBoundingClientRect();
        const viewportHeight = document.documentElement.clientHeight;
        // Stay at the viewport bottom until EXTERNAL reaches that height.
        // Then dock just below its X-link center for optical alignment.
        const upper = rail.bottom + halfTarget;
        const lower = viewportHeight - halfTarget;
        const footerCenter = footer.top + footer.height / 2;
        if (rail.width <= 0 || upper > lower) {
            contact.classList.remove('is-positioned');
            return;
        }

        // Keep the contact outside the rail even in a short viewport.
        // Raise the resting position slightly, without sacrificing the
        // existing clearance when the viewport is too short.
        const restingY = Math.max(upper, lower - bottomInset);
        const y = Math.max(upper, Math.min(restingY, footerCenter + footerOpticalOffset));

        contact.style.setProperty('--contact-mail-x', `${rail.left + rail.width / 2}px`);
        contact.style.setProperty('--contact-mail-y', `${y}px`);
        contact.style.setProperty('--contact-mail-target-width', `${rail.width}px`);
        contact.classList.add('is-positioned');
    }

    function schedulePosition() {
        if (!frame) frame = requestAnimationFrame(updatePosition);
    }

    window.addEventListener('scroll', schedulePosition, { passive: true });
    window.addEventListener('resize', schedulePosition);
    window.addEventListener('pageshow', schedulePosition);
    desktop.addEventListener('change', schedulePosition);
    if (document.fonts) document.fonts.ready.then(schedulePosition);

    // Language switches and asynchronously loaded artwork can change the
    // document height and the footer's position without a scroll event.
    const observer = new ResizeObserver(schedulePosition);
    for (const element of [document.body, railX.closest('.site-header'), footerX.closest('.sns-icons')]) {
        if (element) observer.observe(element);
    }

    schedulePosition();
})();
