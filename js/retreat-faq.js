/** Subtle FAQ expansion with height animation; no library dependency. */
(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 290;
  const easing = 'cubic-bezier(0.22, 0.72, 0.24, 1)';

  // Spørsmål og svar / redaksjonelle detaljer: animerer høyden på svaret.
  document.querySelectorAll('.retreat-faq details, .editorial-details').forEach((details) => {
    const summary = details.querySelector('summary');
    const panel = details.querySelector('.retreat-faq-answer, .editorial-details-answer');
    if (!summary || !panel || !panel.animate) return;

    let animation = null;
    let desiredOpen = details.open;

    summary.addEventListener('click', (event) => {
      event.preventDefault();
      desiredOpen = !desiredOpen;

      if (prefersReducedMotion.matches) {
        if (animation) animation.cancel();
        details.open = desiredOpen;
        panel.style.height = '';
        panel.style.opacity = '';
        return;
      }

      // Preserve the current visible height even if the user rapidly toggles.
      const startingHeight = details.open ? panel.getBoundingClientRect().height : 0;
      if (animation) animation.cancel();
      if (!details.open) details.open = true;
      panel.style.height = `${startingHeight}px`;
      panel.style.overflow = 'hidden';

      const targetHeight = desiredOpen ? panel.scrollHeight : 0;
      animation = panel.animate(
        [
          { height: `${startingHeight}px`, opacity: desiredOpen ? 0.3 : 1 },
          { height: `${targetHeight}px`, opacity: desiredOpen ? 1 : 0.3 }
        ],
        { duration, easing }
      );
      const current = animation;
      current.onfinish = () => {
        if (animation !== current) return;
        if (!desiredOpen) details.open = false;
        panel.style.height = '';
        panel.style.opacity = '';
        panel.style.overflow = '';
        animation = null;
      };
    });
  });

  // Programposter: animerer høyden på HELE posten (fra bare tittellinjen til
  // full høyde), ikke bare teksten. Da finnes det ingen marg eller polstring
  // som «henger igjen» og hopper bort til slutt, verken ved åpning eller lukking.
  // Klassen .is-open følger klikket med en gang, så farger toner samtidig.
  const agendaDuration = 420;
  const agendaEasing = 'cubic-bezier(0.32, 0.08, 0.24, 1)';

  document.querySelectorAll('.agenda-item details').forEach((details) => {
    const summary = details.querySelector('summary');
    const panel = details.querySelector('.agenda-more');
    const item = details.closest('.agenda-item');
    if (!summary || !panel || !details.animate) return;

    let animation = null;
    let fade = null;
    let desiredOpen = details.open;

    const setOpenClass = (open) => {
      details.classList.toggle('is-open', open);
      item?.classList.toggle('is-open', open);
    };

    summary.addEventListener('click', (event) => {
      event.preventDefault();
      desiredOpen = !desiredOpen;
      setOpenClass(desiredOpen);

      if (prefersReducedMotion.matches) {
        if (animation) animation.cancel();
        if (fade) fade.cancel();
        details.open = desiredOpen;
        details.style.height = '';
        details.style.overflow = '';
        return;
      }

      const from = details.getBoundingClientRect().height;
      if (animation) animation.cancel();
      if (fade) fade.cancel();
      if (!details.open) details.open = true;

      // Sluttens høyde: tittellinjen alene (lukket) eller hele posten (åpen).
      details.style.height = '';
      const to = desiredOpen
        ? details.getBoundingClientRect().height
        : summary.getBoundingClientRect().height;

      details.style.height = `${from}px`;
      details.style.overflow = 'hidden';

      animation = details.animate(
        [{ height: `${from}px` }, { height: `${to}px` }],
        { duration: agendaDuration, easing: agendaEasing }
      );
      fade = panel.animate(
        [{ opacity: desiredOpen ? 0 : 1 }, { opacity: desiredOpen ? 1 : 0 }],
        { duration: desiredOpen ? agendaDuration : agendaDuration * 0.7, easing: 'ease', fill: 'forwards' }
      );

      const current = animation;
      current.onfinish = () => {
        if (animation !== current) return;
        if (!desiredOpen) details.open = false;
        details.style.height = '';
        details.style.overflow = '';
        if (fade) fade.cancel();
        animation = null;
        fade = null;
      };
    });
  });
})();
