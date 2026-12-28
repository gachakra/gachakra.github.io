/**
 * メールリンクの配置、アドレスの表示、メール作成の起動を管理する。
 * デスクトップの位置はヘッダーとフッターの SNS リンクから測り、
 * モバイルでは封筒と紙飛行機それぞれの表示状態をスクロールに合わせる。
 */
(() => {
    const contact = document.querySelector('.contact-mail');
    const address = contact?.querySelector('.contact-mail-address');
    const railX = document.querySelector('.social-rail a[aria-label="X"]');
    const railXMark = railX?.querySelector('.social-rail-icon--x');
    const footerX = document.querySelector('.footer-social-link--x');
    const footerFacebook = document.querySelector('.footer-social-link--facebook');
    const footerRow = footerX?.closest('.sns-icons');
    const mobileEnvelope = document.querySelector('.contact-mail-mobile--envelope');
    const mobilePlane = document.querySelector('.contact-mail-mobile--plane');
    const header = document.querySelector('.site-header');
    const mobile = window.matchMedia('(max-width: 768px), (hover: none), (pointer: coarse)');
    if (!contact || !address || !railX || !footerX || !footerFacebook || !footerRow) return;

    const diagonalAddress = Boolean(document.querySelector('.qr-page-content'));
    address.classList.toggle('is-diagonal', diagonalAddress);

    const desktop = window.matchMedia('(min-width: 769px) and (min-height: 480px) and (hover: hover) and (pointer: fine)');

    /**
     * 操作領域の半分の高さ、画面下端の余白、フッターに並ぶときの縦横の光学補正（CSS px）。
     * 図柄の見た目を調整しても操作領域が画面や SNS 列に食い込まないように使い分ける。
     */
    const halfTarget = 22;
    const bottomInset = 12;
    const footerOpticalOffset = 3;
    const footerHorizontalInset = 1;
    let frame = 0;
    let footerExtension = 0;
    let clearAddressTimer = 0;

    /**
     * 表示とメール作成で使う同じ宛先を、必要になった時点で組み立てる。
     * 断片化は単純な自動収集を避けるためのもので、公開アドレスの秘匿は意図しない。
     */
    function getAddress() {
        return [
            'gachakra',
            '.',
            'kangin',
            '@',
            'notonza',
            '.dev'
        ].join('');
    }

    function clearAddress() {
        clearTimeout(clearAddressTimer);
        contact.classList.remove('is-address-active');
        contact.removeAttribute('href');
        address.textContent = '';
    }

    /**
     * 配置済みのリンクでホバーかフォーカス表示が続く間、アドレスと宛先を有効にする。
     * 解除時はリンク先を直ちに外し、文字列だけをフェードアウトの間残す。
     * アドレスは操作時に組み立てる。アイコンとラベルの間の余白を移動しても同じリンク内なので宛先を維持する。
     */
    function syncAddress() {
        clearTimeout(clearAddressTimer);
        if (contact.classList.contains('is-positioned') && contact.matches(':hover, :focus-visible')) {
            const value = getAddress();
            if (address.textContent !== value) address.textContent = value;
            contact.setAttribute('href', `mailto:${value}`);
            contact.classList.add('is-address-active');
            schedulePosition();
        } else {
            contact.classList.remove('is-address-active');
            contact.removeAttribute('href');

            // Retain the label until the fade-out ends; re-entry cancels
            // cleanup. Respect the computed reduced-motion duration.
            const duration = getComputedStyle(address).transitionDuration.split(',')[0].trim();
            const durationMs = parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000);
            clearAddressTimer = window.setTimeout(() => {
                if (!contact.classList.contains('is-address-active')) address.textContent = '';
            }, (Number.isFinite(durationMs) ? durationMs : 0) + 20);
        }
    }

    /**
     * 宛先が設定済みならブラウザーのリンク動作に任せ、未設定のときだけ直接 mailto を開く。
     * `notonza:contact-activate` が示すのは利用者の操作であり、メールアプリの起動成功や送信は確認しない。
     * ホバーやフォーカスを経ずに操作されたときにも、フォーカス可能なリンクから起動できるようにする。
     */
    function openMail(event) {
        // href がある場合の Enter はブラウザが生成する click と重複させない。
        const nativeLink = event.currentTarget.hasAttribute('href');
        if (event.type === 'click' || !nativeLink) {
            event.currentTarget.dispatchEvent(new Event('notonza:contact-activate'));
        }
        if (nativeLink) {
            return;
        }
        event.preventDefault();
        window.location.href = `mailto:${getAddress()}`;
    }

    contact.addEventListener('pointerenter', syncAddress);
    contact.addEventListener('pointerleave', syncAddress);
    contact.addEventListener('focus', syncAddress);
    contact.addEventListener('blur', syncAddress);
    contact.addEventListener('click', openMail);
    contact.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.repeat) openMail(event);
    });

    // Touch layouts have two separate visual marks. Both activate the same
    // on-demand destination without placing the complete address in the DOM.
    for (const link of document.querySelectorAll('.contact-mail-mobile')) {
        link.addEventListener('click', openMail);
        link.addEventListener('keydown', event => {
            if (event.key === 'Enter' && !event.repeat) openMail(event);
        });
    }

    function setFooterExtension(value) {
        if (Math.abs(value - footerExtension) < 0.1) return;
        footerExtension = value;
        if (value === 0) footerRow.style.removeProperty('--contact-footer-extension');
        else footerRow.style.setProperty('--contact-footer-extension', `${value}px`);
    }

    /**
     * 封筒はヘッダーへ近づくときと離れるときで開閉の境界をずらす。
     * 紙飛行機は操作領域の一部でもヘッダー下の画面内にあれば表示中とみなす。
     * 動く SVG の位置に判定が引きずられないよう、静止したリンクの矩形と固定ヘッダーの下端を使う。
     */
    function updateMobileMarks() {
        if (!mobile.matches) {
            mobileEnvelope?.classList.remove('is-envelope-open');
            mobilePlane?.classList.remove('is-in-view');
            return;
        }

        const top = Math.max(0, header?.getBoundingClientRect().bottom ?? 0);
        const bottom = document.documentElement.clientHeight;
        if (mobileEnvelope) {
            const rect = mobileEnvelope.getBoundingClientRect();
            // Open shortly before crossing the masthead, then close on
            // return. A 12px hysteresis band avoids threshold flicker.
            const isOpen = mobileEnvelope.classList.contains('is-envelope-open');
            mobileEnvelope.classList.toggle(
                'is-envelope-open',
                rect.top <= top + (isOpen ? 48 : 36)
            );
        }
        if (mobilePlane) {
            const rect = mobilePlane.getBoundingClientRect();
            mobilePlane.classList.toggle('is-in-view', rect.bottom > top && rect.top < bottom);
        }
    }

    /**
     * ヘッダーの X と同じ縦軸にメールリンクを置き、画面下端からフッターの列へ合流させる。
     * 操作領域を確保できなければ配置を解除する。アドレスだけが収まらない場合は
     * `has-address-space` を外し、リンクの位置と操作は維持する。
     */
    function updatePosition() {
        frame = 0;
        updateMobileMarks();
        if (!desktop.matches) {
            setFooterExtension(0);
            contact.classList.remove('is-positioned', 'has-address-space');
            clearAddress();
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
            clearAddress();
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

        // The QR label runs up-left, away from the rail. Project its far
        // corner at 45° against the sticky header, ignoring entrance motion.
        if (diagonalAddress) {
            const pivot = y - halfTarget + address.offsetTop + address.offsetHeight;
            const top = pivot - (address.offsetHeight + address.offsetWidth / 2) * Math.SQRT1_2;
            const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
            contact.classList.toggle('has-address-space', Boolean(address.textContent) && top >= headerBottom + 4);
            return;
        }

        // Judge visual clearance against the X mark, not its larger hit
        // target. Use its unanimated centered height, so hovering X cannot
        // move the threshold. The sticky header (z-index 10) remains above
        // the fixed contact (z-index 9), preserving the rail's hit targets.
        // offsetTop excludes the label's entrance animation.
        const railMarkHeight = railXMark?.offsetHeight;
        const railVisualBottom = railMarkHeight > 0
            ? rail.top + (rail.height + railMarkHeight) / 2
            : rail.bottom;
        const addressTop = y - halfTarget + address.offsetTop;
        contact.classList.toggle(
            'has-address-space',
            Boolean(address.textContent) && addressTop >= railVisualBottom + 4
        );
    }

    function schedulePosition() {
        if (!frame) frame = requestAnimationFrame(updatePosition);
    }

    window.addEventListener('scroll', schedulePosition, { passive: true });
    window.addEventListener('resize', schedulePosition);
    window.addEventListener('pageshow', schedulePosition);
    desktop.addEventListener('change', schedulePosition);
    mobile.addEventListener('change', schedulePosition);
    if (document.fonts) document.fonts.ready.then(schedulePosition);

    // Language switches and asynchronously loaded artwork can change the
    // document height and the footer's position without a scroll event.
    const observer = new ResizeObserver(schedulePosition);
    for (const element of [document.body, railX.closest('.site-header'), footerX.closest('.sns-icons'), address, mobileEnvelope, mobilePlane]) {
        if (element) observer.observe(element);
    }

    schedulePosition();
})();
