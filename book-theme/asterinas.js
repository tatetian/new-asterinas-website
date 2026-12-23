// The Asterinas Book theme: adds a link back to the website in the menu bar.
(function () {
  var bar = document.querySelector('.menu-bar .right-buttons');
  if (!bar || bar.querySelector('.aster-home')) return;
  var zh = /^zh/i.test(document.documentElement.lang);
  var a = document.createElement('a');
  a.className = 'aster-home';
  // Served inside a website (asterinas.github.io/book/), the book links to
  // that website, the folder above it; elsewhere (mdbook serve), to the public one.
  var book = new URL(typeof path_to_root === 'string' ? path_to_root : '', document.baseURI);
  var site = /\/book\/$/.test(book.pathname) ? new URL('../', book) : new URL('https://asterinas.github.io/');
  a.href = new URL(zh ? 'zh/' : '', site).href;
  a.title = zh ? '星绽官网' : 'Asterinas website';
  a.setAttribute('aria-label', a.title);
  a.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg><span>' + (zh ? '官网' : 'Website') + '</span>';
  bar.insertBefore(a, bar.firstChild);
})();

// Fills in blank entries in the sidebar's "on this page" list. mdBook wraps
// each heading in a link and copies that link's text to the sidebar. When the
// heading is itself a link ("#### [Part 1](distro/)"), the browser can't nest
// the two and leaves mdBook's one empty, so the entry shows as a blank gap.
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.header-in-summary').forEach(function (a) {
    if (a.textContent.trim()) return;
    var heading = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (heading) a.textContent = heading.textContent.trim();
  });
});

// Redraws the diagrams when the reader switches between a light and a dark
// theme. Mermaid draws them once, in the colors of the theme the page loaded
// with; mdbook-mermaid's own reload looks for theme buttons by the ids they
// had before mdBook 0.5.
(function () {
  var html = document.documentElement;
  var isDark = function () { return /\b(navy|coal|ayu)\b/.test(html.className); };
  var drawn = isDark();
  new MutationObserver(function () {
    if (isDark() !== drawn && document.querySelector('.mermaid')) location.reload();
  }).observe(html, { attributes: true, attributeFilter: ['class'] });
})();
