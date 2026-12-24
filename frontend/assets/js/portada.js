(() => {
  const $ = (selector) => document.querySelector(selector);
  const form = $('#portada-form');
  const status = $('#portada-status');
  const workspace = $('#workspace');
  const reference = $('#portada-reference');
  const fileInput = $('#portada-file');
  const typeSelect = $('#portada-tipo');
  const batchPanel = $('#portada-batch-panel');
  const batchResults = $('#portada-batch-results');
  const batchSummary = $('#portada-batch-summary');
  const batchTitle = $('#portada-batch-title');
  const modeLabel = $('#workspace-mode-label');

  const number = (value) => value == null ? '—' : new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 }).format(Number(value));
  const esc = (value) => String(value ?? '—').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  const selectedMode = () => document.querySelector('input[name="modo"]:checked')?.value || 'individual';
  const setStatus = (message, isError = false) => {
    status.textContent = message;
    status.className = isError ? 'portada-status error' : 'portada-status';
  };

  const parseReferences = (text) => String(text || '')
    .split(/[\s,;]+/)
    .map((value) => value.trim().toUpperCase())
    .filter(Boolean);

  function showWorkspace() {
    workspace.hidden = false;
    window.scrollTo({ top: workspace.offsetTop - 24, behavior: 'smooth' });
  }

  async function runBatch(text, tipo, modo, fileName) {
    const references = parseReferences(text);
    if (!references.length) {
      setStatus('El archivo no contiene referencias catastrales.', true);
      return;
    }
    if (references.length > 20) {
      setStatus(`Has introducido ${references.length} entradas. El máximo es 20 por lote.`, true);
      return;
    }

    setStatus(`Procesando ${references.length} referencias (máximo 2 consultas simultáneas)…`);
    try {
      const response = await fetch('/api/cadastre/batch', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ references, tipo_tasacion: tipo }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || 'No se pudo procesar el lote.');

      const results = Array.isArray(data.results) ? data.results : [];
      const created = results.filter((item) => item.status === 'created');
      window.__portadaBatch = { results, modo, tipo, fileName, lot: null };

      batchPanel.hidden = false;
      batchTitle.textContent = modo === 'lote' ? 'Lote procesado' : 'Referencias procesadas';
      batchSummary.textContent = `${data.created || 0} análisis guardados · ${data.errors || 0} errores · ${data.total || references.length} entradas`
        + (modo === 'lote' ? ' · modo todas juntas.' : ' · modo individual.');
      batchResults.innerHTML = `<table class="data-table">
        <thead><tr><th>Referencia</th><th>Resultado</th><th>Municipio / detalle</th><th></th></tr></thead>
        <tbody>${results.map((item) => `<tr>
          <td><strong>${esc(item.reference)}</strong></td>
          <td>${item.status === 'created' ? 'Creado' : 'Error'}</td>
          <td>${esc(item.municipality || item.detail || '—')}</td>
          <td>${item.analysisId ? `<button class="button small-button" type="button" data-open-analysis="${esc(item.analysisId)}">Abrir</button>` : '—'}</td>
        </tr>`).join('')}</tbody>
      </table>`;

      if (modo === 'lote' && created.length >= 2) {
        setStatus('Uniendo geometrías para crear el lote…');
        try {
          const lotResponse = await fetch('/api/cadastre/lots', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'cadastral',
              name: `Lote ${new Date().toISOString().slice(0, 10)}`,
              analysisIds: created.map((item) => item.analysisId),
            }),
          });
          const lot = await lotResponse.json().catch(() => ({}));
          if (!lotResponse.ok) throw new Error(lot.detail || 'No se pudo crear el lote.');
          window.renderLotResult(lot);
          window.__portadaBatch.lot = lot;
          setStatus(`Lote creado: ${lot.name} · ${lot.memberCount || 0} análisis · ${number(lot.areaM2)} m².`);
        } catch (error) {
          setStatus(`Lote no creado: ${error.message}`, true);
        }
      } else if (modo === 'lote') {
        setStatus('Con una sola referencia no se crea lote; se analiza de forma individual.', true);
      }
    } catch (error) {
      setStatus(error.message, true);
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const file = fileInput.files?.[0];
    const text = file ? await file.text() : reference.value;
    const refs = parseReferences(text);
    const tipo = typeSelect.value;
    const modo = selectedMode();

    if (!refs.length) {
      setStatus('Introduce una referencia catastral o carga un archivo con referencias.', true);
      return;
    }

    showWorkspace();
    modeLabel.textContent = modo === 'lote' ? 'Modo todas juntas' : 'Modo individual';

    if (refs.length > 1) {
      await runBatch(text, tipo, modo, file?.name || 'lote');
      return;
    }

    $('#cadastral-reference').value = refs[0];
    $('#tasacion-tipo').value = tipo;
    $('#analysis-result').hidden = true;
    setStatus('Consultando Catastro y cartografía INSPIRE…');
    $('#cadastral-form').requestSubmit();
  });

  $('#portada-new').addEventListener('click', () => {
    workspace.hidden = true;
    batchPanel.hidden = true;
    batchResults.innerHTML = '';
    window.__portadaBatch = null;
    window.__lastAnalysis = null;
    setStatus('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  function appendix() {
    const data = window.__lastAnalysis?.data || {};
    const parts = [];
    const territorial = data.territorial;
    if (territorial) {
      const terrain = territorial.terrain || {};
      const elevations = terrain.elevationM || {};
      const slope = terrain.slopeDegrees || {};
      const intersections = territorial.protectedAreas?.intersections || [];
      parts.push('<h2 class="appendix-title">Anexo · Afecciones y espacios protegidos</h2>');
      parts.push(`<p><strong>Relieve:</strong> ${terrain.status === 'ok' ? `altitud media ${number(elevations.mean)} m (min ${number(elevations.min)} / max ${number(elevations.max)}); pendiente media ${number(slope.mean)}° (máx. ${number(slope.max)}); orientación ${esc(terrain.aspectDirection || '—')}; resolución ${number(terrain.resolutionM)} m.` : 'No disponible.'}</p>`);
      parts.push(`<p><strong>Espacios protegidos:</strong> ${intersections.length ? `Se han detectado ${intersections.length} intersecciones.` : 'No se han detectado intersecciones en las capas consultadas. La consulta puede ser parcial; revisa fuentes y advertencias.'}</p>`);
      if (intersections.length) {
              const rows = intersections.map((item) => `<tr><td>${esc(item.category)}</td><td><strong>${esc(item.name || '—')}</strong><br><small>${esc(item.reference || '')}</small></td><td>${esc(item.scope || '—')}</td><td>${item.areaHa == null ? '—' : `${number(item.areaHa)} ha`}</td><td>${esc(item.designationYear || '—')}</td></tr>`).join('');
              parts.push(`<table class="data-table"><thead><tr><th>Tipo</th><th>Elemento / espacio</th><th>Ámbito</th><th>Superficie oficial</th><th>Año</th></tr></thead><tbody>${rows}</tbody></table>`);
            }
      const warnings = [...(territorial.protectedAreas?.warnings || []), ...(territorial.terrain?.warning ? [territorial.terrain.warning] : [])];
      if (warnings.length) parts.push(`<div class="notice">${warnings.map(esc).join('<br>')}</div>`);
      const sources = [...(territorial.protectedAreas?.layers || []), ...(terrain.source ? [terrain.source] : [])];
      if (sources.length) parts.push('<p class="muted"><strong>Fuentes:</strong> ' + sources.map((source) => esc(source.name || source.service || 'Fuente')).join(' · ') + '</p>');
    }

    const sigpac = data.sigpac;
    if (sigpac) {
      const recintos = Array.isArray(sigpac.recintos) ? sigpac.recintos : [];
      const crops = recintos.flatMap((recinto) => (recinto.cropDeclarations || []).map((crop) => ({ recinto: recinto.sigpacReference || recinto.id || '—', ...crop })));
      parts.push('<h2 class="appendix-title">Anexo · Fichas SIGPAC</h2>');
      parts.push(`<p><strong>Estado:</strong> ${esc(sigpac.status || '—')} · <strong>Recintos:</strong> ${number(sigpac.recintosCount ?? recintos.length)} · <strong>Declaraciones de cultivo:</strong> ${number(sigpac.cropDeclarationsCount ?? crops.length)} · <strong>Campaña:</strong> ${esc(sigpac.campaign || '—')}</p>`);
      if (recintos.length) {
              const rows = recintos.map((recinto) => {
                  const cropText = (recinto.cropDeclarations || []).map((crop) => [
                    crop.productCode ? `Producto ${crop.productCode}` : null,
                    crop.secondaryProductCode ? `Secundario ${crop.secondaryProductCode}` : null,
                    crop.exploitationSystem === 'R' ? 'Regadío' : crop.exploitationSystem === 'S' ? 'Secano' : null,
                    crop.declaredAreaM2 == null ? null : `${number(crop.declaredAreaM2)} m²`,
                  ].filter(Boolean).join(' · ')).join('<br>');
                  return `<tr><td><strong>${esc(recinto.sigpacReference || recinto.id || '—')}</strong></td><td>${esc(recinto.useCode || '—')}</td><td>${recinto.areaM2 == null ? '—' : `${number(recinto.areaM2)} m²`}</td><td>${recinto.slopePermille == null ? '—' : `${number(recinto.slopePermille)} ‰`}</td><td>${recinto.altitudeM == null ? '—' : `${number(recinto.altitudeM)} m`}</td><td>${cropText || 'Sin declaración recuperada'}</td></tr>`;
                }).join('');
              parts.push(`<table class="data-table"><thead><tr><th>Referencia SIGPAC</th><th>Uso</th><th>Superficie oficial</th><th>Pendiente</th><th>Altitud</th><th>Cultivo declarado</th></tr></thead><tbody>${rows}</tbody></table>`);
            }
      if (crops.length) {
              const rows = crops.map((crop) => `<tr><td>${esc(crop.recinto)}</td><td>${esc(crop.productCode || '—')}</td><td>${esc(crop.secondaryProductCode || '—')}</td><td>${esc(crop.exploitationSystem || '—')}</td><td>${crop.declaredAreaM2 == null ? '—' : `${number(crop.declaredAreaM2)} m²`}</td></tr>`).join('');
              parts.push(`<table class="data-table"><thead><tr><th>Recinto</th><th>Producto</th><th>Producto secundario</th><th>Sistema</th><th>Superficie declarada</th></tr></thead><tbody>${rows}</tbody></table>`);
            }
      const warnings = (sigpac.warnings || []).map(esc);
      if (warnings.length) parts.push(`<div class="notice">${warnings.join('<br>')}</div>`);
      const sources = (sigpac.sources || []).map((source) => esc(source.name || source.service || 'FEGA / SIGPAC'));
      if (sources.length) parts.push(`<p class="muted"><strong>Fuentes:</strong> ${sources.join(' · ')}</p>`);
      if (sigpac.limits) parts.push(`<p class="muted"><strong>Limitaciones:</strong> ${esc(typeof sigpac.limits === 'string' ? sigpac.limits : JSON.stringify(sigpac.limits))}</p>`);
    }

    return parts.length ? `<div class="appendix">${parts.join('')}</div>` : '';
  }

  function reportContent() {
    const parts = [];
    const analysis = document.querySelector('#analysis-result');
    if (analysis && !analysis.hidden) {
      const clone = analysis.cloneNode(true);
      const map = clone.querySelector('#map-panel');
      if (map) {
        map.outerHTML = '<p class="report-map-note">Mapa interactivo: usa el panel de trabajo o descarga KML/GeoJSON para conservar la geometría.</p>';
      }
      parts.push(clone.outerHTML);
    }
    if (window.__portadaBatch) {
      const batch = document.querySelector('#portada-batch-panel');
      if (batch && !batch.hidden) parts.push(batch.cloneNode(true).outerHTML);
      const lot = document.querySelector('#lot-result');
      if (lot && !lot.hidden) parts.push(lot.outerHTML);
    }
    if (!parts.length) {
      parts.push('<p class="muted">No hay ningún análisis cargado. Introduce una referencia o un lote para generar el informe.</p>');
    }
    return parts.join('');
  }

  $('#portada-pdf').addEventListener('click', () => {
    const analysis = window.__lastAnalysis;
    const batch = window.__portadaBatch;
    const references = analysis?.referenceCatastral
      ? [analysis.referenceCatastral]
      : (batch?.results || []).map((item) => item.reference);
    const mode = analysis ? 'Análisis individual' : (batch?.modo === 'lote' ? 'Lote / todas juntas' : 'Lote / individual');
    const generated = new Date().toLocaleString('es-ES');
    const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<title>Informe de análisis · ${esc(references.join(' · ') || 'lote')}</title>
<link rel="stylesheet" href="/assets/css/main.css?v=unified-2027">
<style>
  body { background: #fff !important; color: #111 !important; }
  .panel, .stat, .territorial-stats article, .territorial-protection, .territorial-sources,
  .data-table, .notice, .source-list, .result-heading, .list-heading {
    background: #fff !important; color: #111 !important; border: 1px solid #999 !important;
    box-shadow: none !important;
  }
  .panel h2, .panel h3, .stat strong, .result-heading h2, .list-heading h2 { color: #111 !important; }
  .stat span, .stat small, .muted, .territorial-sources small, .source-warning { color: #333 !important; }
  .data-table th { background: #eee !important; color: #111 !important; }
  .data-table th, .data-table td { border: 1px solid #999 !important; }
  .report-head { padding: 22px 0 14px; border-bottom: 3px solid #111; margin-bottom: 18px; }
  .report-head h1 { font-size: 28px; margin: 8px 0 6px; }
  .report-head p { margin: 2px 0; color: #333; }
  .report-map-note { padding: 14px; border: 1px dashed #666; color: #333; }
  .appendix { margin-top: 24px; }
  .appendix-title { font-size: 20px; margin: 24px 0 10px; padding-bottom: 6px; border-bottom: 2px solid #111; }
</style>
</head><body>
  <div class="report-head">
    <p class="eyebrow">Informe de análisis catastral</p>
    <h1>${esc(mode)}</h1>
    <p><strong>Referencia${references.length === 1 ? '' : 's'}:</strong> ${esc(references.join(' · '))}</p>
    <p><strong>Tipo:</strong> ${esc(batch?.tipo === 'urbano' ? 'Urbana' : batch?.tipo === 'rural' ? 'Rústica' : 'No indicado')} · <strong>Fecha:</strong> ${esc(generated)}</p>
    <p>Documento de apoyo. No sustituye una tasación homologada ni un informe administrativo.</p>
  </div>
  ${reportContent()}${appendix()}
</body></html>`;

    let modal = document.querySelector('#report-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'report-modal';
      modal.className = 'report-modal';
      modal.innerHTML = `<div class="report-shell">
        <div class="report-toolbar"><span>Informe de análisis</span><div>
          <button class="button" type="button" id="report-print">Imprimir / Guardar como PDF</button>
          <button class="button" type="button" id="report-close">Cerrar</button>
        </div></div>
        <iframe id="report-frame" title="Informe de análisis"></iframe>
      </div>`;
      modal.querySelector('#report-close').addEventListener('click', () => modal.remove());
      modal.querySelector('#report-print').addEventListener('click', () => {
        const frame = modal.querySelector('#report-frame');
        frame.contentWindow?.print();
      });
      document.body.appendChild(modal);
    }
    modal.querySelector('#report-frame').srcdoc = html;
    modal.classList.add('active');
  });
})();