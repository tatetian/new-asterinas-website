/* Asterinas website · the key innovations (.inno, see components.css).
   Tabs select one innovation at a time: the tab gets aria-selected, its
   panel .is-on. A blue bar under the tabs slides to the selected one.
   Arrow keys, Home and End move between tabs. A link to #framekernel,
   #kernelets or #graft selects that one. Without this script there are no
   tabs and every innovation shows in full. */
{
  const root = document.querySelector('[data-innovations]');
  if (root) {
    const list = root.querySelector('[role="tablist"]');
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const panels = [...root.querySelectorAll('[role="tabpanel"]')];
    const keys = tabs.map(t => t.dataset.key);

    // Place the sliding bar under the selected tab.
    const mark = () => {
      const t = tabs.find(t => t.getAttribute('aria-selected') === 'true');
      list.style.setProperty('--tab-x', t.offsetLeft + 'px');
      list.style.setProperty('--tab-w', t.offsetWidth + 'px');
    };

    const select = (key, focus) => {
      tabs.forEach(t => {
        const on = t.dataset.key === key;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panels.forEach(p => p.classList.toggle('is-on', p.dataset.for === key));
      mark();
    };

    tabs.forEach(t => t.addEventListener('click', () => select(t.dataset.key)));
    list.addEventListener('keydown', e => {
      const i = tabs.indexOf(document.activeElement);
      const n = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (i < 0 || n === undefined) return;
      e.preventDefault();
      select(keys[(n + tabs.length) % tabs.length], true);
    });

    // The browser jumps to the link's target before this runs, when the
    // target may still be hidden (stacked layouts show only the selected
    // panel), so scroll to it again once it is selected.
    const fromHash = () => {
      const key = decodeURIComponent(location.hash.slice(1));
      if (!keys.includes(key)) return;
      select(key);
      panels.find(p => p.dataset.for === key).scrollIntoView({ block: 'start' });
    };
    addEventListener('hashchange', fromHash);

    root.classList.add('is-ready');
    select(keys[0]);
    fromHash();
    // Tab widths change as the web fonts load and on resize.
    const ro = new ResizeObserver(mark);
    tabs.forEach(t => ro.observe(t));
    requestAnimationFrame(() => list.classList.add('is-set'));
  }
}
