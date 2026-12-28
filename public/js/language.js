/**
 * 読み込み時点の言語ボタンと日英の表示領域を結び付ける。
 * 利用者の操作で言語が変わったときに限り、反映後に `notonza:language-change` を通知する。
 * 変更前の言語はイベントの detail、変更後の言語は文書の lang から取得できる。
 */
(() => {
    const supportedLanguages = ['ja', 'en'];
    const storageKey = 'notonza.language';
    const switches = document.querySelectorAll('[data-select-language]');
    const sections = document.querySelectorAll('[data-language]');
    const switchGroup = document.querySelector('.language-switch');

    /**
     * 未選択・未対応の値・ストレージへのアクセス失敗はいずれも null とする。
     * 初回は英語を使い、履歴復元時は復元された表示を保つため、既定値の選択は呼び出し側に任せる。
     */
    function readLanguage() {
        try {
            const saved = localStorage.getItem(storageKey);
            if (supportedLanguages.includes(saved)) {
                return saved;
            }
        } catch {
            // Language selection still works if storage is unavailable.
        }

        return null;
    }

    /**
     * 文書の言語、本文の可視性、ボタンの選択状態を同じ値に揃える。
     * 保存や通知は行わず、対応言語以外を受け取った場合は現在の表示を保つ。
     */
    function applyLanguage(language) {
        if (!supportedLanguages.includes(language)) {
            return;
        }

        document.documentElement.lang = language;

        sections.forEach(section => {
            section.hidden = section.dataset.language !== language;
        });

        switches.forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.selectLanguage === language));
        });
    }

    switches.forEach(button => {
        button.addEventListener('click', () => {
            const language = button.dataset.selectLanguage;
            const previous = document.documentElement.lang;
            applyLanguage(language);
            if (previous !== document.documentElement.lang) {
                document.dispatchEvent(new CustomEvent('notonza:language-change', { detail: previous }));
            }
            try {
                localStorage.setItem(storageKey, language);
            } catch {
                // The selected language is still applied to the current page.
            }
        });
    });

    // 履歴復元時は有効な保存値だけを反映し、言語変更の通知や再保存は行わない。
    window.addEventListener('pageshow', event => {
        if (event.persisted) {
            applyLanguage(readLanguage());
        }
    });

    applyLanguage(readLanguage() ?? 'en');
    if (switchGroup) {
        switchGroup.hidden = false;
    }
})();
