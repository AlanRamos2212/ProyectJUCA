/**
 * Puntos de entrada de mantenimiento (MVP).
 * La UI web se sirve desde WebApp.gs (doGet).
 */

/**
 * Inicializa pestañas y encabezados en la hoja configurada.
 * Ejecutar manualmente una vez desde el editor de Apps Script.
 */
function setupSheets() {
  var ss = getSpreadsheet_();
  Object.keys(JUCA_SCHEMA).forEach(function (name) {
    var sheet = ss.getSheetByName(name);
    if (!sheet) sheet = ss.insertSheet(name);
    ensureHeaders_(name);
  });
  return { ok: true, sheets: Object.keys(JUCA_SCHEMA) };
}

/**
 * Semilla mínima de catálogos (idempotente simple: solo inserta si hoja vacía).
 */
function seedCatalogs() {
  var sheet = getSheet_(JUCA_CONFIG.SHEETS.CATALOGOS);
  if (sheet.getLastRow() > 1) return { ok: true, skipped: true };
  var rows = [
    ['ESTADO_ACTIVIDAD', 'PENDIENTE', 'Pendiente', 1, 'SI', '#9CA3AF', 'Registrada'],
    ['ESTADO_ACTIVIDAD', 'EN_PROCESO', 'En proceso', 2, 'SI', '#3B82F6', 'En atención'],
    ['ESTADO_ACTIVIDAD', 'BLOQUEADA', 'Bloqueada', 3, 'SI', '#F97316', 'Detenida'],
    ['ESTADO_ACTIVIDAD', 'EN_REVISION', 'En revisión', 4, 'SI', '#A855F7', 'En revisión'],
    ['ESTADO_ACTIVIDAD', 'VALIDADA', 'Validada', 5, 'SI', '#10B981', 'Aceptada'],
    ['ESTADO_ACTIVIDAD', 'CERRADA', 'Cerrada', 6, 'SI', '#0F766E', 'Concluida'],
    ['ESTADO_ACTIVIDAD', 'CANCELADA', 'Cancelada', 7, 'SI', '#6B7280', 'No procede'],
    ['PRIORIDAD', 'ALTA', 'Alta', 1, 'SI', '#DC2626', ''],
    ['PRIORIDAD', 'MEDIA', 'Media', 2, 'SI', '#F59E0B', ''],
    ['PRIORIDAD', 'BAJA', 'Baja', 3, 'SI', '#16A34A', ''],
    ['TIPO_EVIDENCIA', 'DOCUMENTO', 'Documento', 1, 'SI', '', ''],
    ['TIPO_EVIDENCIA', 'CAPTURA', 'Captura', 2, 'SI', '', ''],
    ['TIPO_EVIDENCIA', 'OFICIO', 'Oficio', 3, 'SI', '', ''],
    ['TIPO_EVIDENCIA', 'CORREO_REF', 'Referencia de correo', 4, 'SI', '', ''],
    ['TIPO_EVIDENCIA', 'OTRO', 'Otro', 5, 'SI', '', ''],
    ['TIPO_ACTIVIDAD', 'SEGUIMIENTO', 'Seguimiento', 1, 'SI', '', ''],
    ['TIPO_ACTIVIDAD', 'AUDITORIA', 'Auditoría', 2, 'SI', '', ''],
    ['TIPO_ACTIVIDAD', 'MCD', 'MCD/Planeación', 3, 'SI', '', ''],
    ['TIPO_ACTIVIDAD', 'SERVICIO', 'Servicio/Interárea', 4, 'SI', '', ''],
    ['TIPO_ACTIVIDAD', 'OTRO', 'Otro', 5, 'SI', '', '']
  ];
  rows.forEach(function (r) { sheet.appendRow(r); });
  return { ok: true, inserted: rows.length };
}
