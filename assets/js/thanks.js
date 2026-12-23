/* Community page, "Thank you": renders assets/data/thank-you.json, which the nightly
   analyzer (tools/thank-you) rebuilds. Strings come from _data/community.yml. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = $('.thanks');
  const T = JSON.parse($('#thanks-i18n').textContent);
  const ZH = /^zh/i.test(document.documentElement.lang);
  const SPRITE = $('.site-nav use').getAttribute('href').split('#')[0];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
  const num = n => n.toLocaleString('en-US');
  const PAGE = 10; // people shown before "Show all"
  const TOP_ORGS = 5; // organizations shown before "Show all organizations"

  const per = $('#periods'), orgsEl = $('#orgs'), rk = $('#ranking'), sum = $('#contrib-sum');
  const chip = $('#org-filter'), more = $('#ranking-more'), orgsMore = $('#orgs-more');
  let D, period = 'all', filter = null, showAll = false, showAllOrgs = false;

  const orgName = id => {
    if (id === null) return T.independent;
    const o = D.orgs[id] || {};
    return (ZH && o.name_zh) || o.name || id;
  };
  const initials = (name, n) => esc([...String(name).trim()].filter((c, i, a) => i === 0 || a[i - 1] === ' ').slice(0, n).join('').toUpperCase());
  const avatarUrl = (p, size) => p.id ? `https://avatars.githubusercontent.com/u/${p.id}?s=${size}&v=4`
    : p.login ? `https://github.com/${encodeURIComponent(p.login)}.png?size=${size}` : null;
  // Initials sit under the image, so a blocked or slow avatar host still shows something.
  const face = (p, size) => {
    const url = avatarUrl(p, size);
    return `${initials(p.name, size < 64 ? 1 : 2)}${url ? `<img src="${url}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}`;
  };

  function render() {
    const P = D.periods[period];
    $$('button', per).forEach(b => b.setAttribute('aria-selected', String(b.dataset.period === period)));
    const [, phrase] = T.periods[period];
    sum.innerHTML = fill(esc(T.summary), { n: `<strong style="color:var(--ink)">${P.contributors}</strong>`, phrase: esc(phrase) });

    // Organizations: ranked bars, largest first; "Independent or unknown" last
    // and gray. Only the top few show until asked for the rest.
    const rows = P.orgs.filter(o => o.score > 0);
    const max = Math.max(1, ...rows.map(o => o.score));
    const total = rows.reduce((a, o) => a + o.score, 0) || 1;
    const named = rows.filter(o => o.id !== null);
    orgsMore.hidden = showAllOrgs || named.length <= TOP_ORGS;
    orgsEl.innerHTML = (orgsMore.hidden ? rows : named.slice(0, TOP_ORGS)).map(o => {
      const other = o.id === null;
      const name = esc(orgName(o.id));
      const label = fill(o.people === 1 ? T.people_one : T.people_many, { count: num(o.people) });
      const tip = `${orgName(o.id)}${ZH ? '：' : ': '}${num(o.score)} ${T.points} · ${Math.round(o.score / total * 100)}%`;
      const faces = o.members.slice(0, 3).map(k => `<span title="${esc(D.people[k].name)}">${face(D.people[k], 56)}</span>`).join('');
      const rest = o.people - Math.min(3, o.members.length);
      const head = other ? `<span class="orgs__name"><span>${name}</span><small>${label}</small></span>`
        : `<button type="button" class="orgs__name" data-org="${esc(o.id)}" aria-pressed="${filter === o.id}"><span>${name}</span><small>${label}</small></button>`;
      return `<li class="${other ? 'is-other' : ''}"${!other && filter === o.id ? ' aria-current="true"' : ''}>${head}
        <span class="bar" data-tip="${esc(tip)}"><i style="--v:${(o.score / max * 100).toFixed(1)}%"></i><b>${num(o.score)}</b></span>
        <span class="avatars" aria-hidden="true">${faces}${rest > 0 ? `<span class="avatars__more">+${num(rest)}</span>` : ''}</span></li>`;
    }).join('');
    $$('button[data-org]', orgsEl).forEach(b => b.addEventListener('click', () => {
      filter = filter === b.dataset.org ? null : b.dataset.org;
      showAll = false;
      render();
      if (filter) $('#people-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));

    // People: overall rank, filtered to an organization's members when one is selected.
    chip.innerHTML = filter === null ? '' : `<button type="button" class="filter-chip" aria-label="${esc(T.show_everyone)}">${esc(orgName(filter))}<svg class="i" aria-hidden="true"><use href="${SPRITE}#close"/></svg></button>`;
    $('button', chip)?.addEventListener('click', () => { filter = null; render(); });
    const ranked = P.people.map((x, i) => ({ ...x, rank: i + 1 }));
    const members = filter === null ? null : new Set((P.orgs.find(o => o.id === filter) || { members: [] }).members);
    const shown = members ? ranked.filter(x => members.has(x.p)) : ranked;
    const list = showAll ? shown : shown.slice(0, PAGE);
    const top = Math.max(1, ranked[0]?.score || 1);
    rk.innerHTML = list.map(x => {
      const p = D.people[x.p];
      const who = p.login ? `<a href="https://github.com/${encodeURIComponent(p.login)}">${esc(p.name)}</a>` : `<span class="ranking__name">${esc(p.name)}</span>`;
      const orgs = x.orgs.length ? x.orgs.map(orgName).join(ZH ? '、' : ', ') : T.independent;
      const sub = [p.login ? '@' + p.login : '', orgs].filter(Boolean).map(esc).join(' · ');
      return `<li><span class="ranking__rank">${x.rank}</span>
        <span class="ranking__avatar" aria-hidden="true">${face(p, 80)}</span>
        <span class="ranking__who">${who}<span>${sub}</span></span>
        <span class="ranking__bar"><i style="--v:${(x.score / top * 100).toFixed(1)}%"></i></span>
        <span class="ranking__score">${num(x.score)}</span></li>`;
    }).join('');
    more.hidden = showAll || shown.length <= PAGE;
    more.textContent = fill(T.show_all, { count: num(shown.length) });
  }

  // "How we count" is folded; a link to it opens it. Browsers that open a
  // <details> for a link to something inside it do this without the script.
  const method = $('#method');
  const openMethod = () => { method.closest('details').open = true; };
  if (location.hash === '#method') openMethod();
  $$('a[href="#method"]').forEach(a => a.addEventListener('click', openMethod));

  let moved = false;
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, () => { moved = true; }, { once: true, passive: true }));

  fetch(root.dataset.src, { cache: 'no-cache' })
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(data => {
      D = data;
      per.innerHTML = Object.keys(D.periods).map(k => `<button type="button" role="tab" data-period="${k}">${esc((T.periods[k] || [k])[0])}</button>`).join('');
      $$('button', per).forEach(b => b.addEventListener('click', () => { period = b.dataset.period; showAll = false; render(); }));
      more.addEventListener('click', () => { showAll = true; render(); });
      orgsMore.addEventListener('click', () => { showAllOrgs = true; render(); });
      const date = new Date(D.generated + 'T00:00:00Z').toLocaleDateString(T.locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
      $('#data-date').textContent = fill(T.updated, { date });
      $('#repo-list').innerHTML = D.repos.map(r => `<a href="https://github.com/${esc(r)}">${esc(r)}</a>`).join(ZH ? '、' : ', ');
      render();
      // The lists just pushed everything below them down. If the reader came for
      // one of those (#board, #method) and hasn't moved, take them back.
      if (!moved && location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant', block: 'start' });
    })
    .catch(() => {
      rk.insertAdjacentHTML('beforebegin', `<p class="thanks-empty">${esc(T.error)}</p>`);
    });
}
