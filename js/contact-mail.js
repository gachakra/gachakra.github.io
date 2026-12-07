(() => {
    const contact = document.querySelector('.contact-mail');
    const address = contact?.querySelector('.contact-mail-address');
    const railX = document.querySelector('.social-rail a[aria-label="X"]');
    const footerX = document.querySelector('.footer-social-link--x');
    const footerFacebook = document.querySelector('.footer-social-link--facebook');
    const footerRow = footerX?.closest('.sns-icons');
    if (!contact || !address || !railX || !footerX || !footerFacebook || !footerRow) return;

    const desktop = window.matchMedia('(min-width: 769px) and (min-height: 480px) and (hover: hover) and (pointer: fine)');
    const halfTarget = 22;
    const bottomInset = 12;
    const footerOpticalOffset = 3;
    const footerHorizontalInset = 1;
    let frame = 0;
    let footerExtension = 0;

    function setFooterExtension(value) {
        if (Math.abs(value - footerExtension) < 0.1) return;
        footerExtension = value;
        if (value === 0) footerRow.style.removeProperty('--contact-footer-extension');
        else footerRow.style.setProperty('--contact-footer-extension', `${value}px`);
    }

    function updatePosition() {
        frame = 0;
        if (!desktop.matches) {
            setFooterExtension(0);
            contact.classList.remove('is-positioned', 'has-address-space');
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
            setFooterExtension(0);
            contact.classList.remove('is-positioned', 'has-address-space');
            return;
        }

        // Keep the contact outside the rail even in a short viewport.
        // Raise the resting position slightly, without sacrificing the
        // existing clearance when the viewport is too short.
        const restingY = Math.max(upper, lower - bottomInset);
        const y = Math.max(upper, Math.min(restingY, footerCenter + footerOpticalOffset));

        const railCenter = rail.left + rail.width / 2;
        const footerXCenter = footer.left + footer.width / 2;
        const facebook = footerFacebook.getBoundingClientRect();
        const footerPitch = footerXCenter - (facebook.left + facebook.width / 2);

        // Match the existing footer pitch without changing the rail axis,
        // icon sizes, internal gaps, or the rule's left edge. Subtract the
        // already-applied extension from the measurement to avoid drift.
        const baseXCenter = footerXCenter - footerExtension;
        const desiredXCenter = railCenter - footerPitch - footerHorizontalInset;
        setFooterExtension(Math.round((desiredXCenter - baseXCenter) * 10) / 10);

        contact.style.setProperty('--contact-mail-x', `${railCenter}px`);
        contact.style.setProperty('--contact-mail-y', `${y}px`);
        contact.style.setProperty('--contact-mail-target-width', `${rail.width}px`);
        contact.classList.add('is-positioned');

        // The address is positioned above the target without changing its
        // hit area. offsetTop measures the final layout, not the animation.
        // Suppress the label rather than overlap the last social link.
        const addressTop = y - halfTarget + address.offsetTop;
        contact.classList.toggle('has-address-space', addressTop >= rail.bottom + 8);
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
    for (const element of [document.body, railX.closest('.site-header'), footerX.closest('.sns-icons'), address]) {
        if (element) observer.observe(element);
    }

    schedulePosition();
})();
