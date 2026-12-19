/* Asterinas website · small progressive enhancements. The pages work
   without this script; it adds the live GitHub numbers, the phone menu, the
   language menu's closing on a click elsewhere, and copy buttons on code
   blocks. The hero's screenshot gallery is gallery.js. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ZH = /^zh/i.test(document.documentElement.lang);
  const REPO = 'asterinas/asterinas';

  /* ── Phone menu ── */
  $$('.site-nav__menu').forEach(btn => btn.addEventListener('click', () => {
    const nav = btn.closest('.site-nav');
    const open = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? btn.dataset.labelClose : btn.dataset.labelOpen);
    const use = $('use', btn);
    const href = use.getAttribute('href');
    use.setAttribute('href', href.slice(0, href.indexOf('#')) + (open ? '#close' : '#menu'));
  }));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') $$('.site-nav.is-open .site-nav__menu').forEach(b => b.click());
  });

  /* ── Language menu (<details>): close on a click elsewhere or Escape ── */
  const menus = $$('.lang-menu');
  document.addEventListener('click', e => menus.forEach(m => { if (m.open && !m.contains(e.target)) m.open = false; }));
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    menus.forEach(m => { if (m.open) { m.open = false; $('summary', m).focus(); } });
  });

  /* ── Live GitHub numbers, cached for an hour ── */
  const cached = (key, url, pick) => {
    try {
      const hit = JSON.parse(localStorage.getItem(key) || 'null');
      if (hit && Date.now() - hit.t < 36e5) return Promise.resolve(hit.v);
    } catch (e) {}
    return fetch(url, { headers: { Accept: 'application/vnd.github+json' } })
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(d => {
        const v = pick(d);
        try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), v })); } catch (e) {}
        return v;
      });
  };
  const fmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n);
  if ($('[data-stars]')) {
    cached('aster-stars', `https://api.github.com/repos/${REPO}`, d => d.stargazers_count)
      .then(n => { if (typeof n === 'number') $$('[data-stars]').forEach(el => { el.textContent = fmt(n); }); })
      .catch(() => {});
  }
  if ($('[data-release]')) {
    cached('aster-release', `https://api.github.com/repos/${REPO}/releases/latest`, d => d.tag_name)
      .then(tag => { if (tag) $$('[data-release]').forEach(el => { el.textContent = tag; el.hidden = false; }); })
      .catch(() => {});
  }

  /* ── Copy buttons on code blocks ── */
  $$('.prose div.highlighter-rouge').forEach(block => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code__copy';
    btn.textContent = ZH ? '复制' : 'Copy';
    btn.addEventListener('click', () => {
      navigator.clipboard?.writeText($('pre', block).innerText).then(() => {
        btn.textContent = ZH ? '已复制' : 'Copied';
        setTimeout(() => { btn.textContent = ZH ? '复制' : 'Copy'; }, 1400);
      });
    });
    block.appendChild(btn);
  });
}
