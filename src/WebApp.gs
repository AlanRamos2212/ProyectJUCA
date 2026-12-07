/**
 * Funciones de servidor para la UI web (MVP).
 */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('JUCA - Control Operativo')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getBootstrapData() {
  var user = getCurrentUser_();
  return {
    ok: true,
    user: user ? { usuario_id: user.usuario_id, nombre: user.nombre, rol: user.rol, correo: user.correo } : null,
    catalogs: getCatalogsMap_(),
    periods: listPeriods_(),
    users: listActiveUsers_()
  };
}

function getCatalogsMap_() {
  var sheet = getSheet_(JUCA_CONFIG.SHEETS.CATALOGOS);
  var headers = getSchema_(JUCA_CONFIG.SHEETS.CATALOGOS);
  var lastRow = sheet.getLastRow();
  var map = {};
  if (lastRow < 2) return map;
  var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  values.forEach(function (r) {
    var row = rowToObject_(r, headers);
    if (String(row.activo) !== 'SI') return;
    if (!map[row.catalogo]) map[row.catalogo] = [];
    map[row.catalogo].push({ clave: row.clave, etiqueta: row.etiqueta, color: row.color || '' });
  });
  return map;
}

function listPeriods_() {
  var sheet = getSheet_(JUCA_CONFIG.SHEETS.PERIODOS);
  var headers = getSchema_(JUCA_CONFIG.SHEETS.PERIODOS);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  return values.map(function (r) { return rowToObject_(r, headers); })
    .filter(function (p) { return String(p.activo) === 'SI'; });
}

function listActiveUsers_() {
  var sheet = getSheet_(JUCA_CONFIG.SHEETS.USUARIOS);
  var headers = getSchema_(JUCA_CONFIG.SHEETS.USUARIOS);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, headers.length).getValues()
    .map(function (r) { return rowToObject_(r, headers); })
    .filter(function (u) { return String(u.activo) === 'SI'; })
    .map(function (u) { return { usuario_id: u.usuario_id, nombre: u.nombre, rol: u.rol, area: u.area }; });
}

function listActivities(filters) {
  requireRole_(['ADMIN', 'COORDINACION', 'RESPONSABLE', 'REVISOR', 'CONSULTA']);
  var sheet = getSheet_(JUCA_CONFIG.SHEETS.ACTIVIDADES);
  var headers = getSchema_(JUCA_CONFIG.SHEETS.ACTIVIDADES);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var rows = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues()
    .map(function (r) { return rowToObject_(r, headers); });

  filters = filters || {};
  if (filters.estado) rows = rows.filter(function (r) { return r.estado === filters.estado; });
  if (filters.prioridad) rows = rows.filter(function (r) { return r.prioridad === filters.prioridad; });
  if (filters.periodo_id) rows = rows.filter(function (r) { return r.periodo_id === filters.periodo_id; });
  if (filters.responsable_id) rows = rows.filter(function (r) { return r.responsable_id === filters.responsable_id; });
  if (filters.q) {
    var q = String(filters.q).toLowerCase();
    rows = rows.filter(function (r) {
      return [r.actividad_id, r.titulo, r.descripcion, r.solicitante, r.area_origen].join(' ').toLowerCase().indexOf(q) !== -1;
    });
  }
  // recalcular semáforo al vuelo para vista
  rows.forEach(function (r) { r.semaforo = calculateSemaforo_(r); });
  rows.sort(function (a, b) { return String(b.actualizado_en).localeCompare(String(a.actualizado_en)); });
  return rows.slice(0, 200);
}

function getActivityDetail(actividadId) {
  requireRole_(['ADMIN', 'COORDINACION', 'RESPONSABLE', 'REVISOR', 'CONSULTA']);
  var found = findRowById_(JUCA_CONFIG.SHEETS.ACTIVIDADES, 'actividad_id', actividadId);
  if (!found) throw new Error('Actividad no encontrada');
  var detail = found.obj;
  detail.semaforo = calculateSemaforo_(detail);
  detail.evidencias = listEvidenceByActivity_(actividadId);
  detail.seguimiento = listSeguimientoByActivity_(actividadId);
  detail.bitacora = listBitacoraByEntity_('ACTIVIDAD', actividadId);
  return detail;
}

function listSeguimientoByActivity_(actividadId) {
  var sheet = getSheet_(JUCA_CONFIG.SHEETS.SEGUIMIENTO);
  var headers = getSchema_(JUCA_CONFIG.SHEETS.SEGUIMIENTO);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, headers.length).getValues()
    .map(function (r) { return rowToObject_(r, headers); })
    .filter(function (r) { return String(r.actividad_id) === String(actividadId); })
    .sort(function (a, b) { return String(b.creado_en).localeCompare(String(a.creado_en)); });
}

function listBitacoraByEntity_(entidad, entidadId) {
  var sheet = getSheet_(JUCA_CONFIG.SHEETS.BITACORA);
  var headers = getSchema_(JUCA_CONFIG.SHEETS.BITACORA);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, headers.length).getValues()
    .map(function (r) { return rowToObject_(r, headers); })
    .filter(function (r) { return r.entidad === entidad && String(r.entidad_id) === String(entidadId); })
    .sort(function (a, b) { return String(b.fecha_evento).localeCompare(String(a.fecha_evento)); })
    .slice(0, 50);
}

function apiCreateActivity(input) {
  return createActivity_(input);
}

function apiChangeStatus(payload) {
  return changeActivityStatus_(payload.actividad_id, payload.estado, payload);
}

function apiAddSeguimiento(input) {
  var actor = requireRole_(['ADMIN', 'COORDINACION', 'RESPONSABLE', 'REVISOR']);
  requireValue_(input.actividad_id, 'actividad_id');
  requireValue_(input.mensaje, 'mensaje');
  var seq = nextSequence_('SEG', Utilities.formatDate(new Date(), JUCA_CONFIG.TIMEZONE, 'yyyyMMdd'));
  var id = 'SEG-' + Utilities.formatDate(new Date(), JUCA_CONFIG.TIMEZONE, 'yyyyMMdd') + '-' + Utilities.formatString('%04d', [seq]);
  var row = {
    seguimiento_id: id,
    actividad_id: input.actividad_id,
    tipo: input.tipo || 'COMENTARIO',
    mensaje: input.mensaje,
    estado_resultante: input.estado_resultante || '',
    usuario_id: actor.usuario_id,
    creado_en: nowIso_()
  };
  appendObject_(JUCA_CONFIG.SHEETS.SEGUIMIENTO, row);
  logEvent_({
    entidad: 'ACTIVIDAD', entidad_id: input.actividad_id, accion: 'COMENTARIO',
    usuario_id: actor.usuario_id, detalle: input.mensaje.substring(0, 120)
  });
  return row;
}
