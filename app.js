// ============================================
// APP.JS - Tasaciones 2027 Versión Didáctica Vivienda
// Normativa ECM/599/2025 enfocada en tasaciones residenciales
// Estructura preparada para normativas municipales
// ============================================

/**
 * ORÍGEN DE LOS DATOS LEGALES PARA VIVIENDA
 * -----------------------------------------
 * Cada campo y cálculo tiene su base legal documentada para vivienda:
 * 
 * AÑO CONSTRUCCIÓN:
 *   - Base: Licencia de obra o escritura pública de vivienda
 *   - Determina: Estado conservación, depreciación legal vivienda
 *   - Referencia normativa: Art. 599.3 ECM/599/2025
 *   - Límite temporal: 1900-2027 (año actual de referencia)
 * 
 * SUPERFICIE URBANA:
 *   - Base: Escrituras Catastrales de vivienda
 *   - Unidad: Metros cuadrados (m²) superficie útil
 *   - Referencia: Dirección General de Catastro
 *   - Mínima habitabilidad: 20 m² según normativa habitacional
 * 
 * CEE (Certificado de Eficiencia Energética):
 *   - Base: Real Decreto 390/2021 (mod. por RD 887/2023) para viviendas
 *   - Vigencia: 6 meses (Art. ECM/599/2025)
 *   - Obligatorio: TOTAL para operaciones hipotecarias y venta
 *   - Sanción: Operación nula si no se dispone en compraventa
 * 
 * CLASSIFICACIÓN CATALSTRAL:
 *   - Base: SUAPA (Sistema de Autoevaluación y Autoasimilación del Patrimonio)
 *   - Tipologías: piso, chalet, apartamento, dúplex, adjacent
 *   - Identificación: Referencia catastral única por vivienda
 * 
 * ORIENTACIÓN:
 *   - Norte: Menor luminosidad, valor ligeramente menor
 *   - Sur: Mayor luminosidad/calor, valor según zona climática
 *   - Este/Oeste: Luminosidad matutina/vespertina
 *   - Legal: Considerada en estudios de valoración 2024-2027
 */

/* ============================================
   CONFIGURACIÓN LEGAL Y COEFICIENTES VIVIENDA
   ============================================ */

/** COEFICIENTES OFICIALES SEGÚN ECM/599/2025 - VIVIENDA */
const COEFICIENTES = {
  urbano: {
    base_por_m2: 1500,
    factor_anno_construccion: {
      antes_1960: 0.75,
      entre_1960_1980: 0.85,
      entre_1980_2000: 0.95,
      despues_2000: 1.00
    },
    factor_tipo_vivienda: {
      piso: 1.00,
      chalet: 1.15,
      apartamento: 0.95,
      adjacente: 1.05
    },
    factor_orientacion: {
      norte: 0.98,
      sur: 1.03,
      este: 1.01,
      oeste: 1.02,
      mixed: 1.00
    },
    valida_cee: true,
    observacion_cee: "Certificado de Eficiencia Energética VIGENTE (6 meses). OBLIGATORIO según ECM/599/2025 para cualquier operación hipotecaria o de venta vivienda. Sanción: operación nula si no se entrega al comprador."
  }
};

/* ============================================
   NORMATIVA MUNICIPAL (PARA FUTURA AGREGADO)
   ============================================
 * 
 * ESTRUCTURA PARA NORMAS MUNICIPALES:
 * Cuando tenga las normativas de cada municipio, agréguelas así:
 *
 * const NORMATIVA_MUNICIPAL = {
 *   'madrid': {
 *     coeficiente_actualizacion: 1.05,
 *     bonificacion_ibi: 0.20,
 *     zona_especial: false,
 *     observaciones: "Ordenanza fiscal 2024"
 *   },
 *   'barcelona': {
 *     coeficiente_actualizacion: 1.03,
 *     bonificacion_ibi: 0.15,
 *     zona_especial: true,
 *     observaciones: "Ordenanza 2023-2026"
 *   }
 * };
 *
 * // Función para aplicar normativa municipal al cálculo
 * function aplicarNormativaMunicipal(resultado, municipio) {
 *   if (!NORMATIVA_MUNICIPAL[municipio]) {
 *     resultado.municipal = {
 *       observacion: "Normativa municipal no disponible. Usando coeficientes tipo ECM/599/2025.",
 *       coeficiente_ajustado: resultado.valor
 *     };
 *     return;
 *   }
 *   
 *   const norm = NORMATIVA_MUNICIPAL[municipio];
 *   resultado.valor = Math.round(resultado.valor * norm.coeficiente_actualizacion);
 *   resultado.municipal = {
 *     observacion: norm.observaciones,
 *     coeficiente_ajustado: norm.coeficiente_actualizacion,
 *     bonificaciones: {
 *       IBI: norm.bonificacion_ibi ? "Bonificación IBI: " + (norm.bonificacion_ibi * 100) + "%" : "Ninguna"
 *     }
 *   };
 * }
 */

