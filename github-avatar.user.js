// ==UserScript==
// @name         GitHub Show Avatars
// @version      1.0
// @author       Khoa Pham
// @description  Inject on GitHub Enterprise; load avatars from BASE_ORIGIN first then fallback to github.com if missing
// @match        https://mycompany.ghe.com/*
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // Injects only on mycompany.ghe.com due to @match above
  const BASE_ORIGIN = window.location.origin;   // change to your GHE domain if needed, e.g. 'https://mycompany.ghe.com'
  const FALLBACK_ORIGIN = 'https://github.com'; // fallback for users that don't exist on GHE (e.g. dependabot)

  const FLAG = 'tmAvatarInjected';
  const SIZE = 36;

  function isListPage() {
    const p = location.pathname;
    return p.includes('/pulls') || p.includes('/issues');
  }

  function getRows() {
    return Array.from(document.querySelectorAll([
      '.js-issue-row',
      '[data-testid="issue-row"]',
      'div[role="row"]',
    ].join(',')));
  }

  function getAuthorFromRow(row) {
    const a =
      row.querySelector('.opened-by a[data-hovercard-type="user"]') ||
      row.querySelector('.opened-by a') ||
      row.querySelector('a[data-hovercard-type="user"]');

    if (!a) return null;

    const text = (a.textContent || '').trim();
    if (text && /^[A-Za-z0-9-]+$/.test(text)) return text;

    const href = a.getAttribute('href') || '';
    const m = href.match(/^\/([A-Za-z0-9-]+)$/);
    return m ? m[1] : null;
  }

  function avatarUrl(origin, username) {
    return `${origin}/${encodeURIComponent(username)}.png?size=${SIZE * 2}`;
  }

  function createAvatarImg(username) {
    const img = document.createElement('img');
    img.className = 'tm-author-avatar';
    img.alt = `@${username}`;
    img.title = `@${username}`;
    img.width = SIZE;
    img.height = SIZE;

    img.style.borderRadius = '50%';
    img.style.marginRight = '10px';
    img.style.verticalAlign = 'middle';
    img.style.flex = '0 0 auto';

    // 1) Try BASE_ORIGIN first
    img.src = avatarUrl(BASE_ORIGIN, username);

    // 2) If it fails, fall back to github.com (only once)
    img.addEventListener('error', () => {
      if (img.dataset.fellBack === '1') return;
      img.dataset.fellBack = '1';
      img.src = avatarUrl(FALLBACK_ORIGIN, username);
    });

    return img;
  }

  function insertAvatar(row, username) {
    const titleLink =
      row.querySelector('a[data-hovercard-type="pull_request"]') ||
      row.querySelector('a[data-hovercard-type="issue"]') ||
      row.querySelector('a.Link--primary') ||
      row.querySelector('.h4 a');

    if (!titleLink || !titleLink.parentElement) return;

    const img = createAvatarImg(username);
    titleLink.parentElement.insertBefore(img, titleLink);
  }

  function run() {
    if (!isListPage()) return;

    for (const row of getRows()) {
      if (row.dataset[FLAG]) continue;

      const username = getAuthorFromRow(row);
      if (!username) continue;

      insertAvatar(row, username);
      row.dataset[FLAG] = '1';
    }
  }

  run();
  document.addEventListener('pjax:end', run);
  document.addEventListener('turbo:render', run);

  const obs = new MutationObserver(() => run());
  obs.observe(document.documentElement, { childList: true, subtree: true });
})();
