(function () {
  'use strict';

  const navPills = document.querySelectorAll('.nav-pill');
  const views = document.querySelectorAll('.view-section');

  navPills.forEach(btn => {
    btn.addEventListener('click', () => {
      navPills.forEach(b => b.classList.remove('active'));
      views.forEach(v => v.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById(btn.dataset.target);
      if (target) target.classList.add('active');
      if (btn.dataset.target !== 'view-scanner' && window.DacPadScanner) {
        window.DacPadScanner.stopCamera();
      }
    });
  });

  window.DacPadUtils.initCustomSelects();
  window.DacPadUtils.initAccordions();
  window.DacPadQR.init();
  window.DacPadBarcode.init();
  window.DacPadBulk.init();
  window.DacPadScanner.init();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  document.querySelectorAll('.brand-title, .card-title, .print-header strong').forEach(el => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue.includes('Q')) nodes.push(n);
    }
    nodes.forEach(textNode => {
      const frag = document.createDocumentFragment();
      textNode.nodeValue.split(/(Q)/g).forEach(part => {
        if (part === 'Q') {
          const span = document.createElement('span');
          span.className = 'q-fix';
          span.textContent = 'Q';
          frag.appendChild(span);
        } else if (part) {
          frag.appendChild(document.createTextNode(part));
        }
      });
      textNode.parentNode.replaceChild(frag, textNode);
    });
  });
})();