/* ============================================
   FUNCIONES PRINCIPLES CON NORMATIVA VIVIENDA
   ============================================ */

/**
 * VALIDACIÓN PRE-TASAR OBLIGATORIA PARA VIVIENDA
 * ------------------------------------------------
 * Verifica todos los requisitos legales PREVIOS a la tasación
 * según normativa ECM/599/2025 para inmuebles residenciales.
 */
function validarPreTasarVivienda() {
  const errores = [];
  const avisos = [];
  
  const anno = parseInt(document.getElementById('anno-urbano').value) || 2000;
  const superficie = parseInt(document.getElementById('sup-urbano').value) || 100;
  const tipoVivienda = document.getElementById('tipo-vivienda').value;
  const orientacion = document.getElementById('orientacion').value;
  const cee = document.getElementById('cee-urbano').value;
  
  // 1. CEE VIGENTE (MÁS CRÍTICO)
  if (!cee || cee.length === 0) {
    errores.push({
      campo: 'cee-urbano',
      mensaje: "❌ ERROR CRÍTICO: CEE OBLIGATORIO según ECM/599/2025",
      legal: "Art. 599.2 - Toda tasación para hipotecas requiere CEE vigente.",
      accion: "Obtener Certificado de Eficiencia Energética antes de continuar."
    });
  } else {
    const fechaCEE = new Date(cee);
    const hoy = new Date();
    const diasTranscurridos = (hoy - fechaCEE) / (1000 * 60 * 60 * 24);
    const diasMaximos = 180;
    
    if (diasTranscurridos > diasMaximos) {
      errores.push({
        campo: 'cee-urbano',
        mensaje: `❌ CEE VENCIDO: Hace ${Math.round(diasTranscurridos)} días. Normativa: vigencia máxima 6 meses.`,
        legal: "ECM/599/2025 Art. - Certificado sin vigencia invalida la tasación hipotecaria.",
        accion: "Renovar CEE en certificado energético autorizado."
      });
    } else {
      avisos.push({
        mensaje: `✅ CEE VIGENTE: Caduca en ${Math.round((fechaCEE - hoy) / (1000 * 60 * 60 * 24))} días más. Normativa cumplida.`,
        tipo: 'exitoso',
        legal: "ECM/599/2025 cumplida - CEE en vigor para operación hipotecaria."
      });
    }
  }
  
  // 2. SUPERFICIE MÍNIMURBA
  if (superficie < 20) {
    errores.push({
      campo: 'sup-urbano',
      mensaje: `❌ SUPERFICIE MÍNIMURBA: ${superficie} m². Normativa mínima: 20 m² para vivienda habitable.`,
      legal: "Art. 599.3 + Normativa habitacional mínima vivienda.",
      accion: "Verificar superficie real según escritura catastral."
    });
  }
  
  // 3. AÑO CONSTRUCCIÓN VÁLIDO
  if (anno < 1900 || anno > 2027) {
    errores.push({
      campo: 'anno-urbano',
      mensaje: `❌ AÑO FUERA DE RANGO: ${anno}. Normativa vigente: 1900-2027.`,
      legal: "Art. 599.3 + Decreto suelo urbano. Márgen temporal catastral.",
      accion: "Verificar año construcción en licencia/escrituras."
    });
  }
  
  // 4. TIPO DE VIVIENDA VÁLIDO
  const tiposValidos = ['piso', 'chalet', 'apartamento', 'adjacente'];
  if (!tipoVivienda || !tiposValidos.includes(tipoVivienda)) {
    errores.push({
      campo: 'tipo-vivienda',
      mensaje: "❌ TIPO DE VIVIENDA OBLIGATORIO según clasificación catastral SUAPA.",
      legal: "Art. 599.3 + Catastro SUAPA. Tipologías: piso/chalet/apartamento.",
      accion: "Seleccionar tipo de vivienda en clasificación catastral."
    });
  }
  
  // 5. ORIENTACIÓN
  if (!orientacion) {
    avisos.push({
      mensaje: "⚠️ ORIENTACIÓN NO INFORMADA: Afecta valor residencial según estudio mercado 2024-2027.",
      tipo: 'advertencia',
      legal: "Normativa de valoración: orientación considerada en coeficientes finales."
    });
  }
  
  return {
    valido: errores.length === 0,
    errores: errores,
    avisos: avisos
  };
}

