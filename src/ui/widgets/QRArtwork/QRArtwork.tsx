import { NotonzaSignature } from '@/ui/components/NotonzaSignature/NotonzaSignature'
import { Elsewhere } from '@/ui/components/SocialLinks/Elsewhere'

// Start as soon as the artwork is parsed, independently of hydration and
// the other page scripts. A failed request leaves the native link usable.
const qrBootstrap = `(() => {
  const link = document.querySelector('.qr-code-link');
  const script = document.createElement('script');
  const desktop = matchMedia('(hover: hover) and (pointer: fine)');

  function preventPendingTap(event) {
    if (event.pointerType === 'touch' || (event.detail > 0 && !desktop.matches)) {
      event.preventDefault();
    }
  }

  link.addEventListener('click', preventPendingTap);
  script.src = '/js/qr-interaction.js?v=6';
  script.onload = script.onerror = () => link.removeEventListener('click', preventPendingTap);
  document.head.appendChild(script);
})();`

export function QRArtwork() {
  return (
      <section className="qr-page-content" aria-label="QR Code">
        <div className="centered-image">
          <a className="qr-code-link"
             href="/"
             aria-label="Visit notonza.dev"
             suppressHydrationWarning
          >
            {/* QR version 3, error correction H. Transparent four-module quiet zone. */}
            <svg className="qr-code-img"
                 xmlns="http://www.w3.org/2000/svg"
                 viewBox="0 0 37 37"
                 role="img"
                 aria-label="QR Code for notonza.dev"
            >
              <g className="qr-code-modules" transform="translate(4 4)">
                <rect x="8" y="0" width="1" height="1"/>
                <rect x="10.04" y="0.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="0.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="0.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="0.04" width=".92" height=".92" rx=".45"/>
                <rect x="17.04" y="0.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="0.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="0.04" width=".92" height=".92" rx=".45"/>
                <rect x="9.04" y="1.04" width=".92" height=".92" rx=".45"/>
                <rect x="11.04" y="1.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="1.04" width=".92" height=".92" rx=".45"/>
                <rect x="16.04" y="1.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="1.04" width=".92" height=".92" rx=".45"/>
                <rect x="8" y="2" width="1" height="1"/>
                <rect x="9.04" y="2.04" width=".92" height=".92" rx=".45"/>
                <rect x="11.04" y="2.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="2.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="2.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="2.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="2.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="2.04" width=".92" height=".92" rx=".45"/>
                <rect x="9.04" y="3.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="3.04" width=".92" height=".92" rx=".45"/>
                <rect x="16.04" y="3.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="17.04" y="3.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="3.04" width=".92" height=".92" rx=".45"/>
                <rect x="8" y="4" width="1" height="1"/>
                <rect x="9.04" y="4.04" width=".92" height=".92" rx=".45"/>
                <rect x="10.04" y="4.04" width=".92" height=".92" rx=".45"/>
                <rect x="11.04" y="4.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="4.04" width=".92" height=".92" rx=".45"/>
                <rect x="15.04" y="4.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="4.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="19.04" y="4.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="4.04" width=".92" height=".92" rx=".45"/>
                <rect x="9.04" y="5.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="5.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="5.04" width=".92" height=".92" rx=".45"/>
                <rect x="16.04" y="5.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="5.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="5.04" width=".92" height=".92" rx=".45"/>
                <rect x="8" y="6" width="1" height="1"/>
                <rect x="10" y="6" width="1" height="1"/>
                <rect x="12" y="6" width="1" height="1"/>
                <rect x="14" y="6" width="1" height="1"/>
                <rect x="16" y="6" width="1" height="1"/>
                <rect x="18" y="6" width="1" height="1"/>
                <rect x="20" y="6" width="1" height="1"/>
                <rect x="8" y="7" width="1" height="1"/>
                <rect x="10.04" y="7.04" width=".92" height=".92" rx=".45"/>
                <rect x="11.04" y="7.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="7.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="7.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="14.04" y="7.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="7.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="7.04" width=".92" height=".92" rx=".45"/>
                <rect x="5" y="8" width="1" height="1"/>
                <rect x="6" y="8" width="1" height="1"/>
                <rect x="11.04" y="8.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="8.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="8.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="8.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="8.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="8.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="8.04" width=".92" height=".92" rx=".45"/>
                <rect x="22" y="8" width="1" height="1"/>
                <rect x="24" y="8" width="1" height="1"/>
                <rect x="26" y="8" width="1" height="1"/>
                <rect x="28" y="8" width="1" height="1"/>
                <rect x="2.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="3.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="4.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="8.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="9.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="10.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="16.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="21.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="23.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="24.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="27.04" y="9.04" width=".92" height=".92" rx=".45"/>
                <rect x="0.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect x="2.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect x="6" y="10" width="1" height="1"/>
                <rect className="qr-accent" x="9.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect x="10.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect x="15.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect x="16.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect x="17.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="20.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect x="21.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect x="22.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect x="23.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect x="24.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect x="26.04" y="10.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="0.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect x="2.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect x="3.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect x="5.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect x="7.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="11.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect x="15.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect x="17.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="22.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect x="23.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect x="24.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect x="25.04" y="11.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="2.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="3.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="4.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="5.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="6" y="12" width="1" height="1"/>
                <rect x="7.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="8.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="9.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="13.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="15.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="16.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="17.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="21.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="22.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="25.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="27.04" y="12.04" width=".92" height=".92" rx=".45"/>
                <rect x="1.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="5.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="7.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="16.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="17.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="22.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="24.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="25.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="27.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="28.04" y="13.04" width=".92" height=".92" rx=".45"/>
                <rect x="0.04" y="14.04" width=".92" height=".92" rx=".45"/>
                <rect x="3.04" y="14.04" width=".92" height=".92" rx=".45"/>
                <rect x="6" y="14" width="1" height="1"/>
                <rect x="9.04" y="14.04" width=".92" height=".92" rx=".45"/>
                <rect x="10.04" y="14.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="14.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="14.04" width=".92" height=".92" rx=".45"/>
                <rect x="15.04" y="14.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="17.04" y="14.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="14.04" width=".92" height=".92" rx=".45"/>
                <rect x="23.04" y="14.04" width=".92" height=".92" rx=".45"/>
                <rect x="1.04" y="15.04" width=".92" height=".92" rx=".45"/>
                <rect x="3.04" y="15.04" width=".92" height=".92" rx=".45"/>
                <rect x="5.04" y="15.04" width=".92" height=".92" rx=".45"/>
                <rect x="7.04" y="15.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="8.04" y="15.04" width=".92" height=".92" rx=".45"/>
                <rect x="9.04" y="15.04" width=".92" height=".92" rx=".45"/>
                <rect x="10.04" y="15.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="15.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="19.04" y="15.04" width=".92" height=".92" rx=".45"/>
                <rect x="24.04" y="15.04" width=".92" height=".92" rx=".45"/>
                <rect x="25.04" y="15.04" width=".92" height=".92" rx=".45"/>
                <rect x="26.04" y="15.04" width=".92" height=".92" rx=".45"/>
                <rect x="0.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect x="1.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect x="3.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect x="6" y="16" width="1" height="1"/>
                <rect x="7.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect x="9.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="10.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect x="11.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect x="15.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect x="17.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="21.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect x="25.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect x="26.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect x="28.04" y="16.04" width=".92" height=".92" rx=".45"/>
                <rect x="0.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect x="2.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect x="3.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect x="5.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect x="7.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect x="10.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect x="11.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect x="22.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="23.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect x="24.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect x="28.04" y="17.04" width=".92" height=".92" rx=".45"/>
                <rect x="0.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect x="1.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect x="2.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect x="5.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect x="6" y="18" width="1" height="1"/>
                <rect x="11.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="14.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect x="23.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect x="24.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect x="26.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect x="28.04" y="18.04" width=".92" height=".92" rx=".45"/>
                <rect x="0.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="3.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="4.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="7.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="8.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="10.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="21.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="22.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="23.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="24.04" y="19.04" width=".92" height=".92" rx=".45"/>
                <rect x="0.04" y="20.04" width=".92" height=".92" rx=".45"/>
                <rect x="6" y="20" width="1" height="1"/>
                <rect className="qr-accent" x="7.04" y="20.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="20.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="20.04" width=".92" height=".92" rx=".45"/>
                <rect x="15.04" y="20.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="20.04" width=".92" height=".92" rx=".45"/>
                <rect x="20" y="20" width="1" height="1"/>
                <rect x="21" y="20" width="1" height="1"/>
                <rect x="22" y="20" width="1" height="1"/>
                <rect x="23" y="20" width="1" height="1"/>
                <rect x="24" y="20" width="1" height="1"/>
                <rect x="26.04" y="20.04" width=".92" height=".92" rx=".45"/>
                <rect x="8" y="21" width="1" height="1"/>
                <rect className="qr-accent" x="9.04" y="21.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="21.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="21.04" width=".92" height=".92" rx=".45"/>
                <rect x="15.04" y="21.04" width=".92" height=".92" rx=".45"/>
                <rect x="17.04" y="21.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="21.04" width=".92" height=".92" rx=".45"/>
                <rect x="20" y="21" width="1" height="1"/>
                <rect x="24" y="21" width="1" height="1"/>
                <rect x="25.04" y="21.04" width=".92" height=".92" rx=".45"/>
                <rect x="26.04" y="21.04" width=".92" height=".92" rx=".45"/>
                <rect x="10.04" y="22.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="22.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="22.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="22.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="22.04" width=".92" height=".92" rx=".45"/>
                <rect x="20" y="22" width="1" height="1"/>
                <rect x="22" y="22" width="1" height="1"/>
                <rect x="24" y="22" width="1" height="1"/>
                <rect x="8" y="23" width="1" height="1"/>
                <rect x="9.04" y="23.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="13.04" y="23.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="23.04" width=".92" height=".92" rx=".45"/>
                <rect x="15.04" y="23.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="23.04" width=".92" height=".92" rx=".45"/>
                <rect x="20" y="23" width="1" height="1"/>
                <rect x="24" y="23" width="1" height="1"/>
                <rect x="25.04" y="23.04" width=".92" height=".92" rx=".45"/>
                <rect x="27.04" y="23.04" width=".92" height=".92" rx=".45"/>
                <rect x="28.04" y="23.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="24.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="24.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="24.04" width=".92" height=".92" rx=".45"/>
                <rect x="20" y="24" width="1" height="1"/>
                <rect x="21" y="24" width="1" height="1"/>
                <rect x="22" y="24" width="1" height="1"/>
                <rect x="23" y="24" width="1" height="1"/>
                <rect x="24" y="24" width="1" height="1"/>
                <rect x="12.04" y="25.04" width=".92" height=".92" rx=".45"/>
                <rect x="16.04" y="25.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="17.04" y="25.04" width=".92" height=".92" rx=".45"/>
                <rect x="19.04" y="25.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="25.04" width=".92" height=".92" rx=".45"/>
                <rect x="23.04" y="25.04" width=".92" height=".92" rx=".45"/>
                <rect x="25.04" y="25.04" width=".92" height=".92" rx=".45"/>
                <rect x="26.04" y="25.04" width=".92" height=".92" rx=".45"/>
                <rect x="27.04" y="25.04" width=".92" height=".92" rx=".45"/>
                <rect x="9.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="10.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="15.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="16.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="19.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="21.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="22.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="23.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="24.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="26.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="27.04" y="26.04" width=".92" height=".92" rx=".45"/>
                <rect x="9.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="10.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect x="11.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect x="12.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect x="13.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect x="15.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect x="17.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect x="18.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect x="20.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect className="qr-accent" x="21.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect x="24.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect x="25.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect x="26.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect x="28.04" y="27.04" width=".92" height=".92" rx=".45"/>
                <rect x="14.04" y="28.04" width=".92" height=".92" rx=".45"/>
                <rect x="15.04" y="28.04" width=".92" height=".92" rx=".45"/>
                <rect x="22.04" y="28.04" width=".92" height=".92" rx=".45"/>
                <rect x="24.04" y="28.04" width=".92" height=".92" rx=".45"/>
                <rect x="26.04" y="28.04" width=".92" height=".92" rx=".45"/>
                <g className="qr-particle-finder">
                  <rect className="qr-finder" x="0.5" y="0.5" width="6" height="6" rx="1" fill="none" strokeWidth="1"/>
                  <rect className="qr-accent" x="2" y="2" width="3" height="3" rx=".85"/>
                </g>
                <g className="qr-particle-finder">
                  <rect className="qr-finder" x="22.5" y="0.5" width="6" height="6" rx="1" fill="none" strokeWidth="1"/>
                  <rect className="qr-accent" x="24" y="2" width="3" height="3" rx=".85"/>
                </g>
                <g className="qr-particle-finder">
                  <rect className="qr-finder" x="0.5" y="22.5" width="6" height="6" rx="1" fill="none" strokeWidth="1"/>
                  <rect className="qr-accent" x="2" y="24" width="3" height="3" rx=".85"/>
                </g>
              </g>
            </svg>
            <NotonzaSignature variant="qr"/>
          </a>
        </div>
        <script dangerouslySetInnerHTML={{ __html: qrBootstrap }}/>
        <p style={{ textAlign: 'center' }}
           lang="en"
           data-language="en"
        >
          <a href="/">Visit<br/>notonza.dev</a>
        </p>
        <p style={{ textAlign: 'center' }}
           lang="ja"
           data-language="ja"
           hidden
        >
          <a href="/">notonza.dev<br/>へ</a>
        </p>
        <Elsewhere/>
      </section>
  )
}
