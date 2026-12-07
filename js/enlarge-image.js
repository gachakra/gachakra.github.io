document.addEventListener('DOMContentLoaded', function() {
    const zoomableImages = document.querySelectorAll('.zoomable');

    zoomableImages.forEach(image => {
        const isArtwork = image.classList.contains('mm-columns__img');
        function openImage() {
            if (isArtwork && window.matchMedia('(min-width: 769px) and (hover: hover) and (pointer: fine)').matches) {
                openArtworkViewer(image);
            } else {
                toggleImageZoom(image);
            }
        }
        image.addEventListener('click', openImage);

        if (isArtwork) {
            image.tabIndex = 0;
            image.setAttribute('role', 'button');
            image.addEventListener('keydown', event => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openImage();
                }
            });
        }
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
    /**
     * A desktop artwork viewer with fit-relative zoom, click-to-zoom at the
     * selected point, and drag/scroll panning. The full-resolution variant
     * replaces the preview only after decoding, without resetting zoom.
     */
    function openArtworkViewer(source) {
        const ja = document.documentElement.lang === 'ja';
        const label = (en, jp) => ja ? jp : en;
        const dialog = document.createElement('dialog');
        dialog.className = 'artwork-viewer';
        dialog.setAttribute('aria-labelledby', 'artwork-viewer-title');

        const toolbar = document.createElement('div');
        toolbar.className = 'artwork-viewer-toolbar';
        const title = document.createElement('h2');
        title.className = 'artwork-viewer-title';
        title.id = 'artwork-viewer-title';
        title.textContent = source.alt;
        toolbar.appendChild(title);

        function iconButton(name, path) {
            const button = document.createElement('button');
            button.type = 'button';
            button.title = name;
            button.setAttribute('aria-label', name);
            // The SVG paths below are static application-owned icon markup.
            button.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
            toolbar.appendChild(button);
            return button;
        }

        const lens = '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>';
        const minus = iconButton(label('Zoom out', '縮小'), lens + '<path d="M7 10h6"/>');
        const scaleLabel = document.createElement('output');
        scaleLabel.className = 'artwork-viewer-scale';
        scaleLabel.setAttribute('aria-live', 'polite');
        toolbar.appendChild(scaleLabel);
        const plus = iconButton(label('Zoom in', '拡大'), lens + '<path d="M7 10h6m-3-3v6"/>');
        const fit = iconButton(label('Fit entire image', '全体表示'), '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><rect x="8" y="8" width="8" height="8"/>');
        const close = iconButton(label('Close', '閉じる'), '<path d="m6 6 12 12M18 6 6 18"/>');
        close.autofocus = true;

        const viewport = document.createElement('div');
        viewport.className = 'artwork-viewer-viewport';
        viewport.tabIndex = 0;
        viewport.setAttribute('aria-label', label('Artwork, scroll to pan', 'イラスト、スクロールで移動'));
        const stage = document.createElement('div');
        stage.className = 'artwork-viewer-stage';
        const image = new Image();
        image.alt = source.alt;
        image.draggable = false;
        stage.appendChild(image);
        viewport.appendChild(stage);
        dialog.append(toolbar, viewport);
        document.body.appendChild(dialog);

        let zoom = 1;
        let fitWidth = 0;
        let fitHeight = 0;
        let maximum = 2;
        let drag = null;
        let dragged = false;
        const step = 1.35;

        function center() {
            const rect = viewport.getBoundingClientRect();
            return { x: rect.left + viewport.clientWidth / 2, y: rect.top + viewport.clientHeight / 2 };
        }

        function applyZoom(requested, point = center()) {
            if (!fitWidth || !fitHeight) return;
            const before = image.getBoundingClientRect();
            const x = before.width ? Math.max(0, Math.min(1, (point.x - before.left) / before.width)) : .5;
            const y = before.height ? Math.max(0, Math.min(1, (point.y - before.top) / before.height)) : .5;
            zoom = Math.max(1, Math.min(maximum, requested));
            const width = fitWidth * zoom;
            const height = fitHeight * zoom;
            image.style.width = width + 'px';
            image.style.height = height + 'px';
            stage.style.width = Math.max(viewport.clientWidth, width + 48) + 'px';
            stage.style.height = Math.max(viewport.clientHeight, height + 48) + 'px';
            const after = image.getBoundingClientRect();
            viewport.scrollLeft += after.left + x * after.width - point.x;
            viewport.scrollTop += after.top + y * after.height - point.y;
            if (zoom === 1) {
                viewport.scrollLeft = 0;
                viewport.scrollTop = 0;
            }
            minus.disabled = zoom <= 1;
            plus.disabled = zoom >= maximum;
            fit.disabled = zoom <= 1;
            image.classList.toggle('at-max-zoom', zoom >= maximum);
            scaleLabel.textContent = Math.round(zoom * 100) + '%';
        }

        function recalculateFit() {
            if (!image.naturalWidth || !image.naturalHeight) return;
            const ratio = Math.min(
                Math.max(1, viewport.clientWidth - 48) / image.naturalWidth,
                Math.max(1, viewport.clientHeight - 48) / image.naturalHeight,
                1
            );
            fitWidth = image.naturalWidth * ratio;
            fitHeight = image.naturalHeight * ratio;
            // Allow original-pixel inspection on large images, and a modest
            // enlargement on smaller ones, with a practical upper bound.
            maximum = Math.max(2, Math.min(8, 1 / ratio));
            applyZoom(zoom);
        }

        minus.disabled = true;
        plus.disabled = true;
        fit.disabled = true;
        scaleLabel.textContent = '100%';
        minus.addEventListener('click', () => applyZoom(zoom / step));
        plus.addEventListener('click', () => applyZoom(zoom * step));
        fit.addEventListener('click', () => applyZoom(1));
        close.addEventListener('click', () => dialog.close());

        image.addEventListener('load', recalculateFit);
        image.addEventListener('click', event => {
            if (dragged) return;
            applyZoom(zoom * step, { x: event.clientX, y: event.clientY });
        });
        stage.addEventListener('click', event => {
            if (event.target === stage && !dragged && zoom === 1) dialog.close();
        });

        // Reset gesture bookkeeping before a new click, including clicks in
        // the empty stage after a previous drag.
        stage.addEventListener('pointerdown', () => {
            dragged = false;
            drag = null;
        }, { capture: true });

        image.addEventListener('pointerdown', event => {
            if (event.button !== 0 || zoom <= 1) return;
            drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
        });
        image.addEventListener('pointermove', event => {
            if (!drag || event.pointerId !== drag.id) return;
            if (!(event.buttons & 1)) {
                finishDrag(event);
                return;
            }
            const dx = event.clientX - drag.x;
            const dy = event.clientY - drag.y;
            if (!dragged && Math.hypot(dx, dy) < 5) return;
            if (!dragged) {
                dragged = true;
                image.setPointerCapture(event.pointerId);
                image.classList.add('is-dragging');
            }
            viewport.scrollLeft = drag.left - dx;
            viewport.scrollTop = drag.top - dy;
        });
        function finishDrag(event) {
            if (!drag || event.pointerId !== drag.id) return;
            drag = null;
            image.classList.remove('is-dragging');
        }
        image.addEventListener('pointerup', finishDrag);
        image.addEventListener('pointercancel', finishDrag);
        image.addEventListener('lostpointercapture', finishDrag);

        dialog.addEventListener('keydown', event => {
            if (event.key === '+' || event.key === '=') {
                event.preventDefault();
                applyZoom(zoom * step);
            } else if (event.key === '-') {
                event.preventDefault();
                applyZoom(zoom / step);
            } else if (event.key === '0') {
                event.preventDefault();
                applyZoom(1);
            }
        });

        const observer = new ResizeObserver(recalculateFit);
        dialog.addEventListener('close', () => {
            observer.disconnect();
            dialog.remove();
            source.focus({ preventScroll: true });
        }, { once: true });
        dialog.showModal();
        observer.observe(viewport);
        image.src = source.currentSrc || source.src;
        if (image.complete) recalculateFit();

        const fullSrc = source.dataset.fullSrc;
        if (fullSrc) {
            const fullImage = new Image();
            fullImage.src = fullSrc;
            fullImage.decode().then(() => {
                if (dialog.open && dialog.isConnected) image.src = fullImage.src;
            }).catch(() => {
                // A failed full-resolution request leaves the preview usable.
            });
        }
    }
});