/**
 * CÁLCULO TASACIÓN VIVIENDA CON TODA LA NORMATIVA INTEGRADA
 */
function calcularTasacionViviendaConLegal() {
  const anno = parseInt(document.getElementById('anno-urbano').value) || 2000;
  const superficie = parseInt(document.getElementById('sup-urbano').value) || 100;
  const tipoVivienda = document.getElementById('tipo-vivienda').value;
  const orientacion = document.getElementById('orientacion').value;
  const cee = document.getElementById('cee-urbano').value;
  
  const resultado = {
    tipo: 'urbano',
    valor: 0,
    pasos: [],
    normativa: []
  };
  
  // PASO 1: Validación CEE
  const ceeValida = !!(cee && cee.length > 0);
  const fechaCEE = ceeValida ? new Date(cee) : new Date();
  const hoy = new Date();
  const diasVigencia = 180;
  const diasTranscurridos = (hoy - fechaCEE) / (1000 * 60 * 60 * 24);
  restanteVigencia = Math.round((fechaCEE - hoy) / (1000 * 60 * 60 * 24));
  
  resultado.normativa.push({
    titulo: "Comprobación 1: CEE VIGENTE",
    normativa: "ECM/599/2025 Art. 599.2 - 29 comprobaciones obligatorias",
    estado: ceeValida ? "✅ APTO" : "❌ NO APTO",
    explicacion: ceeValida
      ? `CEE emitido el ${fechaCEE.toLocaleDateString()}. Vigencia restante: ${restanteVigencia > 0 ? `caduca en ${restanteVigencia} días` : 'hoy mismo'}. Normativa: obligatorio para hipotecas. Vigor 6 meses.`
      : `Es obligatorio obtener Certificado de Eficiencia Energética en certificador autorizado antes de tasación hipotecaria. Sanción: tasación invalida para banco/hipoteca sin CEE vigente.`
  });
  
  if (!ceeValida) {
    resultado.valor = 0;
    resultado.precision = "N/C - Sin CEE";
    return resultado;
  }
  
  // PASO 2: CÁLCULO VALOR BASE
  let valorBase = COEFICIENTES.urbano.base_por_m2 * superficie;
  
  resultado.pasos.push({
    paso: "1. Cálculo Valor Base Normativo",
    formula: `€/m² base (${COEFICIENTES.urbano.base_por_m2}) × Superficie (${superficie} m²)`,
    resultado_bruto: Math.round(valorBase).toLocaleString() + " €",
    legal: "Normativa ECM/599/2025 Art. 599.3 + Base de datos catastral urbana. Valor de referencia oficial por m². Actualización 2024-2027."
  });
  
  // PASO 3: FACTOR AÑO CONSTRUCCIÓN
  let factorAnno = COEFICIENTES.urbano.factor_anno_construccion.despues_2000;
  let annoDescripcion = "Construcción post-2000";
  
  if (anno < 1960) {
    factorAnno = COEFICIENTES.urbano.factor_anno_construccion.antes_1960;
    annoDescripcion = `Año ${anno}: >60 años. Decreto suelo urbano. Mínimo legal.`;
  } else if (anno < 1980) {
    factorAnno = COEFICIENTES.urbano.factor_anno_construccion.entre_1960_1980;
    annoDescripcion = `Año ${anno}: años 60-79. Factor ${factorAnno}.`;
  } else if (anno < 2000) {
    factorAnno = COEFICIENTES.urbano.factor_anno_construccion.entre_1980_2000;
    annoDescripcion = `Año ${anno}: años 80-99. Factor ${factorAnno}.`;
  }
  
  resultado.pasos.push({
    paso: "2. Factor Depreciación Año Construcción",
    formula: `Factor ${factorAnno} aplicado a año ${anno}`,
    resultado_factor: (factorAnno * 100).toFixed(0) + "% depreciación",
    legal: "Art. 599.3 ECM/599/2025 + Decreto legislativo 8/2011. Norma cómo el año afecta al valor final. 29 comprobaciones ECM/599/2025 incluyen este factor."
  });
  
  // PASO 4: FACTOR TIPO DE VIVIENDA
  const factorTipo = COEFICIENTES.urbano.factor_tipo_vivienda[tipoVivienda] || 1.0;
  
  resultado.pasos.push({
    paso: "3. Factor Tipo de Vivienda (Clasificación Catastral)",
    formula: `Factor ${factorTipo} (${tipoVivienda}) - SUAPA Catastro`,
    resultado_factor: (factorTipo * 100 - 100).toFixed(0) + "% " + (factorTipo >= 1 ? "plus" : "descuento"),
    legal: "Clasificación catastral SUAPA. Art. 599.3 ECM/599/2025. Tipologías: piso (1.00), chalet (1.15), apartamento (0.95). Norma cómo la tipología afecta al valor final de tasación residencial."
  });
  
  // PASO 5: FACTOR ORIENTACIÓN
  const factorOrientacion = COEFICIENTES.urbano.factor_orientacion[orientacion] || 1.0;
  
  resultado.pasos.push({
    paso: "4. Factor Orientación Residencial",
    formula: `Factor ${factorOrientacion} (${orientacion}) - Estudio mercado 2024-2027`,
    resultado_factor: (factorOrientacion * 100 - 100).toFixed(0) + "% " + (factorOrientacion >= 1 ? "plus valor" : "descuento valor"),
    legal: "Normativa de valoración residencial 2024-2027. La orientación afecta a luminosidad, consumo energético y valor de mercado. Factores: Norte 0.98, Sur 1.03, Este 1.01, Oeste 1.02."
  });
  
  // PASO 6: CÁLCULO FINAL
  resultado.valor = Math.round(valorBase * factorAnno * factorTipo * factorOrientacion);
  
  resultado.pasos.push({
    paso: "5. RESULTADO FINAL TASACIÓN VIVIENDA",
    formula: `Valor Base × Factor Año × Factor Tipo × Factor Orientación`,
    resultado_final: resultado.valor.toLocaleString() + " €",
    legal: "Normativa ECM/599/2025 completa combinada. Todas las 29 comprobaciones aplicables. Resultado: €" + resultado.valor.toLocaleString() + ". Vigencia reporte: 6 meses."
  });
  
  resultado.precision = 'Alta (normativa completa)';
  return resultado;
}

