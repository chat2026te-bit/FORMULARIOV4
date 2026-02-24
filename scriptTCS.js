
/**
 * Muestra u oculta un elemento usando la clase ".hidden"
 * Requisito en CSS: .hidden { display: none; }
 */
function setHidden(el, shouldHide) {
  if (!el) return;
  el.classList.toggle("hidden", shouldHide);
}

/**
 * Activa/Desactiva "required" y limpia el campo si se desactiva.
 */
function setRequiredAndClear(input, shouldBeRequired) {
  if (!input) return;
  input.required = shouldBeRequired;

  // Si deja de ser requerido (o se oculta), limpiamos
  if (!shouldBeRequired) input.value = "";
}

document.addEventListener("DOMContentLoaded", () => {
  // ============================================================
  // 1) ENTORNO: si es PROD -> mostrar CC de Test
  // ============================================================
  const entorno = document.getElementById("entorno");
  const ccTestGroup = document.getElementById("ccTestGroup");
  const ccTest = document.getElementById("ccTest");

  // ============================================================
  // BOTÓN ATRÁS -> index.html
  // ============================================================
  const btnBack = document.getElementById("btnBack");
  if (btnBack) {
    btnBack.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }




  function actualizarEntorno() {
    const esProd = entorno?.value === "PROD";
    setHidden(ccTestGroup, !esProd);

    // Si no es PROD, limpiamos campo
    if (!esProd && ccTest) ccTest.value = "";
  }

  entorno?.addEventListener("change", actualizarEntorno);
  actualizarEntorno(); // Ejecutar al cargar (para estado inicial)

  // ============================================================
  // 2) CI CORRECTO:
  //    - NO => mostrar nota "En corrección" y ocultar detalle CI
  //    - SI => ocultar nota y mostrar detalle CI
  // ============================================================
  const ciCorrecto = document.getElementById("ciCorrecto");
  const mensajeCI = document.getElementById("mensajeCI");
  const detalleCIGroup = document.getElementById("detalleCIGroup");
  const detalleCI = document.getElementById("detalleCI");

  function actualizarCI() {
    const esNo = ciCorrecto?.value === "NO";

    // Nota visible solo si es NO
    setHidden(mensajeCI, !esNo);

    // Detalle CI visible solo si NO es NO (o sea, si es SI)
    setHidden(detalleCIGroup, esNo);

    // Si es NO, limpiamos el detalle
    if (esNo && detalleCI) detalleCI.value = "";
  }

  ciCorrecto?.addEventListener("change", actualizarCI);
  actualizarCI();

  // ============================================================
  // 3) PROVEEDOR DE SERVICIO:
  //    - OTROS => mostrar "Detalle proveedor solicitante"
  //    - CUALQUIER OTRO => ocultar y limpiar
  //
  // IMPORTANTE: Para que funcione, en tu HTML debes tener:
  //   <select id="proveedorServicio">...</select>
  //   <div class="form-group hidden" id="proveedorSolicitanteGroup">...</div>
  //   <input id="proveedorSolicitante" ...>
  // ============================================================
  const proveedorServicio = document.getElementById("proveedorServicio");
  const proveedorSolicitanteGroup = document.getElementById("proveedorSolicitanteGroup");
  const proveedorSolicitante = document.getElementById("proveedorSolicitante");

  function actualizarProveedorServicio() {
    const esOtros = proveedorServicio?.value === "OTROS";

    // Mostrar bloque solo si es OTROS
    setHidden(proveedorSolicitanteGroup, !esOtros);

    // Required solo si OTROS (y limpiar si NO)
    setRequiredAndClear(proveedorSolicitante, esOtros);
  }

  proveedorServicio?.addEventListener("change", actualizarProveedorServicio);
  actualizarProveedorServicio();

  // ============================================================
  // 4) FORMATO TCS:
  //    - SI => mostrar "Detalle la descripción"
  //    - NO => ocultar y limpiar
  // ============================================================
  const formatoTCS = document.getElementById("formatoTCS");
  const descripcionGroup = document.getElementById("descripcionGroup");
  const descripcion = document.getElementById("descripcion");

  function actualizarFormatoTCS() {
    const esSi = formatoTCS?.value === "SI";
    setHidden(descripcionGroup, !esSi);

    // Si es NO, limpiar
    if (!esSi && descripcion) descripcion.value = "";
  }

  formatoTCS?.addEventListener("change", actualizarFormatoTCS);
  actualizarFormatoTCS();
});