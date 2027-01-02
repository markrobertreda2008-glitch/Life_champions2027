/* LIFE CHAMPIONSHIP 2027 — Dynamic UI Motion / Beta */
(() => {
  'use strict';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  const revealSelector = '.hero,.stat,.panel,.report,.month-card,.reading-card,.report-stat,.check-group,.check-item,.task-row,.onboard,.welcome-letter,.auth-card,.season';
  let observer = null;
  const seen = new WeakSet();
  function reveal(root) {
    if (!root || !root.querySelectorAll) return;
    const items = [];
    if (root.matches && root.matches(revealSelector)) items.push(root);
    items.push(...root.querySelectorAll(revealSelector));
    items.forEach((el, index) => {
      if (seen.has(el)) return;
      seen.add(el);
      el.classList.add('lc-motion-item');
      el.style.setProperty('--lc-motion-delay', Math.min(index % 8, 7) * 42 + 'ms');
      if (observer) observer.observe(el);
      else el.classList.add('lc-motion-in');
    });
  }
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('lc-motion-in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
  }
  function scan() {
    const content = document.getElementById('viewContent');
    if (content) {
      content.classList.remove('lc-view-enter');
      void content.offsetWidth;
      content.classList.add('lc-view-enter');
      reveal(content);
    }
    reveal(document.getElementById('root'));
    reveal(document.getElementById('firebaseGate'));
  }
  function start() {
    scan();
    const root = document.getElementById('root');
    if (root && 'MutationObserver' in window) {
      new MutationObserver(() => requestAnimationFrame(scan))
        .observe(root, { childList: true, subtree: true });
    }
  }
  document.addEventListener('pointerdown', event => {
    const target = event.target.closest('button,.btn,[role="button"],.nav button');
    if (!target || target.disabled) return;
    target.classList.remove('lc-pressed');
    void target.offsetWidth;
    target.classList.add('lc-pressed');
  }, { passive: true });
  ['pointerup','pointercancel','pointerleave'].forEach(type => {
    document.addEventListener(type, event => {
      const target = event.target.closest && event.target.closest('.lc-pressed');
      if (target) target.classList.remove('lc-pressed');
    }, { passive: true });
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