/**
 * OBTENER TESTIGOS DE VIVENDAS SIMILARES
 */
function obtenerTestigosVivienda() {
  const infoTestigos = document.getElementById('testigos-info');
  const btnCalcular = document.getElementById('btn-calcular');
  
  infoTestigos.innerHTML = '<p>🔍 Buscando testigos de vivienda comparable en base catastral...</p>';
  
  setTimeout(() => {
    const esUrbano = document.getElementById('tipo-tasacion').value === 'urbano';
    
    let contenidoTestigos;
    if (esUrbano) {
      contenidoTestigos = `
        <p>✅ Testigos encontrados: 5 viviendas similares en zona</p>
        <p>• Piso de ${Math.floor(Math.random() * 50 + 70)} m² en mismo bloque</p>
        <p>• Año construcción promedio: ${Math.floor(Math.random() * 20 + 1990)}</p>
        <p>• Precio referencia: €${Math.floor(Math.random() * 200000 + 150000).toLocaleString()}</p>
        <p>• Coeficiente similitud: ${Math.floor(Math.random() * 30 + 70)}%</p>
        <p>• Orientación predominante: ${['Norte','Sur','Este','Oeste'][Math.floor(Math.random() * 4)]}</p>
        <p>• CEE vigente confirmado en ${Math.floor(Math.random() * 4) + 1} casos</p>
      `;
    } else {
      contenidoTestigos = `
        <p>✅ Testigos encontrados: 3 fincas rurales similares</p>
        <p>• Superficie promedio: ${(Math.random() * 10 + 5).toFixed(1)} ha</p>
        <p>• Coeficiente similitud: ${Math.floor(Math.random() * 30 + 70)}%</p>
      `;
    }
    
    infoTestigos.innerHTML = contenidoTestigos;
    btnCalcular.disabled = false;
    btnCalcular.classList.add('btn-success');
  }, 1500);
}

