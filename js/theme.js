(() => {
    const supportedThemes = ['gofun', 'white', 'kinari', 'hakuji', 'shironeri', 'pale-shironeri', 'usugumonezu', 'sakura', 'haizakura', 'byakuroku', 'seiji', 'seiji-a', 'seiji-b', 'seiji-c', 'aitetsu', 'sumi'];
    const defaultTheme = 'gofun';
    const storageKey = 'notonza.theme';
    const root = document.documentElement;

    function readTheme() {
        try {
            const saved = localStorage.getItem(storageKey);
            if (supportedThemes.includes(saved)) {
                return saved;
            }
        } catch {
            // The site remains usable when storage is unavailable.
        }
        return defaultTheme;
    }

    // Run in the head before styles are loaded to avoid a flash of the
    // default light theme on reload when a dark theme was selected.
    root.dataset.theme = readTheme();

    document.addEventListener('DOMContentLoaded', () => {
        const group = document.querySelector('.theme-switch');
        if (!group) return;

        const buttons = group.querySelectorAll('[data-select-theme]');

        function applyTheme(theme) {
            if (!supportedThemes.includes(theme)) return;

            root.dataset.theme = theme;
            buttons.forEach(button => {
                button.setAttribute('aria-pressed', String(button.dataset.selectTheme === theme));
            });
        }

        buttons.forEach(button => {
            button.addEventListener('click', () => {
                const theme = button.dataset.selectTheme;
                if (!supportedThemes.includes(theme)) return;

                applyTheme(theme);
                try {
                    localStorage.setItem(storageKey, theme);
                } catch {
                    // The selection still applies to this document.
                }
            });
        });

        applyTheme(root.dataset.theme);
        group.hidden = false;
    });
})();
