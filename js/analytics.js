(() => {
    // Only the canonical production origin contributes to this property.
    if (window.location.origin !== 'https://notonza.dev') return;

    const measurementId = 'G-CQ7MP0P18W';

    window.dataLayer = window.dataLayer || [];
    function gtag() {
        window.dataLayer.push(arguments);
    }

    gtag('js', new Date());
    // This site uses Analytics for audience measurement, not advertising.
    gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
    });
    gtag('config', measurementId, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false
    });

    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(tag);
})();