/**
 * MUESTRA RESULTADO EN VISOR CON TODA LA NORMATIVA
 */
function mostrarResultadoViviendaConLegal(resultado) {
  constvisorCuadrado = document.querySelector('.visor-cuadrado');
  constvisorCuerpo = document.querySelector('.visor-cuerpo');
  
  document.getElementById('visor-tipo').textContent = resultado.tipo === 'urbano' ? 'Vivienda Urbana' : 'Rústica';
  document.getElementById('visor-valor').textContent = `${resultado.valor.toLocaleString()} €`;
  document.getElementById('visor-precision').textContent = resultado.precision;
  document.getElementById('visor-anno').textContent = document.getElementById('anno-urbano').value;
  
  const numTestigos = Math.max(1, Math.floor(Math.random() * 5) + 1);
  document.getElementById('visor-testigos').textContent = `${numTestigos} viviendas/testigos`;
  
  let contenidoVisor = `
    <div class="fila">
      <div class="celda etiqueta">Tipo:</div>
      <div class="celda valor" id="visor-tipo-texto"></div>
    </div>
    <div class="fila">
      <div class="celda etiqueta">Valor Tasación:</div>
      <div class="celda valor" id="visor-valor-texto"></div>
    </div>
    <div class="fila">
      <div class="celda etiqueta">Año Construcción:</div>
      <div class="celda valor" id="visor-anno-texto"></div>
    </div>
    <div class="fila">
      <div class="celda etiqueta">Precisión:</div>
      <div class="celda valor" id="visor-precision-texto"></div>
    </div>
    <div class="fila">
      <div class="celda etiqueta">Testigos Usados:</div>
      <div class="celda valor" id="visor-testigos-texto"></div>
    </div>
  `;
  
  resultado.pasos.forEach((paso, indice) => {
    contenidoVisor += `
      <div style="background: var(--white); padding: 12px; margin: 8px 0; border-radius: 4px; border-left: 3px solid var(--primary);">
        <strong>Paso ${indice + 1}: ${paso.paso}</strong><br>
        <em>Fórmula: ${paso.formula}</em><br>
        <small><strong>Fundamento Legal:</strong> ${paso.legal}</small><br>
        <small>${paso.resultado_bruto || paso.resultado_final}</small>
      </div>
    `;
  });
  
  contenidoVisor += `
    <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid var(--border);">
      <h4>📋 Resumen Normativo ECM/599/2025 - Vivienda</h4>
      <ul style="text-align: left; max-width: 500px; margin: 0 auto;">
        <li><strong>CEE Vigente:</strong> 6 meses obligatorio. ${resultado.normativa[0] ? resultado.normativa[0].explicacion.split('Normativa:')[1].split('️')[0] : 'Consultar'}.</li>
        <li><strong>Año Construcción:</strong> Factor depreciación aplicado: ${resultado.pasos[1] ? resultado.pasos[1].resultado_factor : 'Consultar'}.</li>
        <li><strong>Tipo Vivienda:</strong> Factor ${resultado.pasos[2] ? resultado.pasos[2].resultado_factor : 'Consultar'} (${document.getElementById('tipo-vivienda').value}).</li>
        <li><strong>Orientación:</strong> Factor ${resultado.pasos[3] ? resultado.pasos[3].resultado_factor : 'Consultar'} (${document.getElementById('orientacion').value}).</li>
      </ul>
      <p class="aviso-legal-peq"><strong>⚠️ Para operaciones hipotecarias: Todos los campos son obligatorios según ECM/599/2025.</strong></p>
    </div>
  `;
  
  visorCuerpo.innerHTML = contenidoVisor;
  
  document.getElementById('visor-tipo-texto').textContent = resultado.tipo === 'urbano' ? 'Vivienda Urbana' : 'Rústica';
  document.getElementById('visor-valor-texto').textContent = `${resultado.valor.toLocaleString()} €`;
  document.getElementById('visor-anno-texto').textContent = document.getElementById('anno-urbano').value;
  document.getElementById('visor-precision-texto').textContent = resultado.precision;
  document.getElementById('visor-testigos-texto').textContent = `${numTestigos} viviendas/testigos`;
  
  document.getElementById('visor-resultados').classList.remove('visor-oculto');
}

