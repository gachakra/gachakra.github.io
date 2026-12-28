/**
 * ロゴの「商會」と「Notonza」を文字単位で測れる場合だけ、プロフィールの配置を補正する。
 * テキストノードの構造や表記が想定と異なる場合は CSS の初期配置を保つ。
 * ヘッダーの文字から二列の軸を決める。フォントの読み込み前後で字幅が変わるため、ResizeObserver で再計測する。
 */
(() => {
    const container = document.querySelector('.container');
    const header = container?.querySelector('.site-header');
    const name = header?.querySelector('.site-title-name');
    const suffix = header?.querySelector('.site-title-link > span:last-child');
    const characters = suffix?.firstChild;
    const latin = name?.lastChild;

    if (!container || !header || !name || characters?.nodeType !== Node.TEXT_NODE
        || characters.textContent !== '商會'
        || latin?.nodeType !== Node.TEXT_NODE || latin.textContent !== 'Notonza') {
        return;
    }

    const range = document.createRange();

    /**
     * 「商」「會」と末尾の「a」の左端を、ヘッダー左端からの距離として CSS に渡す。
     * フォントの切り替わりや画面幅の変化のたびに、同じ文字を基準に測り直す。
     */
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

        // Align About Me with the final Latin a, while keeping
        // Professional Experience on the unchanged 會 axis.
        range.setStart(latin, latin.length - 1);
        range.setEnd(latin, latin.length);
        const offset = range.getBoundingClientRect().left - origin;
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
