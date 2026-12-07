document.addEventListener('DOMContentLoaded', function() {
    const zoomableImages = document.querySelectorAll('.zoomable');

    zoomableImages.forEach(image => {
        image.addEventListener('click', () => {
            toggleImageZoom(image);
        });
    });

    function toggleImageZoom(image) {
        const enlargedContainer = document.createElement('div');
        enlargedContainer.classList.add('enlarged-img');

        const enlargedImage = document.createElement('img');
        enlargedImage.src = image.currentSrc || image.src;
        enlargedImage.alt = image.alt;

        enlargedContainer.appendChild(enlargedImage);
        enlargedContainer.addEventListener('click', () => {
            enlargedContainer.remove();
        });
        document.body.appendChild(enlargedContainer);

        // Keep the preview visible until the original-resolution variant is
        // decoded. If loading fails or the overlay closes, retain the preview.
        const fullSrc = image.dataset.fullSrc;
        if (fullSrc) {
            const fullImage = new Image();
            fullImage.alt = image.alt;
            fullImage.src = fullSrc;
            fullImage.decode().then(() => {
                if (enlargedContainer.isConnected) {
                    enlargedImage.replaceWith(fullImage);
                }
            }).catch(() => {
                // The existing preview remains usable.
            });
        }
    }
});