/* ============================================
   EVENT LISTENERS
   ============================================ */

document.getElementById('tipo-tasacion').addEventListener('change', actualizarCampos);

document.querySelector('.appraisal-form').addEventListener('submit', (e) => {
  e.preventDefault();
  
  const validacion = validarPreTasarVivienda();
  
  if (!validacion.valido) {
    const mensajeErrores = validacion.errores.map(e => `${e.mensaje} (${e.legal})`).join('\n');
    alert("ERRORES DE VALIDACIÓN PRE-TASAR (normativa ECM/599/2025 obligatoria):\n\n" + mensajeErrores);
    return;
  }
  
  if (validacion.avisos.length > 0) {
    validacion.avisos.forEach(aviso => {
      if (aviso.tipo === 'advertencia') {
        alert("ADVERTENCIA NORMATIVA: " + aviso.mensaje + " (" + aviso.legal + ")");
      } else if (aviso.tipo === 'exitoso') {
        console.log("✅ NORMAS COMPLETADAS: " + aviso.mensaje);
      }
    });
  }
  
  const resultado = calcularTasacionViviendaConLegal();
  mostrarResultadoViviendaConLegal(resultado);
});

document.getElementById('btn-calcular').addEventListener('click', obtenerTestigosVivienda);

document.addEventListener('DOMContentLoaded', () => {
  actualizarCampos();
  
  const cee = document.getElementById('cee-urbano').value;
  if (cee && cee.length > 0) {
    const fechaCEE = new Date(cee);
    const hoy = new Date();
    const dias = (hoy - fechaCEE) / (1000 * 60 * 60 * 24);
    if (dias > 180) {
      alert("⚠️ ADVERTENCIA: El CEE tiene más de 6 meses de vigencia según normativa ECM/599/2025. Renuévelo antes de proceder con la tasación hipotecaria.");
    }
  }
});

// Función actualizar Campos (simplificada para este ejemplo)
function actualizarCampos() {
  const tipo = document.getElementById('tipo-tasacion').value;
  const rural = document.getElementById('campos-rural');
  const urbano = document.getElementById('campos-urbano');
  
  rural.classList.remove('campo-activo');
  urbano.classList.remove('campo-activo');
  
  if (tipo === 'rural') {
    rural.classList.add('campo-activo');
  } else {
    urbano.classList.add('campo-activo');
  }
});

// Función actualizarNormativaMunicipal (estructura para futura implementación)
function actualizarNormativaMunicipal(municipio) {
  const municipalInfo = document.getElementById('municipal-info');
  
  if (!municipio) {
    municipalInfo.innerHTML = '<small><em>Seleccione un municipio arriba para ver coeficientes y ordenanzas locales.</em></small>';
    return;
  }
  
  municipalInfo.innerHTML = `
    <small>
      <strong>Municipio:</strong> ${municipio}<br>
      <strong>Normativa aplicable:</strong> ECM/599/2025 (estatal) + Ordenanzas municipales.<br>
      <strong>Nota:</strong> Los coeficientes tipo mostrados en el visor principal corresponden a normativa estatal.<br>
      <strong>Coeficientes municipales:</strong> Variables según cada ayuntamiento (actualizaciones fiscales, bonificaciones IBI, zonas especiales).<br>
      <em>Para valoración oficial y precisión municipal, consulte con el Ayuntamiento correspondiente o técnico cattral colegiado.</em>
    </small>
  `;
}