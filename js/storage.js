window.DacPadUtils = (function () {
  'use strict';

  const storage = {
    get(key, fallback) {
      try {
        const val = localStorage.getItem(key);
        return val !== null ? JSON.parse(val) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch (e) {}
    }
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  async function readClipboard() {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        return await navigator.clipboard.readText();
      }
    } catch (e) {}
    showToast('Clipboard access blocked — paste manually with Ctrl+V');
    return '';
  }

  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => showToast('Copied!')).catch(() => fallbackCopy(txt));
    } else {
      fallbackCopy(txt);
    }
  }

  function fallbackCopy(txt) {
    const ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('Copied!'); } catch (e) { showToast('Copy failed'); }
    document.body.removeChild(ta);
  }

  function initCustomSelects() {
    document.querySelectorAll('select[data-custom-select]').forEach(select => {
      if (select.dataset.enhanced) return;
      select.dataset.enhanced = 'true';
      select.classList.add('native-select-hidden');

      const wrapper = document.createElement('div');
      wrapper.className = 'custom-select';
      if (select.disabled) wrapper.classList.add('disabled');

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'custom-select-trigger';

      const labelSpan = document.createElement('span');
      const arrowPill = document.createElement('span');
      arrowPill.className = 'select-arrow-pill';
      arrowPill.textContent = '▾';
      trigger.appendChild(labelSpan);
      trigger.appendChild(arrowPill);

      const menu = document.createElement('div');
      menu.className = 'custom-select-menu';

      function syncUI() {
        const selectedOpt = select.options[select.selectedIndex];
        labelSpan.textContent = selectedOpt ? selectedOpt.textContent : '';
        wrapper.classList.toggle('disabled', select.disabled);
        menu.querySelectorAll('.custom-select-option').forEach((optBtn, i) => {
          optBtn.classList.toggle('selected', i === select.selectedIndex);
        });
      }

      Array.from(select.options).forEach((opt, idx) => {
        const optBtn = document.createElement('button');
        optBtn.type = 'button';
        optBtn.className = 'custom-select-option';
        optBtn.textContent = opt.textContent;
        optBtn.addEventListener('click', () => {
          select.selectedIndex = idx;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          syncUI();
          wrapper.classList.remove('open');
        });
        menu.appendChild(optBtn);
      });

      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.custom-select.open').forEach(other => {
          if (other !== wrapper) other.classList.remove('open');
        });
        wrapper.classList.toggle('open');
      });

      select._syncCustomSelect = syncUI;
      syncUI();
      select.parentNode.insertBefore(wrapper, select.nextSibling);
      wrapper.appendChild(trigger);
      wrapper.appendChild(menu);
    });

    document.addEventListener('click', () => {
      document.querySelectorAll('.custom-select.open').forEach(el => el.classList.remove('open'));
    });
  }

  function initAccordions() {
    document.querySelectorAll('.adv-panel').forEach(panel => {
      if (panel.tagName === 'DETAILS') return;
      const btn = panel.querySelector('.adv-toggle-btn');
      const pill = panel.querySelector('.adv-toggle-pill');
      if (!btn) return;
      btn.addEventListener('click', () => {
        const isOpen = panel.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
        if (pill) pill.textContent = isOpen ? 'Hide ▴' : 'Open ▾';
      });
    });
  }

  function confirmDialog(title, message, okLabel = 'Yes, Clear') {
    return new Promise(resolve => {
      const modal = document.getElementById('confirmModal');
      if (!modal) { resolve(window.confirm(message)); return; }
      const titleEl = document.getElementById('confirmModalTitle');
      const msgEl = document.getElementById('confirmModalMsg');
      const okBtn = document.getElementById('confirmOkBtn');
      const cancelBtn = document.getElementById('confirmCancelBtn');

      titleEl.textContent = title;
      msgEl.textContent = message;
      okBtn.textContent = okLabel;
      modal.hidden = false;

      function close(result) {
        modal.hidden = true;
        okBtn.removeEventListener('click', onOk);
        cancelBtn.removeEventListener('click', onCancel);
        modal.removeEventListener('click', onBackdrop);
        resolve(result);
      }
      function onOk() { close(true); }
      function onCancel() { close(false); }
      function onBackdrop(e) { if (e.target === modal) close(false); }

      okBtn.addEventListener('click', onOk);
      cancelBtn.addEventListener('click', onCancel);
      modal.addEventListener('click', onBackdrop);
    });
  }

  return { storage, showToast, readClipboard, copyText, initCustomSelects, initAccordions, confirmDialog };
})();
