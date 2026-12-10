window.DacPadBarcode = (function () {
  'use strict';

  function setBarButtonsEnabled(enabled) {
    ['downloadSingleBarPng', 'downloadSingleBarSvg', 'saveSingleBarBtn'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.disabled = !enabled;
    });
  }

  function renderSingleBarPreview() {
    setBarButtonsEnabled(false);
    const val = document.getElementById('singleBarInput').value.trim();
    const fmt = document.getElementById('singleBarFormat').value;
    const errBox = document.getElementById('singleBarError');
    const svgEl = document.getElementById('singleBarLiveSvg');
    const wrap = svgEl.parentElement;

    let emptyMsg = document.getElementById('singleBarEmptyMsg');
    if (!emptyMsg) {
      emptyMsg = document.createElement('div');
      emptyMsg.id = 'singleBarEmptyMsg';
      emptyMsg.style.cssText = 'padding:28px 18px;color:var(--muted);font-weight:700;font-size:13.5px;';
      emptyMsg.textContent = 'Enter a tracking ID to preview barcode';
      wrap.appendChild(emptyMsg);
    }

    if (!val) {
      svgEl.innerHTML = '';
      svgEl.style.display = 'none';
      emptyMsg.style.display = 'block';
      errBox.style.display = 'none';
      return false;
    }

    svgEl.style.display = 'block';
    emptyMsg.style.display = 'none';

    try {
      JsBarcode('#singleBarLiveSvg', val, {
        format: fmt,
        width: 2.2,
        height: 84,
        displayValue: true,
        margin: 10,
        lineColor: '#17171C',
        background: '#FFFFFF'
      });
      errBox.style.display = 'none';
      setBarButtonsEnabled(true);
      return true;
    } catch (e) {
      errBox.textContent = `Invalid input for ${fmt}. Check character rules or length.`;
      errBox.style.display = 'block';
      return false;
    }
  }

  function svgToPngDownload(svgEl, filename) {
    const svgStr = new XMLSerializer().serializeToString(svgEl);
    const img = new Image();
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = (img.width || 400) * 2;
      canvas.height = (img.height || 180) * 2;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const a = document.createElement('a');
      a.download = filename;
      a.href = canvas.toDataURL('image/png');
      a.click();
      URL.revokeObjectURL(url);
      window.DacPadUtils.showToast('PNG Downloaded');
    };
    img.src = url;
  }

  function init() {
    const { storage, showToast, readClipboard } = window.DacPadUtils;
    let savedBarcodes = storage.get('dacpad_saved_barcodes_v2', []);

    function renderSavedBarcodes() {
      const list = document.getElementById('savedBarList');
      document.getElementById('savedBarCount').textContent = savedBarcodes.length;
      const isEmpty = savedBarcodes.length === 0;
      const printSavedBtn = document.getElementById('printSavedBarBtn');
      const clearSavedBtn = document.getElementById('clearSingleBarBtn');
      if (printSavedBtn) printSavedBtn.disabled = isEmpty;
      if (clearSavedBtn) clearSavedBtn.disabled = isEmpty;
      list.innerHTML = '';

      if (savedBarcodes.length === 0) {
        list.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:24px;color:var(--body);">No saved barcodes yet. Enter an ID above and click Save.</div>';
        return;
      }

      savedBarcodes.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = 'code-item';
        const head = document.createElement('div');
        head.className = 'code-item-head hide-on-print';
        const num = document.createElement('span');
        num.className = 'code-num';
        num.textContent = `#${idx + 1} • ${item.format}`;
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-danger btn-sm';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => {
          savedBarcodes.splice(idx, 1);
          storage.set('dacpad_saved_barcodes_v2', savedBarcodes);
          renderSavedBarcodes();
        });
        head.appendChild(num);
        head.appendChild(delBtn);

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.id = `saved-bar-${idx}`;
        card.appendChild(head);
        card.appendChild(svg);
        list.appendChild(card);

        try {
          JsBarcode(svg, item.code, {
            format: item.format,
            width: 1.8,
            height: 64,
            displayValue: true,
            margin: 6
          });
        } catch (e) {}
      });
    }

    document.getElementById('singleBarInput').addEventListener('input', renderSingleBarPreview);
    document.getElementById('singleBarFormat').addEventListener('change', renderSingleBarPreview);
    document.getElementById('singleBarInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') document.getElementById('saveSingleBarBtn').click();
    });

    document.getElementById('saveSingleBarBtn').addEventListener('click', () => {
      const val = document.getElementById('singleBarInput').value.trim();
      const fmt = document.getElementById('singleBarFormat').value;
      if (!val) { showToast('Enter a code first'); return; }
      if (!renderSingleBarPreview()) return;
      if (savedBarcodes.some(x => x.code === val && x.format === fmt)) {
        showToast('Already saved');
        return;
      }
      savedBarcodes.unshift({ code: val, format: fmt });
      storage.set('dacpad_saved_barcodes_v2', savedBarcodes);
      document.getElementById('singleBarInput').value = '';
      renderSavedBarcodes();
      showToast('Saved to sheet');
    });

    document.getElementById('pasteSingleBarBtn').addEventListener('click', async () => {
      const txt = await readClipboard();
      if (txt) {
        document.getElementById('singleBarInput').value = txt.trim();
        renderSingleBarPreview();
      }
    });

    document.getElementById('clearSingleBarBtn').addEventListener('click', async () => {
      if (savedBarcodes.length === 0) return;
      const ok = await window.DacPadUtils.confirmDialog(
        'Clear All Saved Barcodes?',
        'This will remove all saved barcodes from your sheet.'
      );
      if (!ok) return;
      savedBarcodes = [];
      storage.remove('dacpad_saved_barcodes_v2');
      renderSavedBarcodes();
      showToast('Cleared all barcodes');
    });

    document.getElementById('printSavedBarBtn').addEventListener('click', () => window.print());

    document.getElementById('downloadSingleBarSvg').addEventListener('click', () => {
      const svg = document.getElementById('singleBarLiveSvg');
      const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
      const a = document.createElement('a');
      a.download = `dacpad-barcode-${Date.now()}.svg`;
      a.href = URL.createObjectURL(blob);
      a.click();
      showToast('SVG Downloaded');
    });

    document.getElementById('downloadSingleBarPng').addEventListener('click', () => {
      svgToPngDownload(document.getElementById('singleBarLiveSvg'), `dacpad-barcode-${Date.now()}.png`);
    });

    renderSingleBarPreview();
    renderSavedBarcodes();
  }

  return { init };
})();
