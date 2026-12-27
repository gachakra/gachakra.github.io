(() => {
    const supportedLanguages = ['ja', 'en'];
    const storageKey = 'notonza.language';
    const switches = document.querySelectorAll('[data-select-language]');
    const sections = document.querySelectorAll('[data-language]');
    const switchGroup = document.querySelector('.language-switch');

    function readLanguage() {
        try {
            const saved = localStorage.getItem(storageKey);
            if (supportedLanguages.includes(saved)) {
                return saved;
            }
        } catch {
            // Language selection still works if storage is unavailable.
        }

        return 'en';
    }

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

    applyLanguage(readLanguage());
    if (switchGroup) {
        switchGroup.hidden = false;
    }
})();
