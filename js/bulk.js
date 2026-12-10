window.DacPadBulk = (function () {
  'use strict';

  function init() {
    const { storage, showToast, readClipboard } = window.DacPadUtils;
    const { buildQrCanvas } = window.DacPadQR;

    function setBulkButtonsEnabled(enabled) {
      ['downloadBulkZipBtn', 'printBulkBtn'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.disabled = !enabled;
      });
    }

    function syncBulkInputButtons() {
      const hasInput = document.getElementById('bulkTextInput').value.trim().length > 0;
      ['generateBulkBtn', 'clearBulkBtn'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.disabled = !hasInput;
      });
    }

    function generateBulk() {
      setBulkButtonsEnabled(false);
      syncBulkInputButtons();
      const raw = document.getElementById('bulkTextInput').value;
      const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const grid = document.getElementById('bulkOutputGrid');
      grid.innerHTML = '';
      if (lines.length === 0) return;

      storage.set('dacpad_bulk_text_v2', raw);
      const fmt = document.getElementById('bulkFormatSelect').value;

      lines.slice(0, 200).forEach((line, idx) => {
        const card = document.createElement('div');
        card.className = 'code-item';
        const badge = document.createElement('span');
        badge.className = 'code-num';
        badge.textContent = `#${idx + 1}`;
        card.appendChild(badge);

        if (fmt === 'QR') {
          try {
            const { canvas } = buildQrCanvas(line, 256, '#17171C', '#FFFFFF', 'M', null);
            canvas.style.width = '140px';
            canvas.style.height = '140px';
            card.appendChild(canvas);
          } catch (e) {
            const err = document.createElement('div');
            err.textContent = 'Too long for QR';
            card.appendChild(err);
          }
        } else {
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          card.appendChild(svg);
          try {
            JsBarcode(svg, line, { format: fmt, width: 1.6, height: 58, displayValue: true, margin: 6 });
          } catch (e) {
            svg.remove();
            const err = document.createElement('div');
            err.style.color = 'var(--danger)';
            err.style.fontSize = '12px';
            err.textContent = `Invalid ${fmt}: ${line}`;
            card.appendChild(err);
          }
        }

        const cap = document.createElement('div');
        cap.className = 'code-caption';
        cap.textContent = line;
        card.appendChild(cap);
        grid.appendChild(card);
      });
      setBulkButtonsEnabled(grid.querySelectorAll('.code-item canvas, .code-item svg').length > 0);
    }

    document.getElementById('bulkFormatSelect').addEventListener('change', () => {
      if (document.getElementById('bulkTextInput').value.trim()) {
        generateBulk();
      }
    });

    document.getElementById('bulkCsvInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      document.getElementById('bulkCsvFileName').textContent = file.name;
      const reader = new FileReader();
      reader.onload = ev => {
        const lines = ev.target.result.split(/\r?\n/).map(l => l.split(',')[0].trim()).filter(Boolean);
        document.getElementById('bulkTextInput').value = lines.join('\n');
        generateBulk();
        showToast(`Loaded ${lines.length} rows`);
      };
      reader.readAsText(file);
    });

    document.getElementById('fillSerialBtn').addEventListener('click', () => {
      const prefix = document.getElementById('serPrefix').value;
      const start = parseInt(document.getElementById('serStart').value, 10) || 1;
      const end = parseInt(document.getElementById('serEnd').value, 10) || 10;
      const count = Math.min(Math.max(end - start + 1, 1), 200);
      const padLen = String(start + count - 1).length;
      const items = [];
      for (let i = 0; i < count; i++) {
        items.push(`${prefix}${String(start + i).padStart(Math.max(3, padLen), '0')}`);
      }
      document.getElementById('bulkTextInput').value = items.join('\n');
      generateBulk();
      showToast(`Filled ${items.length} serials`);
    });

    document.getElementById('bulkTextInput').addEventListener('input', syncBulkInputButtons);

    document.getElementById('pasteBulkBtn').addEventListener('click', async () => {
      const txt = await readClipboard();
      if (txt) {
        const ta = document.getElementById('bulkTextInput');
        ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + txt.trim();
        syncBulkInputButtons();
      }
    });

    document.getElementById('clearBulkBtn').addEventListener('click', async () => {
      const ok = await window.DacPadUtils.confirmDialog(
        'Clear Bulk List?',
        'This will clear all entered items and the generated preview.'
      );
      if (!ok) return;
      document.getElementById('bulkTextInput').value = '';
      document.getElementById('bulkOutputGrid').innerHTML = '';
      storage.remove('dacpad_bulk_text_v2');
      setBulkButtonsEnabled(false);
      syncBulkInputButtons();
    });

    document.getElementById('generateBulkBtn').addEventListener('click', () => {
      generateBulk();
      showToast('Bulk codes generated');
    });

    document.getElementById('printBulkBtn').addEventListener('click', () => window.print());

    document.getElementById('downloadBulkZipBtn').addEventListener('click', async () => {
      const items = document.querySelectorAll('#bulkOutputGrid .code-item');
      if (items.length === 0) { showToast('Generate bulk codes first'); return; }
      const zip = new JSZip();

      const tasks = Array.from(items).map((card, idx) => new Promise(resolve => {
        const canvas = card.querySelector('canvas');
        const svg = card.querySelector('svg');
        if (canvas) {
          canvas.toBlob(blob => {
            zip.file(`code-${idx + 1}.png`, blob);
            resolve();
          });
        } else if (svg) {
          const svgStr = new XMLSerializer().serializeToString(svg);
          zip.file(`barcode-${idx + 1}.svg`, svgStr);
          resolve();
        } else {
          resolve();
        }
      }));

      await Promise.all(tasks);
      const content = await zip.generateAsync({ type: 'blob' });
      const a = document.createElement('a');
      const fmtName = document.getElementById('bulkFormatSelect').value.toLowerCase();
      a.download = `dacpad-bulk-${fmtName}-${Date.now()}.zip`;
      a.href = URL.createObjectURL(content);
      a.click();
      showToast('ZIP Downloaded');
    });

    const savedBulk = storage.get('dacpad_bulk_text_v2', '');
    document.getElementById('bulkTextInput').value = savedBulk;
    syncBulkInputButtons();
    if (savedBulk.trim()) {
      generateBulk();
    } else {
      setBulkButtonsEnabled(false);
    }
  }

  return { init };
})();
