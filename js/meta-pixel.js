/* Meta-piksel (samme datasett som nettbutikken movementum.shop).
   Lastes KUN når besøkende har gitt samtykke til «Markedsføring» i
   samtykkebanneret (js/consent.js). Uten samtykke sendes ingenting til Meta.

   Hendelser:
     PageView          – alle sider
     ViewContent       – retreat-siden og Movementum Woman (coaching)
     InitiateCheckout  – klikk på «Kjøp billett» / «Kjøp» (lenker til kassen i nettbutikken)
   Selve kjøpet (Purchase) måles i nettbutikken. */
(() => {
  'use strict';
  const PIXEL_ID = '30066840572922205';
  let loaded = false;

  const page = (() => {
    const path = location.pathname;
    if (/retreat\.html$/i.test(path)) return {name: 'Movementum Retreat 16.–17. januar 2027', category: 'Retreat'};
    if (/woman\.html$/i.test(path)) return {name: 'Movementum Woman – personlig coaching', category: 'Coaching'};
    return null;
  })();

  const load = () => {
    if (loaded) return;
    loaded = true;
    /* Meta sin standard innlastingskode, uten <noscript>-bilde (det ville
       sendt data uten samtykke). */
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
    if (page) {
      window.fbq('track', 'ViewContent', {content_name: page.name, content_category: page.category});
    }
  };

  // Klikk på kjøpsknapper som går til kassen i nettbutikken.
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href*="movementum.shop/cart/"]');
    if (!link || !loaded || typeof window.fbq !== 'function') return;
    window.fbq('track', 'InitiateCheckout', {
      content_name: page?.name || document.title,
      content_category: page?.category || 'Nettside'
    });
  });

  // Fjerner Meta sin førstepartskapsel når samtykket trekkes tilbake.
  document.addEventListener('movementum:consent-withdrawn', () => {
    const host = location.hostname.replace(/^www\./, '');
    ['_fbp', '_fbc'].forEach(name => {
      document.cookie = `${name}=; Max-Age=0; path=/`;
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.${host}`;
    });
  });

  const start = () => {
    if (window.MovementumConsent?.has('marketing')) load();
    document.addEventListener('movementum:consent', event => {
      if (event.detail?.marketing) load();
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
