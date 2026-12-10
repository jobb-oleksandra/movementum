/* Samtykke til informasjonskapsler og innhold fra tredjeparter.
   Kategorier:
     media      – video fra Vimeo (ellers vises lokal MP4 fra eget domene)
     marketing  – Meta-piksel (måling av annonser fra Facebook/Instagram)
   Nødvendig lagring (selve samtykkevalget) krever ikke samtykke.
   Versjon 2 (10.12.2026): ny kategori «marketing», derfor spørres alle på nytt.

   API:  window.MovementumConsent.has('media' | 'marketing') -> true/false
         window.MovementumConsent.open()                    -> åpner innstillingene igjen
   Hendelse: document 'movementum:consent' med detail = { media, marketing } */
(() => {
  'use strict';
  const KEY = 'movementum-consent';
  const VERSION = 2;
  const CATEGORIES = ['media', 'marketing'];
  const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000; // spør på nytt etter 12 måneder

  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!value || value.v !== VERSION) return null;
      if (CATEGORIES.some(c => typeof value[c] !== 'boolean')) return null;
      if (Date.now() - Date.parse(value.date) > MAX_AGE_MS) return null;
      return value;
    } catch (_) { return null; }
  };

  let state = read();

  const save = choice => {
    // Trekkes et samtykke tilbake, lastes siden på nytt, så Vimeo og Meta forsvinner.
    const withdrawn = CATEGORIES.some(c => Boolean(state?.[c]) && !choice[c]);
    state = {v: VERSION, media: choice.media, marketing: choice.marketing, date: new Date().toISOString()};
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {}
    if (withdrawn) {
      document.dispatchEvent(new CustomEvent('movementum:consent-withdrawn', {detail: {...choice}}));
      location.reload();
      return;
    }
    document.dispatchEvent(new CustomEvent('movementum:consent', {detail: {media: choice.media, marketing: choice.marketing}}));
  };

  let banner = null;
  let lastFocus = null;

  const close = () => {
    if (!banner) return;
    banner.hidden = true;
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  };

  const build = () => {
    banner = document.createElement('section');
    banner.className = 'consent-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-labelledby', 'consent-title');
    banner.innerHTML = `
      <div class="consent-inner">
        <div class="consent-text">
          <h2 id="consent-title">Informasjonskapsler</h2>
          <p>Vi bruker kun nødvendig lagring for å huske valget ditt. Med ditt samtykke viser vi
          videoer fra Vimeo og måler annonsene våre på Facebook og Instagram med Meta-pikselen.
          Begge kan sette informasjonskapsler og motta IP-adressen din.
          Les mer i <a href="personvern.html">personvernerklæringen</a>.</p>
          <div class="consent-settings" hidden>
            <label class="consent-option">
              <input type="checkbox" checked disabled />
              <span><strong>Nødvendige</strong> Husker valget ditt. Alltid på.</span>
            </label>
            <label class="consent-option">
              <input type="checkbox" data-consent-category="media" />
              <span><strong>Video</strong> Viser videoer fra Vimeo.</span>
            </label>
            <label class="consent-option">
              <input type="checkbox" data-consent-category="marketing" />
              <span><strong>Markedsføring</strong> Meta-piksel: måler hvordan annonser på Facebook og Instagram fungerer.</span>
            </label>
          </div>
        </div>
        <div class="consent-actions">
          <button type="button" class="consent-button" data-consent="reject">Kun nødvendige</button>
          <button type="button" class="consent-button" data-consent="accept">Godta alle</button>
          <button type="button" class="consent-button consent-button-text" data-consent="settings" aria-expanded="false">Innstillinger</button>
          <button type="button" class="consent-button" data-consent="save" hidden>Lagre valg</button>
        </div>
      </div>`;

    const settings = banner.querySelector('.consent-settings');
    const boxes = [...banner.querySelectorAll('[data-consent-category]')];
    const settingsButton = banner.querySelector('[data-consent="settings"]');
    const saveButton = banner.querySelector('[data-consent="save"]');

    banner.addEventListener('click', event => {
      const choice = event.target.closest?.('[data-consent]')?.dataset.consent;
      if (!choice) return;
      if (choice === 'settings') {
        boxes.forEach(box => { box.checked = Boolean(state?.[box.dataset.consentCategory]); });
        settings.hidden = false;
        saveButton.hidden = false;
        settingsButton.hidden = true;
        settingsButton.setAttribute('aria-expanded', 'true');
        boxes[0].focus();
        return;
      }
      if (choice === 'save') {
        const picked = {};
        boxes.forEach(box => { picked[box.dataset.consentCategory] = box.checked; });
        save(picked);
      } else {
        const all = choice === 'accept';
        save({media: all, marketing: all});
      }
      close();
    });
    banner.addEventListener('keydown', event => {
      if (event.key === 'Escape' && state) close();
    });
    // Først i dokumentet, så tastaturbrukere når valget med en gang (WCAG 2.4.3).
    document.body.prepend(banner);
  };

  const open = () => {
    lastFocus = document.activeElement;
    if (!banner) build();
    banner.hidden = false;
    banner.querySelector('[data-consent="accept"]').focus({preventScroll: true});
  };

  window.MovementumConsent = {
    has: category => Boolean(state && state[category]),
    decided: () => Boolean(state),
    open
  };

  const init = () => {
    document.querySelectorAll('[data-consent-open]').forEach(el => {
      el.addEventListener('click', event => { event.preventDefault(); open(); });
    });
    if (!state) {
      build();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
