/* Program på retreat-siden: «Lørdag | Søndag» som faner.
   Uten JavaScript vises begge dagene under hverandre, som før.
   Tastatur: piltastene flytter mellom fanene (WAI-ARIA tabs-mønster). */
(() => {
  'use strict';
  const wrap = document.querySelector('.retreat-program-days');
  if (!wrap) return;
  const days = [...wrap.querySelectorAll('.retreat-program-day')];
  if (days.length < 2) return;

  const list = document.createElement('div');
  list.className = 'retreat-program-tabs';
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', 'Velg dag');

  const tabs = days.map((day, i) => {
    const label = day.querySelector('.retreat-day-label')?.textContent.trim() || `Dag ${i + 1}`;
    const date = day.querySelector('.retreat-day-date')?.textContent.trim().replace(/\s*\d{4}$/, '') || '';
    const id = `program-dag-${i + 1}`;
    day.id = `${id}-panel`;
    day.setAttribute('role', 'tabpanel');
    day.setAttribute('aria-labelledby', id);
    day.tabIndex = 0;

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = id;
    tab.className = 'retreat-program-tab';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', day.id);
    tab.innerHTML = `<span class="retreat-program-tab-day"></span><span class="retreat-program-tab-date"></span>`;
    tab.firstChild.textContent = label;
    tab.lastChild.textContent = date;
    list.appendChild(tab);
    return tab;
  });

  const select = (index, focus) => {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      days[i].hidden = !on;
    });
    if (focus) tabs[index].focus();
  };

  // Fanene står fast øverst mens man blar i programmet. Bytter man dag
  // langt nede, hopper siden til starten av den nye dagen.
  const toTop = () => {
    const top = wrap.getBoundingClientRect().top;
    if (top >= 0) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top: window.scrollY + top, behavior: reduce ? 'auto' : 'smooth'});
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => { select(i, false); toTop(); });
    tab.addEventListener('keydown', event => {
      const keys = {ArrowRight: 1, ArrowLeft: -1, Home: -i, End: tabs.length - 1 - i};
      if (!(event.key in keys)) return;
      event.preventDefault();
      select((i + keys[event.key] + tabs.length) % tabs.length, true);
    });
  });

  wrap.prepend(list);
  wrap.classList.add('is-tabbed');
  select(0, false);
})();
