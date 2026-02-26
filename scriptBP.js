/** Bandera para evitar auto-abrir acordeones durante la carga inicial */
let isInit = true;

/** URL del trigger HTTP de Power Automate */
const FLOW_URL = "https://defaultf5b0d68214974db09019660035554e.72.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/80da7349d3d44388bec6b40ebe798add/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=DcsGxs7rYJ-I00YVAte1EOkw7Tqc-s84xZxZSCaiB54";

/* ============================================================
   1) Helpers
============================================================ */

/**
 * Abre el acordeón (details) padre del elemento.
 * Útil para que cuando aparezca un bloque oculto, el usuario lo vea.
 */
function openParentAccordion(el) {
  const details = el.closest("details.accordion");
  if (details) details.open = true;
}

/**
 * Oculta o muestra un elemento usando la clase .hidden.
 * Si se muestra (shouldHide=false) y NO estamos inicializando,
 * abre automáticamente su acordeón padre.
 */
function setHidden(el, shouldHide) {
  if (!el) return;

  el.classList.toggle("hidden", shouldHide);

  // Durante la carga NO abrir; luego sí, para que el usuario vea lo que aparece.
  if (!shouldHide && !isInit) {
    openParentAccordion(el);
  }
}

/**
 * Cierra TODOS los acordeones al cargar.
 * (por si el navegador recuerda abierto/cerrado)
 */
function closeAllAccordions() {
  document.querySelectorAll("details.accordion").forEach((d) => (d.open = false));
}

/**
 * Crea una fila nueva para los repeatables (2 inputs + botón eliminar).
 * nameGrupo/namePersonal vienen de la primera fila existente (plantilla).
 */
function createRow(nameGrupo, namePersonal) {
  const row = document.createElement("div");
  row.className = "row-grid row";
  row.innerHTML = `
    <input type="text" name="${nameGrupo}" placeholder="Ej: TEC_TCS_WINTEL">
    <input type="text" name="${namePersonal}" placeholder="Ej: David Rodriguez">
    <button type="button" class="btn-danger remove-row" aria-label="Eliminar fila">✕</button>
  `;
  return row;
}

/* ============================================================
   1.1) Helpers para enviar a Power Automate
============================================================ */

/** Convierte el form completo a objeto (soporta name="algo[]" como arrays) */
function formToObject(form) {
  const fd = new FormData(form);
  const obj = {};

  for (const [key, valueRaw] of fd.entries()) {
    const value = (valueRaw ?? "").toString().trim();

    if (key.endsWith("[]")) {
      const k = key.slice(0, -2);
      if (!obj[k]) obj[k] = [];
      obj[k].push(value);
    } else {
      if (obj[key] !== undefined) {
        if (!Array.isArray(obj[key])) obj[key] = [obj[key]];
        obj[key].push(value);
      } else {
        obj[key] = value;
      }
    }
  }

  return obj;
}

/** Une dos arrays paralelos en lista de objetos: [{grupo, personal}, ...] */
function zipToObjects(a = [], b = [], aKey, bKey) {
  const out = [];
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const va = (a[i] ?? "").toString().trim();
    const vb = (b[i] ?? "").toString().trim();
    if (!va && !vb) continue;
    out.push({ [aKey]: va, [bKey]: vb });
  }
  return out;
}

/** Une item/detalle (ej: linea base) */
function zipItemsDetails(items = [], details = [], itemKey, detailKey) {
  const out = [];
  const len = Math.max(items.length, details.length);
  for (let i = 0; i < len; i++) {
    const it = (items[i] ?? "").toString().trim();
    const det = (details[i] ?? "").toString().trim();
    if (!it && !det) continue;
    out.push({ [itemKey]: it, [detailKey]: det });
  }
  return out;
}

/** Convierte datetime-local a ISO (si viene vacío, devuelve "") */
function toISO(dtLocal) {
  if (!dtLocal) return "";
  const d = new Date(dtLocal);
  return isNaN(d.getTime()) ? "" : d.toISOString();
}

