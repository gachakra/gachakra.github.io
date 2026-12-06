(() => {
    const dialog = document.getElementById('sample-dialog');
    const title = document.getElementById('sample-dialog-title');
    const content = document.getElementById('sample-dialog-content');
    const close = document.getElementById('sample-close');
    const copy = document.getElementById('sample-copy');
    const status = document.getElementById('sample-status');
    let opener = null;

    // The document's language controller handles static controls; template
    // contents are not in the DOM until cloned, so localize those on open.
    function localizeSample() {
        content.querySelectorAll('[data-language]').forEach(element => {
            element.hidden = element.dataset.language !== document.documentElement.lang;
        });
    }

    document.querySelectorAll('[data-sample]').forEach(card => {
        card.addEventListener('click', () => {
            const template = document.getElementById(card.dataset.sample);
            if (!(template instanceof HTMLTemplateElement) || dialog.open) return;

            opener = card;
            title.textContent = card.dataset.sampleTitle;
            content.replaceChildren(template.content.cloneNode(true));
            localizeSample();
            copy.hidden = !content.querySelector('pre code');
            status.textContent = '';
            dialog.showModal();
            document.body.classList.add('sample-dialog-open');
        });
    });

    close.addEventListener('click', () => dialog.close());

    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener('close', () => {
        document.body.classList.remove('sample-dialog-open');
        content.replaceChildren();
        status.textContent = '';
        opener?.focus();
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
