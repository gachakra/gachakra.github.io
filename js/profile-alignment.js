// The two profile columns borrow their horizontal axes from the masthead.
// Measure text advances rather than hard-coding the width of an external font.
// ResizeObserver also handles the transition from fallback to loaded fonts.
(() => {
    const container = document.querySelector('.container');
    const header = container?.querySelector('.site-header');
    const name = header?.querySelector('.site-title-name');
    const suffix = header?.querySelector('h1 > span:last-child');
    const characters = suffix?.firstChild;
    const latin = name?.lastChild;

    if (!container || !header || !name || characters?.nodeType !== Node.TEXT_NODE
        || characters.textContent !== '商會'
        || latin?.nodeType !== Node.TEXT_NODE || latin.textContent !== 'Notonza') {
        return;
    }

    const range = document.createRange();

    function alignProfileColumns() {
        const origin = header.getBoundingClientRect().left;
        for (const [index, property] of [
            [0, '--wordmark-sho-offset'],
            [1, '--wordmark-kai-offset']
        ]) {
            range.setStart(characters, index);
            range.setEnd(characters, index + 1);
            const offset = range.getBoundingClientRect().left - origin;
            if (Number.isFinite(offset)) {
                container.style.setProperty(property, offset + 'px');
            }
        }

        // Put About Me between the final Latin a and 商, while keeping
        // Professional Experience on the unchanged 會 axis.
        range.setStart(latin, latin.length - 1);
        range.setEnd(latin, latin.length);
        const lastLetter = range.getBoundingClientRect();
        range.setStart(characters, 0);
        range.setEnd(characters, 1);
        const sho = range.getBoundingClientRect();
        const offset = (lastLetter.left + sho.left) / 2 - origin;
        if (Number.isFinite(offset)) {
            container.style.setProperty('--wordmark-about-offset', offset + 'px');
        }
    }

    alignProfileColumns();
    if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(alignProfileColumns);
        observer.observe(header);
        observer.observe(name);
        observer.observe(suffix);
    }
    window.addEventListener('resize', alignProfileColumns);
    document.fonts?.ready.then(alignProfileColumns);
})();
