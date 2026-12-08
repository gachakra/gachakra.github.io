(() => {
    const dialog = document.getElementById('sample-dialog');
    const title = document.getElementById('sample-dialog-title');
    const content = document.getElementById('sample-dialog-content');
    const close = document.getElementById('sample-close');
    const copy = document.getElementById('sample-copy');
    const status = document.getElementById('sample-status');
    let opener = null;
    let tap = null;
    let frozenScroll = null;
    const touchFirst = window.matchMedia('(hover: none) and (pointer: coarse)');
    const tapToClose = window.matchMedia('(max-width: 768px), (hover: none) and (pointer: coarse)');
    const interactiveSelector = 'a, button, input, select, textarea, [contenteditable], [role="button"]';

    // The document's language controller handles static controls; template
    // contents are not in the DOM until cloned, so localize those on open.
    function localizeSample() {
        content.querySelectorAll('[data-language]').forEach(element => {
            element.hidden = element.dataset.language !== document.documentElement.lang;
        });
    }

    // Touch browsers can destabilize the viewport when root overflow changes
    // around a modal. Freeze the body instead and restore the original offset.
    function lockPageScroll(scrollPosition) {
        if (touchFirst.matches) {
            frozenScroll = scrollPosition;
            document.body.style.setProperty('--sample-scroll-top', `${-scrollPosition.y}px`);
            document.body.style.setProperty('--sample-scroll-left', `${-scrollPosition.x}px`);
            document.body.classList.add('sample-dialog-scroll-frozen');
        } else {
            document.documentElement.classList.add('sample-dialog-open');
            document.body.classList.add('sample-dialog-open');
        }
    }

    function unlockPageScroll() {
        document.documentElement.classList.remove('sample-dialog-open');
        document.body.classList.remove('sample-dialog-open');
        if (frozenScroll) {
            const { x, y } = frozenScroll;
            frozenScroll = null;
            document.body.classList.remove('sample-dialog-scroll-frozen');
            document.body.style.removeProperty('--sample-scroll-top');
            document.body.style.removeProperty('--sample-scroll-left');
            window.scrollTo({ left: x, top: y, behavior: 'instant' });
        }
    }

    // React may replace a preview button during hydration or refresh.
    // Resolve the current button on click instead of retaining an initial DOM snapshot.
    document.addEventListener('click', event => {
        const card = event.target instanceof Element
            ? event.target.closest('button[data-sample]')
            : null;
        if (!(card instanceof HTMLButtonElement) || !card.closest('.sample-gallery') || dialog.open) return;

        const template = document.getElementById(card.dataset.sample);
        if (!(template instanceof HTMLTemplateElement)) return;

        opener = card;
        title.textContent = card.dataset.sampleTitle;
        content.replaceChildren(template.content.cloneNode(true));
        localizeSample();
        copy.hidden = !content.querySelector('pre code');
        status.textContent = '';
        const scrollPosition = { x: window.scrollX, y: window.scrollY };
        dialog.showModal();
        lockPageScroll(scrollPosition);
        title.focus({ preventScroll: true });
    });

    close.addEventListener('click', () => dialog.close());

    function isBackdrop(event) {
        if (event.target !== dialog) return false;
        const rect = dialog.getBoundingClientRect();
        return event.clientX < rect.left || event.clientX >= rect.right
            || event.clientY < rect.top || event.clientY >= rect.bottom;
    }

    function isInteractive(target) {
        return target instanceof Element && Boolean(target.closest(interactiveSelector));
    }

    function movedTooFar(event) {
        return Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 10;
    }

    // A dismissal is a completed short tap, not a scroll, drag, long press,
    // pinch gesture, text selection or activation of an interactive element.
    // The desktop keeps its ordinary backdrop-only dismissal.
    dialog.addEventListener('pointerdown', event => {
        if (!event.isPrimary) {
            if (tap) tap.cancelled = true;
            return;
        }
        tap = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            time: event.timeStamp,
            backdrop: isBackdrop(event),
            interactive: isInteractive(event.target),
            cancelled: event.button !== 0,
            completed: false,
        };
    });

    dialog.addEventListener('pointermove', event => {
        if (tap && event.pointerId === tap.id && movedTooFar(event)) {
            tap.cancelled = true;
        }
    });

    dialog.addEventListener('pointercancel', () => {
        tap = null;
    });

    dialog.addEventListener('scroll', () => {
        if (tap && !tap.completed) tap.cancelled = true;
    }, true);

    dialog.addEventListener('pointerup', event => {
        if (!tap || event.pointerId !== tap.id) return;
        tap.cancelled ||= movedTooFar(event) || event.timeStamp - tap.time > 500;
        tap.completed = true;
    });

    dialog.addEventListener('click', event => {
        const gesture = tap;
        tap = null;
        if (!gesture?.completed || gesture.cancelled || gesture.interactive
            || event.detail === 0 || isInteractive(event.target)) return;

        const selection = window.getSelection();
        if (selection && !selection.isCollapsed && dialog.contains(selection.anchorNode)) return;

        const backdrop = isBackdrop(event);
        if (gesture.backdrop && backdrop) {
            dialog.close();
        } else if (tapToClose.matches && !gesture.backdrop && !backdrop) {
            dialog.close();
        }
    });

    dialog.addEventListener('close', () => {
        unlockPageScroll();
        tap = null;
        content.replaceChildren();
        status.textContent = '';
        opener?.focus({ preventScroll: true });
        opener = null;
    });

    copy.addEventListener('click', async () => {
        const code = content.querySelector('pre code');
        if (!code) return;
        const ja = document.documentElement.lang === 'ja';
        try {
            await navigator.clipboard.writeText(code.textContent);
            if (dialog.open && content.contains(code)) {
                status.textContent = ja ? 'コピーしました。' : 'Copied.';
            }
        } catch {
            if (dialog.open && content.contains(code)) {
                status.textContent = ja
                    ? 'コピーできませんでした。コードを選択してコピーしてください。'
                    : 'Could not copy. Select the code and copy it manually.';
            }
        }
    });
})();
