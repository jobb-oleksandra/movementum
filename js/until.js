/* Skjuler tekst med data-until="ÅÅÅÅ-MM-DD" når datoen er passert (norsk tid),
   f.eks. «Full refusjon ved avbestilling innen 16. desember». */
(() => {
  'use strict';
  const today = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Oslo'}).format(new Date());
  document.querySelectorAll('[data-until]').forEach(el => {
    if (today > el.dataset.until) el.hidden = true;
  });
})();
