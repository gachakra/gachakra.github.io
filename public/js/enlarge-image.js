/**
 * 拡大対象の画像に操作を割り当てる。作品一覧ではキーボードからも開ける拡大・移動用の
 * ダイアログを使い、その他の画像ではクリックで閉じる簡易表示を使う。
 * どちらも開いた時点で元画像に通知し、高解像度版の読み込み完了は待たない。
 */
(() => {
    const zoomableImages = document.querySelectorAll('.zoomable');

    zoomableImages.forEach(image => {
        const isArtwork = image.classList.contains('mm-columns__img');
        function openImage() {
            if (isArtwork) {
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

    /**
     * ブラウザーが選んだプレビューを先に表示し、デコードできた高解像度版と差し替える。
     * 閉じる操作は表示した要素自身が受け持ち、読み込みが後から完了しても再表示しない。
     */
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
        image.dispatchEvent(new Event('notonza:image-open'));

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
     * A minimal image lightbox with fit-relative magnification, Shift-click
     * to shrink and drag/scroll panning. The full-resolution variant
     * replaces the preview only after decoding, without resetting zoom.
     */
    function openArtworkViewer(source) {
        const ja = document.documentElement.lang === 'ja';
        const label = (en, jp) => ja ? jp : en;
        const dialog = document.createElement('dialog');
        dialog.className = 'artwork-viewer';
        dialog.setAttribute('aria-label', source.alt);

        const toolbar = document.createElement('div');
        toolbar.className = 'artwork-viewer-toolbar';

        /**
         * 開いた時点の言語で操作名を付け、ツールバーにボタンを追加する。
         * `path` は SVG に直接埋め込むため、このファイルで定義する固定の図形だけを渡す。
         */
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

        const viewport = document.createElement('div');
        viewport.className = 'artwork-viewer-viewport';
        viewport.tabIndex = 0;
        viewport.autofocus = true;
        viewport.setAttribute('aria-label', label('Artwork. Click to zoom in, Shift-click to zoom out, drag or scroll to pan, Escape to close.', 'イラスト。クリックで拡大、Shift＋クリックで縮小、ドラッグまたはスクロールで移動、Escで閉じる。'));
        const stage = document.createElement('div');
        stage.className = 'artwork-viewer-stage';
        const image = new Image();
        image.alt = source.alt;
        image.draggable = false;
        stage.appendChild(image);
        viewport.appendChild(stage);
        const zoomHint = document.createElement('span');
        zoomHint.className = 'artwork-viewer-zoom-hint';
        zoomHint.textContent = label('Shift + click to zoom out', 'Shift + クリックで縮小');
        zoomHint.hidden = true;
        zoomHint.setAttribute('aria-hidden', 'true');
        dialog.append(viewport, toolbar, zoomHint);
        document.body.appendChild(dialog);

        const touchFirst = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
        const pageScroll = { x: window.scrollX, y: window.scrollY };
        let stageInset = 48;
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

        /**
         * 利用者の操作で実際に倍率が変わったときだけ、元画像に拡大・縮小の方向を通知する。
         * 上限や下限に達した後の同じ操作では通知しない。
         * 初期表示・高解像度版の読み込み・リサイズによる再計算は通知に含めない。
         */
        function applyZoom(requested, point) {
            const previous = zoom;
            renderZoom(requested, point);
            if (zoom !== previous) {
                source.dispatchEvent(new CustomEvent('notonza:artwork-zoom', {
                    detail: zoom > previous ? 'in' : 'out',
                }));
            }
        }

        /**
         * 全体表示を 1 とする倍率で画像とスクロール領域を更新する。
         * 指定点（省略時は表示領域の中心）が画像のどこに重なるかを比率で記録し、
         * 拡縮後もその箇所が同じ画面位置に来るようスクロールを補正する。全体表示では原点に戻す。
         */
        function renderZoom(requested, point = center()) {
            if (!fitWidth || !fitHeight) return;
            const before = image.getBoundingClientRect();
            const x = before.width ? Math.max(0, Math.min(1, (point.x - before.left) / before.width)) : .5;
            const y = before.height ? Math.max(0, Math.min(1, (point.y - before.top) / before.height)) : .5;
            zoom = Math.max(1, Math.min(maximum, requested));
            const width = fitWidth * zoom;
            const height = fitHeight * zoom;
            image.style.width = width + 'px';
            image.style.height = height + 'px';
            stage.style.width = Math.max(viewport.clientWidth, width + stageInset) + 'px';
            stage.style.height = Math.max(viewport.clientHeight, height + stageInset) + 'px';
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
            zoomHint.hidden = zoom <= 1;
        }

        /**
         * 画像の読み込みや表示領域の変化に合わせ、余白を含めて収まる大きさを求め直す。
         * 全体表示で元の寸法を超えないようにし、現在の相対倍率は新しい上限の範囲で引き継ぐ。
         */
        function recalculateFit() {
            if (!image.naturalWidth || !image.naturalHeight) return;
            stageInset = 2 * (parseFloat(getComputedStyle(stage).paddingLeft) || 0);
            const ratio = Math.min(
                Math.max(1, viewport.clientWidth - stageInset) / image.naturalWidth,
                Math.max(1, viewport.clientHeight - stageInset) / image.naturalHeight,
                1
            );
            fitWidth = image.naturalWidth * ratio;
            fitHeight = image.naturalHeight * ratio;
            // Allow original-pixel inspection on large images, and a modest
            // enlargement on smaller ones, with a practical upper bound.
            maximum = Math.max(2, Math.min(8, 1 / ratio));
            renderZoom(zoom);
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
            applyZoom(event.shiftKey ? zoom / step : zoom * step, {
                x: event.clientX,
                y: event.clientY
            });
        });
        stage.addEventListener('click', event => {
            if (event.target === stage && !dragged) dialog.close();
        });

        // Reset gesture bookkeeping before a new click, including clicks in
        // the empty stage after a previous drag.
        stage.addEventListener('pointerdown', () => {
            dragged = false;
            drag = null;
        }, { capture: true });

        image.addEventListener('pointerdown', event => {
            // Let the scrollable viewport handle touch panning natively.
            if (event.pointerType !== 'mouse' || event.button !== 0 || zoom <= 1) return;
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

        /**
         * ドラッグを始めたポインターの追跡を終了する。直後の click で拡大したり閉じたりしないよう、
         * ドラッグしたという記録は次の押下まで残す。
         */
        function finishDrag(event) {
            if (!drag || event.pointerId !== drag.id) return;
            drag = null;
            image.classList.remove('is-dragging');
        }
        image.addEventListener('pointerup', finishDrag);
        image.addEventListener('pointercancel', finishDrag);
        image.addEventListener('lostpointercapture', finishDrag);

        function setZoomOutCursor(shift) {
            dialog.classList.toggle('is-zooming-out', shift);
        }

        function resetZoomOutCursor() {
            setZoomOutCursor(false);
        }

        // Update the cursor even when Shift changes while the mouse is
        // stationary. A pointer event's modifier state decides the action.
        dialog.addEventListener('pointermove', event => setZoomOutCursor(event.shiftKey));
        window.addEventListener('blur', resetZoomOutCursor);
        dialog.addEventListener('keyup', event => setZoomOutCursor(event.shiftKey));

        dialog.addEventListener('keydown', event => {
            setZoomOutCursor(event.shiftKey);
            if (event.ctrlKey || event.metaKey || event.altKey) return;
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
        // 閉じ方によらずページの固定を解除し、スクロール位置を動かさずに操作元へフォーカスを戻す。
        dialog.addEventListener('close', () => {
            observer.disconnect();
            window.removeEventListener('blur', resetZoomOutCursor);
            dialog.remove();
            document.documentElement.classList.remove('artwork-viewer-scroll-locked');
            if (touchFirst) {
                document.body.classList.remove('artwork-viewer-scroll-frozen');
                document.body.style.removeProperty('--artwork-scroll-top');
                document.body.style.removeProperty('--artwork-scroll-left');
                window.scrollTo({ left: pageScroll.x, top: pageScroll.y, behavior: 'instant' });
            }
            source.focus({ preventScroll: true });
        }, { once: true });
        dialog.showModal();
        source.dispatchEvent(new Event('notonza:image-open'));
        viewport.focus({ preventScroll: true });
        // Like the code-sample dialog, avoid root-overflow changes on touch
        // browsers where they can destabilize the sticky header/viewport.
        if (touchFirst) {
            document.body.style.setProperty('--artwork-scroll-top', `${-pageScroll.y}px`);
            document.body.style.setProperty('--artwork-scroll-left', `${-pageScroll.x}px`);
            document.body.classList.add('artwork-viewer-scroll-frozen');
        } else {
            document.documentElement.classList.add('artwork-viewer-scroll-locked');
        }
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
})();
