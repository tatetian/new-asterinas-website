{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const ZH = /^zh/i.test(root.lang);
  const BASE = document.currentScript.src.replace(/js[/]guide[.]js([?].*)?$/, '');
  const SPRITE = BASE + '../assets/icons/sprite.svg';
  const L = (en, zh) => ZH ? zh : en;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ── Theme switch (guide only; the site follows the OS) ── */
  const themeBtns = $$('[data-theme-set]');
  const applyTheme = t => {
    if (t === 'auto') delete root.dataset.theme; else root.dataset.theme = t;
    themeBtns.forEach(b => b.setAttribute('aria-selected', String(b.dataset.themeSet === t)));
    try { t === 'auto' ? localStorage.removeItem('sg-theme') : localStorage.setItem('sg-theme', t); } catch (e) {}
    requestAnimationFrame(renderPairs);
  };
  themeBtns.forEach(b => b.addEventListener('click', () => applyTheme(b.dataset.themeSet)));
  applyTheme(root.dataset.theme || 'auto');
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => requestAnimationFrame(renderPairs));

  /* ── Live GitHub star count ── */
  const fmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n);
  fetch('https://api.github.com/repos/asterinas/asterinas')
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(d => { if (typeof d.stargazers_count === 'number') $$('[data-stars]').forEach(el => { el.textContent = fmt(d.stargazers_count); }); })
    .catch(() => {});

  /* ── Color swatches ── */
  const SW = [
    [L('Neutrals', '中性色'), [
      ['paper', '#ffffff', '#0c0d12', L('Page ground.', '页面底色。')],
      ['paper-2', '#f4f5f7', '#14161d', L('Alternate bands, figure panels, code chips, inputs.', '交替色带、图示底板、行内代码、输入框。')],
      ['paper-3', '#eceef2', '#1c1f28', L('Hardware in figures; hover fills.', '图示中的硬件；悬停填充。')],
      ['ink', '#0b0d1a', '#f2f3f7', L('Headings and body text.', '标题与正文。')],
      ['ink-2', '#4b5064', '#a7abba', L('Leads, descriptions, secondary text.', '导语、说明、次要文字。')],
      ['ink-3', '#666b80', '#8a8fa0', L('Captions, dates, metadata. Passes 4.5:1 on paper and paper-2.', '图注、日期、元信息。在 paper 和 paper-2 上对比度达到 4.5:1。')],
      ['line', '#e4e6ec', '#242734', L('Hairlines and dividers.', '细线与分隔线。')],
      ['line-2', '#c9ccd6', '#393d4d', L('Control borders, figure outlines, the roadmap rail.', '控件边框、图示轮廓、路线图轨道。')],
    ]],
    [L('Aster blue', '星绽蓝'), [
      ['aster', '#1937ff', '#1937ff', L('The brand field: hero band, primary buttons, roadmap nodes. Same in both themes.', '品牌色块：首屏色带、主按钮、路线图节点。两种主题下相同。')],
      ['aster-hover', '#0f26d6', '#3a55ff', L('Hover state of aster fills.', 'aster 填充的悬停状态。')],
      ['aster-tint', '#eef1ff', '#12163a', L('Safe-Rust fill in figures; icon discs.', '图示中安全 Rust 的填充；图标底盘。')],
      ['aster-soft', '#dde3ff', '#1b2263', L('Secondary blue: spokes, selection.', '次要蓝色：辐条、选中背景。')],
      ['aster-light', '#8c9cff', '#8c9cff', L('Blue text on dark and night grounds.', '深色和 night 底色上的蓝色文字。')],
      ['aster-line', '#1937ff', '#5a72ff', L('Blue strokes, bars and nodes: figure outlines, roadmap, ranking bars.', '蓝色描边、条形和节点：图示轮廓、路线图、排行条。')],
      ['on-aster', '#ffffff', '#ffffff', L('Text on aster (6.9:1).', 'aster 上的文字（6.9:1）。')],
      ['on-aster-2', '#c9d1ff', '#c9d1ff', L('Secondary text and outlines on aster (4.6:1).', 'aster 上的次要文字和轮廓（4.6:1）。')],
      ['link', '#1937ff', '#8c9cff', L('Links and blue text.', '链接与蓝色文字。')],
    ]],
    [L('Ember', '余烬橙'), [
      ['ember', '#ff6a1a', '#ff6a1a', L('Confined unsafe code: the OSTD core. Marks and fills only, never body text.', '受限的 unsafe 代码：OSTD 核心。只用于标记和填充，绝不用于正文。')],
      ['ember-ink', '#b83d00', '#ff8a4c', L('Ember as text, such as the vOSTD label.', '作为文字的橙色，例如 vOSTD 标签。')],
      ['ember-tint', '#fff0e8', '#2e1609', L('Fill for confined unsafe code in figures.', '图示中受限 unsafe 代码的填充。')],
      ['on-ember', '#0b0d1a', '#0b0d1a', L('Text on ember (6.8:1).', 'ember 上的文字（6.8:1）。')],
    ]],
    [L('Night and focus', 'Night 与焦点'), [
      ['night', '#0b0d1a', '#05060a', L('Code blocks and terminals, in both themes.', '代码块与终端，两种主题通用。')],
      ['on-night', '#e8eaf2', '#e8eaf2', L('Text on night.', 'night 上的文字。')],
      ['focus', '#1937ff', '#8c9cff', L('Focus ring: 2px solid, 3px offset; white on the blue field.', '焦点环：2px 实线，偏移 3px；在蓝色色块上为白色。')],
    ]],
  ];
  const sw = $('#swatches');
  if (sw) sw.innerHTML = SW.map(([group, list]) => `
    <h4 class="t-h4" style="margin:var(--s-6) 0 var(--s-4)">${esc(group)}</h4>
    <div class="sg-swatches">${list.map(([n, l, d, u]) => `
      <div class="sg-swatch">
        <div class="sg-swatch__chip" style="background:var(--${n})"></div>
        <div><div class="sg-swatch__name">--${esc(n)}</div>
        <div class="sg-swatch__val">${l === d ? esc(l) : `${esc(l)} · ${esc(d)}`}</div>
        <div class="sg-swatch__use">${esc(u)}</div></div>
      </div>`).join('')}</div>`).join('');

  /* ── Contrast pairs, measured in the current theme ── */
  const PAIRS = [
    ['ink', 'paper'], ['ink-2', 'paper'], ['ink-3', 'paper-2'], ['link', 'paper'], ['on-aster', 'aster'], ['on-aster-2', 'aster'],
    ['on-ember', 'ember'], ['ember-ink', 'ember-tint'], ['on-night', 'night'],
  ].map(([fg, bg]) => [L(`${fg} on ${bg}`, `${bg} 上的 ${fg}`), fg, bg]);
  const pairsEl = $('#pairs');
  if (pairsEl) pairsEl.innerHTML = PAIRS.map(([label, fg, bg]) => `
    <div class="sg-pair" style="color:var(--${fg});background:var(--${bg});box-shadow:inset 0 0 0 1px var(--line)">
      <b data-ratio>–</b><span>${esc(label)}</span></div>`).join('');
  const lum = rgb => {
    const [r, g, b] = rgb.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const parse = s => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  function renderPairs() {
    $$('.sg-pair').forEach(el => {
      const cs = getComputedStyle(el);
      const a = lum(parse(cs.color)), b = lum(parse(cs.backgroundColor));
      const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      $('[data-ratio]', el).textContent = r.toFixed(1) + ':1' + (r >= 4.5 ? '' : ' ✕');
    });
  }
  renderPairs();

  /* ── Spacing scale ── */
  const sp = $('#space');
  if (sp) sp.innerHTML = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128].map((v, i) =>
    `<div class="sg-space__row"><b>--s-${i + 1}</b><span>${v}px</span><i style="width:${v / 128 * 100}%"></i></div>`).join('');

  /* ── Icon grid ── */
  const ICONS = ['safety', 'performance', 'generality', 'compatibility', 'framekernel', 'kernelet', 'graft', 'sandbox', 'confidential',
    'github', 'star', 'download', 'docs', 'blog', 'chat', 'globe', 'arrow-right', 'arrow-up-right', 'menu', 'close', 'sun', 'moon'];
  const ig = $('#icon-grid');
  if (ig) ig.innerHTML = ICONS.map(n => `<div class="sg-icon"><svg class="i" aria-hidden="true"><use href="${SPRITE}#${n}"/></svg><span>${n}</span></div>`).join('');

  /* ── Nav menu toggle ── */
  $$('.site-nav__menu').forEach(btn => btn.addEventListener('click', () => {
    const nav = btn.closest('.site-nav');
    const open = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? L('Close menu', '关闭菜单') : L('Open menu', '打开菜单'));
    $('use', btn).setAttribute('href', `${SPRITE}#${open ? 'close' : 'menu'}`);
  }));

  /* ── Sponsors: placeholder tiers at a few sizes ── */
  const spDemo = $('#sponsors-demo'), spCounts = $('#sponsor-counts');
  if (spDemo && spCounts) {
    const SIZES = [[2, 5], [3, 5], [4, 12]];
    const tile = n => `<li><a class="sponsor" href="#components"><span class="logo-ph">${L('Sponsor', '赞助单位')} ${String.fromCharCode(65 + n)}</span></a></li>`;
    const tier = (lead, from, n) => {
      const id = lead ? 'tier-lead' : 'tier-sponsors';
      return `<section class="sponsors__tier${lead ? ' sponsors__tier--lead' : ''}" aria-labelledby="${id}">
        <h3 class="sponsors__label" id="${id}">${lead ? L('Lead sponsors', '主要赞助单位') : L('Sponsors', '赞助单位')}</h3>
        <ul class="sponsors__grid">${Array.from({ length: n }, (_, k) => tile(from + k)).join('')}</ul></section>`;
    };
    const showSponsors = i => {
      const [lead, rest] = SIZES[i];
      $$('button', spCounts).forEach((b, j) => b.setAttribute('aria-selected', String(i === j)));
      spDemo.innerHTML = tier(true, 0, lead) + tier(false, lead, rest);
    };
    spCounts.innerHTML = SIZES.map(([a, b]) => `<button type="button" role="tab">${a} + ${b}</button>`).join('');
    $$('button', spCounts).forEach((b, i) => b.addEventListener('click', () => showSponsors(i)));
    showSponsors(1);
  }

  /* ── Thank-you page (sample data) ──
     Organizations are credited per person per year, by commit email. The
     real page reads one JSON file; this sample has the same shape. */
  const ORGS = [L('University A', '高校 A'), L('Company B', '企业 B'), L('University C', '高校 C'), L('Research lab D', '研究机构 D'), L('Company E', '企业 E')];
  const NONE = L('Independent or unknown', '个人或未知');
  const PEOPLE = [
    ['Mira Chen', 'mirachen', 0], ['Jonas Weber', 'jweber', 1], ['Arun Iyer', 'arun-iyer', 2], ['Sofia Lindqvist', 'sofial', -1],
    ['Kenji Watanabe', 'kwatanabe', 0], ['Léa Moreau', 'leamoreau', 3], ['Tomás Ruiz', 'truiz', 1], ['Hana Novak', 'hnovak', 4],
  ];
  // Everyone outside the top eight, per organization (last slot: independent or unknown).
  const REST_SCORE = [3410, 2280, 1120, 640, 310, 2290], REST_PEOPLE = [41, 28, 17, 9, 5, 114];
  const PERIODS = [
    [L('All time', '全部'), L('so far', '迄今'), 214, 1, [1832, 1411, 1206, 980, 744, 612, 590, 433]],
    [L('Past year', '过去一年'), L('in the past year', '过去一年里'), 96, .42, [702, 655, 540, 498, 377, 301, 260, 199]],
    [L('Past 6 months', '过去 6 个月'), L('in the past six months', '过去 6 个月里'), 61, .25, [388, 340, 312, 260, 211, 160, 133, 90]],
    [L('Past 3 months', '过去 3 个月'), L('in the past three months', '过去 3 个月里'), 42, .14, [201, 176, 150, 122, 98, 77, 61, 40]],
    [L('Past month', '过去一个月'), L('in the past month', '过去一个月里'), 27, .06, [88, 70, 66, 51, 40, 33, 21, 12]],
  ];
  const per = $('#periods'), rk = $('#ranking'), sum = $('#contrib-sum'), orgsEl = $('#orgs'), chip = $('#org-filter');
  const num = n => n.toLocaleString('en-US');
  const initials = name => esc(name.split(' ').map(w => w[0]).join(''));
  let period = 0, filter = null;
  function render() {
    const [, phrase, count, k, scores] = PERIODS[period];
    $$('button', per).forEach((b, j) => b.setAttribute('aria-selected', String(period === j)));
    const n = `<strong style="color:var(--ink)">${count}</strong>`;
    sum.innerHTML = ZH ? `${esc(phrase)}共有 ${n} 位贡献者参与了星绽的开发。谢谢你们。`
                       : `We have had ${n} people contribute to Asterinas ${esc(phrase)}. Thank you.`;
    const people = scores.map((s, j) => { const [name, login, org] = PEOPLE[(j + period) % PEOPLE.length]; return { rank: j + 1, s, name, login, org }; });

    if (orgsEl) {
      const rows = [...ORGS.keys(), -1].map(o => {
        const mine = people.filter(x => x.org === o), slot = o < 0 ? ORGS.length : o;
        return { o, name: o < 0 ? NONE : ORGS[o], mine,
          score: mine.reduce((a, x) => a + x.s, 0) + Math.round(REST_SCORE[slot] * k),
          count: mine.length + Math.max(1, Math.round(REST_PEOPLE[slot] * k)) };
      });
      const named = rows.filter(r => r.o >= 0).sort((a, b) => b.score - a.score);
      const ordered = [...named, rows.find(r => r.o < 0)];
      const max = Math.max(...ordered.map(r => r.score)), total = ordered.reduce((a, r) => a + r.score, 0);
      orgsEl.innerHTML = ordered.map(r => {
        const share = Math.round(r.score / total * 100);
        const faces = r.mine.slice(0, 3).map(x => `<span title="${esc(x.name)}">${esc(x.name[0])}</span>`).join('');
        const more = r.count - Math.min(3, r.mine.length);
        const label = ZH ? `${r.count} 人` : `${r.count} ${r.count === 1 ? 'person' : 'people'}`;
        const name = r.o < 0 ? `<span class="orgs__name"><span>${esc(r.name)}</span><small>${label}</small></span>`
          : `<button type="button" class="orgs__name" data-org="${r.o}" aria-pressed="${filter === r.o}"><span>${esc(r.name)}</span><small>${label}</small></button>`;
        return `<li class="${r.o < 0 ? 'is-other' : ''}"${filter === r.o ? ' aria-current="true"' : ''}>${name}
          <span class="bar" data-tip="${esc(r.name)}${ZH ? '：' : ': '}${num(r.score)} ${L('points', '分')} · ${share}%"><i style="--v:${(r.score / max * 100).toFixed(1)}%"></i><b>${num(r.score)}</b></span>
          <span class="avatars" aria-hidden="true">${faces}${more > 0 ? `<span class="avatars__more">+${more}</span>` : ''}</span></li>`;
      }).join('');
      $$('button[data-org]', orgsEl).forEach(b => b.addEventListener('click', () => {
        const o = +b.dataset.org; filter = filter === o ? null : o; render();
      }));
    }

    if (chip) {
      chip.innerHTML = filter === null ? '' : `<button type="button" class="filter-chip" aria-label="${L('Show everyone', '显示全部')}">${esc(ORGS[filter])}<svg class="i"><use href="${SPRITE}#close"/></svg></button>`;
      $('button', chip)?.addEventListener('click', () => { filter = null; render(); });
    }
    const shown = filter === null ? people : people.filter(x => x.org === filter);
    const max = people[0].s;
    rk.innerHTML = shown.map(x => `
      <li><span class="ranking__rank">${x.rank}</span>
      <span class="ranking__avatar" aria-hidden="true">${initials(x.name)}</span>
      <span class="ranking__who"><a href="#thanks">${esc(x.name)}</a><span>@${esc(x.login)} · ${esc(x.org < 0 ? NONE : ORGS[x.org])}</span></span>
      <span class="ranking__bar"><i style="--v:${(x.s / max * 100).toFixed(1)}%"></i></span>
      <span class="ranking__score">${num(x.s)}</span></li>`).join('');
  }
  if (per && rk) {
    per.innerHTML = PERIODS.map(([label], i) => `<button type="button" role="tab" id="period-${i}">${esc(label)}</button>`).join('');
    $$('button', per).forEach((b, i) => b.addEventListener('click', () => { period = i; render(); }));
    render();
  }

  /* ── Copy button on code blocks ── */
  $$('.code__copy').forEach(btn => btn.addEventListener('click', () => {
    const code = btn.closest('.code').querySelector('pre').innerText;
    navigator.clipboard?.writeText(code).then(() => { btn.textContent = L('Copied', '已复制'); setTimeout(() => { btn.textContent = L('Copy', '复制'); }, 1400); });
  }));

  /* ── Language links keep the reader's place (both guides share section ids) ── */
  $$('[data-keep-hash]').forEach(a => a.addEventListener('click', () => {
    const cur = $('.sg-toc a.is-on');
    if (cur) a.setAttribute('href', a.getAttribute('href').split('#')[0] + cur.getAttribute('href'));
  }));

  /* ── Highlight the current section in the jump bar ── */
  const links = $$('.sg-toc a');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('.sg-section').forEach(s => io.observe(s));

  /* ── ?only=<selector> shows just that element (for reviews and screenshots) ── */
  const only = new URLSearchParams(location.search).get('only');
  if (only) {
    let el = null; try { el = document.querySelector(only); } catch (e) {}
    for (let n = el; n && n !== document.body; n = n.parentElement)
      for (const sib of n.parentElement.children) if (sib !== n && sib.tagName !== 'SCRIPT') sib.style.display = 'none';
  }
}