/* ============================================================
   2) Inicialización principal
============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  // 2.1) Forzar acordeones cerrados al inicio (opcional)
  closeAllAccordions();

  // 2.2) Botón ATRÁS -> index.html
  const btnBack = document.getElementById("btnBack");
  if (btnBack) {
    btnBack.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }

  /* ------------------------------------------------------------
     SECCIÓN 2: CONTROL DE CAMBIOS
  ------------------------------------------------------------ */

  // Entorno -> mostrar "Detalle el CC de Test" SOLO si es PROD
  const entorno = document.getElementById("entorno");
  const ccTestGroup = document.getElementById("ccTestGroup");

  function actualizarEntorno() {
    const esProd = entorno?.value === "PROD";
    setHidden(ccTestGroup, !esProd);
  }
  entorno?.addEventListener("change", actualizarEntorno);
  actualizarEntorno();

  // CI correcto -> mostrar mensaje SOLO si es NO
  const ciCorrecto = document.getElementById("ciCorrecto");
  const mensajeCI = document.getElementById("mensajeCI");

  function actualizarCI() {
    const esNo = ciCorrecto?.value === "NO";
    setHidden(mensajeCI, !esNo);
  }
  ciCorrecto?.addEventListener("change", actualizarCI);
  actualizarCI();

  // Proveedor servicio -> mostrar "proveedor solicitante" SOLO si OTROS
  const proveedorServicio = document.getElementById("proveedorServicio");
  const proveedorSolicitanteGroup = document.getElementById("proveedorSolicitanteGroup");
  const proveedorSolicitante = document.getElementById("proveedorSolicitante");

  function actualizarProveedorServicio() {
    const esOtros = proveedorServicio?.value === "OTROS";
    setHidden(proveedorSolicitanteGroup, !esOtros);

    if (proveedorSolicitante) proveedorSolicitante.required = esOtros;
    if (!esOtros && proveedorSolicitante) proveedorSolicitante.value = "";
  }
  proveedorServicio?.addEventListener("change", actualizarProveedorServicio);
  actualizarProveedorServicio();

  /* ------------------------------------------------------------
     SECCIÓN 4: CERTIFICACIÓN DE TAREAS
  ------------------------------------------------------------ */

  const ventanaCambio = document.getElementById("ventanaCambio");
  const fechasActividades = document.getElementById("fechasActividades");
  const notaVentanaCambio = document.getElementById("notaVentanaCambio");

  function actualizarVentanaCambio() {
    const esNo = ventanaCambio?.value === "NO";
    setHidden(fechasActividades, !esNo);
    setHidden(notaVentanaCambio, !esNo);
  }
  ventanaCambio?.addEventListener("change", actualizarVentanaCambio);
  actualizarVentanaCambio();

  const tiempoAdecuado = document.getElementById("tiempoAdecuado");
  const razonTiempo = document.getElementById("razonTiempo");
  const notaTiempo = document.getElementById("notaTiempo");

  function actualizarTiempoAdecuado() {
    const esNo = tiempoAdecuado?.value === "NO";
    setHidden(razonTiempo, !esNo);
    setHidden(notaTiempo, !esNo);
  }
  tiempoAdecuado?.addEventListener("change", actualizarTiempoAdecuado);
  actualizarTiempoAdecuado();

  const grupoResolutor = document.getElementById("grupoResolutor");
  const notaGrupoResolutor = document.getElementById("notaGrupoResolutor");

  function actualizarGrupoResolutor() {
    const esNo = grupoResolutor?.value === "NO";
    setHidden(notaGrupoResolutor, !esNo);
  }
  grupoResolutor?.addEventListener("change", actualizarGrupoResolutor);
  actualizarGrupoResolutor();

  const aplicaReinicios = document.getElementById("aplicaReinicios");
  const razonNoReiniciosGroup = document.getElementById("razonNoReiniciosGroup");

  function actualizarAplicaReinicios() {
    const esNo = aplicaReinicios?.value === "NO";
    setHidden(razonNoReiniciosGroup, !esNo);
  }
  aplicaReinicios?.addEventListener("change", actualizarAplicaReinicios);
  actualizarAplicaReinicios();

  const tiempoReiniciosAdecuado = document.getElementById("tiempoReiniciosAdecuado");
  const detalleTiempoReiniciosGroup = document.getElementById("detalleTiempoReiniciosGroup");
  const notaTiempoReinicios = document.getElementById("notaTiempoReinicios");
  const notaMinimoReinicios = document.getElementById("notaMinimoReinicios");

  function actualizarTiempoReinicios() {
    const esNo = tiempoReiniciosAdecuado?.value === "NO";
    setHidden(detalleTiempoReiniciosGroup, !esNo);
    setHidden(notaTiempoReinicios, !esNo);
    setHidden(notaMinimoReinicios, !esNo);
  }
  tiempoReiniciosAdecuado?.addEventListener("change", actualizarTiempoReinicios);
  actualizarTiempoReinicios();

  const tiempoRollbackAdecuado = document.getElementById("tiempoRollbackAdecuado");
  const detalleTiempoRollbackGroup = document.getElementById("detalleTiempoRollbackGroup");
  const notaTiempoRollback = document.getElementById("notaTiempoRollback");
  const notaMinimoRollback = document.getElementById("notaMinimoRollback");

  function actualizarTiempoRollback() {
    const esNo = tiempoRollbackAdecuado?.value === "NO";
    setHidden(detalleTiempoRollbackGroup, !esNo);
    setHidden(notaTiempoRollback, !esNo);
    setHidden(notaMinimoRollback, !esNo);
  }
  tiempoRollbackAdecuado?.addEventListener("change", actualizarTiempoRollback);
  actualizarTiempoRollback();

  const gruposIncluidos = document.getElementById("gruposIncluidos");
  const detalleGruposFaltantesGroup = document.getElementById("detalleGruposFaltantesGroup");
  const notaGruposFaltantes = document.getElementById("notaGruposFaltantes");

  function actualizarGruposIncluidos() {
    const esNo = gruposIncluidos?.value === "NO";
    setHidden(detalleGruposFaltantesGroup, !esNo);
    setHidden(notaGruposFaltantes, !esNo);
  }
  gruposIncluidos?.addEventListener("change", actualizarGruposIncluidos);
  actualizarGruposIncluidos();

  /* ------------------------------------------------------------
     SECCIÓN 5: PERSONAL ASIGNADO
  ------------------------------------------------------------ */

  const cumpleDetalleTecnico = document.getElementById("cumpleDetalleTecnico");
  const notaDetalleTecnicoSI = document.getElementById("notaDetalleTecnicoSI");
  const notaDetalleTecnicoNO = document.getElementById("notaDetalleTecnicoNO");

  function actualizarDetalleTecnico() {
    const esSi = cumpleDetalleTecnico?.value === "SI";
    setHidden(notaDetalleTecnicoSI, !esSi);
    setHidden(notaDetalleTecnicoNO, esSi);
  }
  cumpleDetalleTecnico?.addEventListener("change", actualizarDetalleTecnico);
  actualizarDetalleTecnico();

  /* ------------------------------------------------------------
     SECCIÓN 6: IMPLEMENTACIÓN
  ------------------------------------------------------------ */

  const implTareasIdentificadas = document.getElementById("implTareasIdentificadas");
  const implTareasNoIdentificadasGroup = document.getElementById("implTareasNoIdentificadasGroup");

  function actualizarImplTareasIdentificadas() {
    const esNo = implTareasIdentificadas?.value === "NO";
    setHidden(implTareasNoIdentificadasGroup, !esNo);
  }
  implTareasIdentificadas?.addEventListener("change", actualizarImplTareasIdentificadas);
  actualizarImplTareasIdentificadas();

  const implNotificoDuenoCC = document.getElementById("implNotificoDuenoCC");
  const implNombreDuenoGroup = document.getElementById("implNombreDuenoGroup");
  const implNombreDuenoCC = document.getElementById("implNombreDuenoCC");

  function actualizarImplNotificoDueno() {
    const esSi = implNotificoDuenoCC?.value === "SI";
    setHidden(implNombreDuenoGroup, !esSi);

    if (implNombreDuenoCC) implNombreDuenoCC.required = esSi;
    if (!esSi && implNombreDuenoCC) implNombreDuenoCC.value = "";
  }
  implNotificoDuenoCC?.addEventListener("change", actualizarImplNotificoDueno);
  actualizarImplNotificoDueno();

  /* ------------------------------------------------------------
     SECCIÓN 7: POST IMPLEMENTACIÓN
  ------------------------------------------------------------ */

  const postPruebasFuncionales = document.getElementById("postPruebasFuncionales");
  const postPruebasSIGroup = document.getElementById("postPruebasSIGroup");

  function actualizarPostPruebas() {
    const esSi = postPruebasFuncionales?.value === "SI";
    setHidden(postPruebasSIGroup, !esSi);
  }
  postPruebasFuncionales?.addEventListener("change", actualizarPostPruebas);
  actualizarPostPruebas();

  const postEvidenciaPruebas = document.getElementById("postEvidenciaPruebas");
  const postEvidenciaPruebasNoGroup = document.getElementById("postEvidenciaPruebasNoGroup");

  function actualizarPostEvidenciaPruebas() {
    const esNo = postEvidenciaPruebas?.value === "NO";
    setHidden(postEvidenciaPruebasNoGroup, !esNo);
  }
  postEvidenciaPruebas?.addEventListener("change", actualizarPostEvidenciaPruebas);
  actualizarPostEvidenciaPruebas();

  const postEvidenciaImplementacion = document.getElementById("postEvidenciaImplementacion");
  const postRecuerdeEvidenciasImpl = document.getElementById("postRecuerdeEvidenciasImpl");

  function actualizarPostEvidImpl() {
    const esNo = postEvidenciaImplementacion?.value === "NO";
    setHidden(postRecuerdeEvidenciasImpl, !esNo);
  }
  postEvidenciaImplementacion?.addEventListener("change", actualizarPostEvidImpl);
  actualizarPostEvidImpl();

  const postFaseCierre = document.getElementById("postFaseCierre");
  const postAccionNoCierre = document.getElementById("postAccionNoCierre");

  function actualizarPostCierre() {
    const esNo = postFaseCierre?.value === "NO";
    setHidden(postAccionNoCierre, !esNo);
  }
  postFaseCierre?.addEventListener("change", actualizarPostCierre);
  actualizarPostCierre();

  /* ------------------------------------------------------------
     Submit -> Enviar a Power Automate
  ------------------------------------------------------------ */
  const form = document.getElementById("cambiosForm");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Leer todo el formulario (incluye arrays [])
    const flat = formToObject(form);

    // Construir payload estructurado
    const payload = {
      submittedAt: new Date().toISOString(),
      source: "github-pages",

      ultimatix: flat.ultimatix || "",
      nombresCompletos: flat.nombresCompletos || "",
      correoCorporativo: flat.correoCorporativo || "",

      numeroCambio: flat.numeroCambio || "",
      entorno: flat.entorno || "",
      ccTest: flat.ccTest || "",
      ciCorrecto: flat.ciCorrecto || "",
      detalleCI: flat.detalleCI || "",
      ciCritico: flat.ciCritico || "",
      proveedorServicio: flat.proveedorServicio || "",
      proveedorSolicitante: flat.proveedorSolicitante || "",
      formatoTCS: flat.formatoTCS || "",
      descripcion: flat.descripcion || "",

      fechaInicio: toISO(flat.fechaInicio || ""),
      fechaFin: toISO(flat.fechaFin || ""),

      ventanaCambio: flat.ventanaCambio || "",
      fechaInicioActividad: toISO(flat.fechaInicioActividad || ""),
      fechaFinActividad: toISO(flat.fechaFinActividad || ""),
      tiempoAdecuado: flat.tiempoAdecuado || "",
      detalleRazon: flat.detalleRazon || "",
      grupoResolutor: flat.grupoResolutor || "",

      aplicaReinicios: flat.aplicaReinicios || "",
      razonNoReinicios: flat.razonNoReinicios || "",
      tiempoReiniciosAdecuado: flat.tiempoReiniciosAdecuado || "",
      tiempoNecesarioReinicios: flat.tiempoNecesarioReinicios || "",
      tiempoRollbackAdecuado: flat.tiempoRollbackAdecuado || "",
      tiempoNecesarioRollback: flat.tiempoNecesarioRollback || "",

      gruposIncluidos: flat.gruposIncluidos || "",

      detalleGruposFaltantes: zipToObjects(
        flat.faltante_grupo || [],
        flat.faltante_personal || [],
        "grupo",
        "personal"
      ),

      certificacionTareas: zipToObjects(
        flat.cert_grupo || [],
        flat.cert_personal || [],
        "grupo",
        "personal"
      ),

      ejecucionTareas: zipToObjects(
        flat.ejec_grupo || [],
        flat.ejec_personal || [],
        "grupo",
        "personal"
      ),

      cumpleDetalleTecnico: flat.cumpleDetalleTecnico || "",

      implTeamsSala: flat.implTeamsSala || "",
      implLineaBase: flat.implLineaBase || "",
      lineaBase: zipItemsDetails(
        flat.lb_item || [],
        flat.lb_detalle || [],
        "item",
        "detalle"
      ),
      implEvidenciaLineaBase: flat.implEvidenciaLineaBase || "",
      implTareasIdentificadas: flat.implTareasIdentificadas || "",

      implTareasNoIdentificadas: zipToObjects(
        flat.impl_grupo || [],
        flat.impl_actividad || [],
        "grupo",
        "actividad"
      ),

      implNotificoDuenoCC: flat.implNotificoDuenoCC || "",
      implNombreDuenoCC: flat.implNombreDuenoCC || "",

      postSaludComponentes: flat.postSaludComponentes || "",
      postSalud: zipItemsDetails(
        flat.post_item || [],
        flat.post_detalle || [],
        "item",
        "detalle"
      ),

      postPruebasFuncionales: flat.postPruebasFuncionales || "",
      postDetallePruebas: flat.postDetallePruebas || "",
      postNombreQA: flat.postNombreQA || "",
      postEvidenciaPruebas: flat.postEvidenciaPruebas || "",
      postRazonNoPruebas: flat.postRazonNoPruebas || "",

      postEvidenciaImplementacion: flat.postEvidenciaImplementacion || "",
      postEvidenciasCierre: flat.postEvidenciasCierre || "",
      postFaseCierre: flat.postFaseCierre || ""
    };

    try {
      const res = await fetch(FLOW_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status} ${text}`);
      }

      // Si tu Response devuelve JSON
      await res.json().catch(() => ({}));

      alert("Checklist enviado correctamente ✅");
      form.reset();
    } catch (err) {
      console.error(err);
      alert("❌ Error enviando el checklist. Revisa la URL del Flow/permisos.");
    }
  });

  // Ya terminó la inicialización. A partir de aquí, setHidden() puede abrir acordeones.
  isInit = false;
});

/* ============================================================
   3) Repeatables: Agregar / Eliminar filas (delegación)
============================================================ */
document.addEventListener("click", (e) => {
  const target = e.target;

  // 3.1) Agregar fila
  if (target.classList && target.classList.contains("add-row-btn")) {
    const container = target.closest(".repeatable");
    if (!container) return;

    const firstRow = container.querySelector(".row-grid.row");
    if (!firstRow) return;

    const inputs = firstRow.querySelectorAll("input");
    if (inputs.length < 2) return;

    const nameGrupo = inputs[0].name;
    const namePersonal = inputs[1].name;

    const row = createRow(nameGrupo, namePersonal);
    container.insertBefore(row, target);

    openParentAccordion(container);
  }

  // 3.2) Eliminar fila
  if (target.classList && target.classList.contains("remove-row")) {
    const row = target.closest(".row-grid.row");
    if (!row) return;

    const parent = row.parentElement;
    const rows = parent.querySelectorAll(".row-grid.row");

    if (rows.length <= 1) return;
    row.remove();
  }
});
