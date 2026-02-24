
/** Bandera para evitar auto-abrir acordeones durante la carga inicial */
let isInit = true;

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
   2) Inicialización principal
============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  // 2.1) Forzar acordeones cerrados al inicio (opcional)
  closeAllAccordions();

  // 2.2) Botón ATRÁS -> index.html
  // (Asegúrate de que el botón tenga id="btnBack" en tu HTML)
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
  // Requiere en HTML:
  //   select id="proveedorServicio"
  //   div id="proveedorSolicitanteGroup" con class "hidden"
  //   input id="proveedorSolicitante"
  const proveedorServicio = document.getElementById("proveedorServicio");
  const proveedorSolicitanteGroup = document.getElementById("proveedorSolicitanteGroup");
  const proveedorSolicitante = document.getElementById("proveedorSolicitante");

  function actualizarProveedorServicio() {
    const esOtros = proveedorServicio?.value === "OTROS";

    // mostrar/ocultar bloque
    setHidden(proveedorSolicitanteGroup, !esOtros);

    // requerido solo si es OTROS
    if (proveedorSolicitante) proveedorSolicitante.required = esOtros;

    // si cambia a NO-OTROS, limpiar
    if (!esOtros && proveedorSolicitante) proveedorSolicitante.value = "";
  }
  proveedorServicio?.addEventListener("change", actualizarProveedorServicio);
  actualizarProveedorServicio();

  /* ------------------------------------------------------------
     SECCIÓN 4: CERTIFICACIÓN DE TAREAS
  ------------------------------------------------------------ */

  // Ventana de cambio -> si NO: mostrar fechas + nota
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

  // Tiempo implementación -> si NO: mostrar razón + nota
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

  // Grupo resolutor -> si NO: mostrar nota
  const grupoResolutor = document.getElementById("grupoResolutor");
  const notaGrupoResolutor = document.getElementById("notaGrupoResolutor");

  function actualizarGrupoResolutor() {
    const esNo = grupoResolutor?.value === "NO";
    setHidden(notaGrupoResolutor, !esNo);
  }
  grupoResolutor?.addEventListener("change", actualizarGrupoResolutor);
  actualizarGrupoResolutor();

  // Aplica Reinicios -> si NO: mostrar razón
  const aplicaReinicios = document.getElementById("aplicaReinicios");
  const razonNoReiniciosGroup = document.getElementById("razonNoReiniciosGroup");

  function actualizarAplicaReinicios() {
    const esNo = aplicaReinicios?.value === "NO";
    setHidden(razonNoReiniciosGroup, !esNo);
  }
  aplicaReinicios?.addEventListener("change", actualizarAplicaReinicios);
  actualizarAplicaReinicios();

  // Tiempo Reinicios -> si NO: detalle + notas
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

  // Tiempo Rollback -> si NO: detalle + notas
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

  // Grupos incluidos -> si NO: detalle + nota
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

  // Cumple detalle técnico -> mostrar nota SI o NO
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

  // Tareas identificadas -> si NO: mostrar bloque de tareas no identificadas
  const implTareasIdentificadas = document.getElementById("implTareasIdentificadas");
  const implTareasNoIdentificadasGroup = document.getElementById("implTareasNoIdentificadasGroup");

  function actualizarImplTareasIdentificadas() {
    const esNo = implTareasIdentificadas?.value === "NO";
    setHidden(implTareasNoIdentificadasGroup, !esNo);
  }
  implTareasIdentificadas?.addEventListener("change", actualizarImplTareasIdentificadas);
  actualizarImplTareasIdentificadas();

  // Notificó dueño -> si SI: pedir nombre (required), si NO: ocultar y limpiar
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

  // Pruebas funcionales -> si SI: mostrar bloque SI
  const postPruebasFuncionales = document.getElementById("postPruebasFuncionales");
  const postPruebasSIGroup = document.getElementById("postPruebasSIGroup");

  function actualizarPostPruebas() {
    const esSi = postPruebasFuncionales?.value === "SI";
    setHidden(postPruebasSIGroup, !esSi);
  }
  postPruebasFuncionales?.addEventListener("change", actualizarPostPruebas);
  actualizarPostPruebas();

  // Evidencia pruebas (dentro del bloque SI) -> si NO: mostrar razón
  const postEvidenciaPruebas = document.getElementById("postEvidenciaPruebas");
  const postEvidenciaPruebasNoGroup = document.getElementById("postEvidenciaPruebasNoGroup");

  function actualizarPostEvidenciaPruebas() {
    const esNo = postEvidenciaPruebas?.value === "NO";
    setHidden(postEvidenciaPruebasNoGroup, !esNo);
  }
  postEvidenciaPruebas?.addEventListener("change", actualizarPostEvidenciaPruebas);
  actualizarPostEvidenciaPruebas();

  // Evidencia implementación -> si NO: mostrar recuerde
  const postEvidenciaImplementacion = document.getElementById("postEvidenciaImplementacion");
  const postRecuerdeEvidenciasImpl = document.getElementById("postRecuerdeEvidenciasImpl");

  function actualizarPostEvidImpl() {
    const esNo = postEvidenciaImplementacion?.value === "NO";
    setHidden(postRecuerdeEvidenciasImpl, !esNo);
  }
  postEvidenciaImplementacion?.addEventListener("change", actualizarPostEvidImpl);
  actualizarPostEvidImpl();

  // Fase de cierre -> si NO: mostrar acción
  const postFaseCierre = document.getElementById("postFaseCierre");
  const postAccionNoCierre = document.getElementById("postAccionNoCierre");

  function actualizarPostCierre() {
    const esNo = postFaseCierre?.value === "NO";
    setHidden(postAccionNoCierre, !esNo);
  }
  postFaseCierre?.addEventListener("change", actualizarPostCierre);
  actualizarPostCierre();

  /* ------------------------------------------------------------
     Submit (ejemplo)
  ------------------------------------------------------------ */
  const form = document.getElementById("cambiosForm");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Checklist enviado correctamente ✅");
  });

  // Ya terminó la inicialización. A partir de aquí, setHidden() puede abrir acordeones.
  isInit = false;
});

/* ============================================================
   3) Repeatables: Agregar / Eliminar filas (delegación)
   - Un solo listener para todo el documento
============================================================ */
document.addEventListener("click", (e) => {
  const target = e.target;

  // 3.1) Agregar fila
  if (target.classList && target.classList.contains("add-row-btn")) {
    const container = target.closest(".repeatable");
    if (!container) return;

    // Primera fila como “plantilla” para saber los names
    const firstRow = container.querySelector(".row-grid.row");
    if (!firstRow) return;

    const inputs = firstRow.querySelectorAll("input");
    if (inputs.length < 2) return;

    const nameGrupo = inputs[0].name;
    const namePersonal = inputs[1].name;

    const row = createRow(nameGrupo, namePersonal);

    // Insertar antes del botón "Agregar fila"
    container.insertBefore(row, target);

    // Abrir acordeón padre para que el usuario lo vea
    openParentAccordion(container);
  }

  // 3.2) Eliminar fila
  if (target.classList && target.classList.contains("remove-row")) {
    const row = target.closest(".row-grid.row");
    if (!row) return;

    const parent = row.parentElement;
    const rows = parent.querySelectorAll(".row-grid.row");

    // No permitir borrar la última fila (opcional)
    if (rows.length <= 1) return;

    row.remove();
  }
});