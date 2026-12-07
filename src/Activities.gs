/**
 * Lógica de actividades (MVP) - base.
 */

var ACTIVITY_TRANSITIONS = {
  PENDIENTE: ['EN_PROCESO', 'BLOQUEADA', 'CANCELADA'],
  EN_PROCESO: ['BLOQUEADA', 'EN_REVISION', 'CANCELADA'],
  BLOQUEADA: ['EN_PROCESO', 'CANCELADA'],
  EN_REVISION: ['EN_PROCESO', 'VALIDADA', 'CANCELADA'],
  VALIDADA: ['CERRADA', 'EN_PROCESO'],
  CERRADA: ['EN_PROCESO'],
  CANCELADA: []
};

function getCurrentUserEmail_() {
  try {
    return normalizeEmail_(Session.getActiveUser().getEmail());
  } catch (e) {
    return '';
  }
}

function getCurrentUser_() {
  var email = getCurrentUserEmail_();
  if (!email) return null;
  var sheet = getSheet_(JUCA_CONFIG.SHEETS.USUARIOS);
  var headers = getSchema_(JUCA_CONFIG.SHEETS.USUARIOS);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;
  var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  for (var i = 0; i < values.length; i++) {
    var row = rowToObject_(values[i], headers);
    if (normalizeEmail_(row.correo) === email && String(row.activo) === 'SI') return row;
  }
  return null;
}

function requireRole_(allowedRoles) {
  var user = getCurrentUser_();
  if (!user) throw new Error('Usuario no autorizado.');
  if (allowedRoles.indexOf(String(user.rol)) === -1) {
    throw new Error('Rol sin permiso: ' + user.rol);
  }
  return user;
}

function calculateSemaforo_(actividad) {
  var estado = String(actividad.estado || '');
  if (estado === JUCA_CONFIG.ESTADOS.CANCELADA) return 'GRIS';
  if (estado === JUCA_CONFIG.ESTADOS.CERRADA) return 'AZUL';
  var compromiso = actividad.fecha_compromiso ? new Date(actividad.fecha_compromiso) : null;
  if (!compromiso || isNaN(compromiso.getTime())) return 'VERDE';
  var hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  compromiso.setHours(0, 0, 0, 0);
  var diffDays = Math.round((compromiso - hoy) / 86400000);
  if (diffDays < 0) return 'ROJO';
  if (diffDays <= 5) return 'AMARILLO';
  return 'VERDE';
}

function createActivity_(input) {
  var actor = requireRole_(['ADMIN', 'COORDINACION']);
  requireValue_(input.titulo, 'titulo');
  requireValue_(input.descripcion, 'descripcion');
  requireValue_(input.responsable_id, 'responsable_id');
  requireValue_(input.fecha_compromiso, 'fecha_compromiso');
  requireValue_(input.periodo_id, 'periodo_id');
  requireValue_(input.tipo, 'tipo');

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var year = Utilities.formatDate(new Date(), JUCA_CONFIG.TIMEZONE, 'yyyy');
    var seq = nextSequence_('ACT', year);
    var id = 'ACT-' + year + '-' + Utilities.formatString('%04d', [seq]);
    var now = nowIso_();
    var activity = {
      actividad_id: id,
      periodo_id: input.periodo_id,
      tipo: input.tipo,
      titulo: input.titulo,
      descripcion: input.descripcion,
      area_origen: input.area_origen || '',
      solicitante: input.solicitante || '',
      responsable_id: input.responsable_id,
      responsables_apoyo: input.responsables_apoyo || '',
      prioridad: input.prioridad || 'MEDIA',
      estado: JUCA_CONFIG.ESTADOS.PENDIENTE,
      fecha_solicitud: input.fecha_solicitud || todayIso_(),
      fecha_autorizacion: input.fecha_autorizacion || '',
      fecha_compromiso: input.fecha_compromiso,
      fecha_cierre: '',
      requiere_evidencia: input.requiere_evidencia || 'SI',
      evidencia_vigente_id: '',
      carpeta_drive_id: '',
      carpeta_drive_url: '',
      dependencia_de: input.dependencia_de || '',
      referencia_externa: input.referencia_externa || '',
      motivo_cancelacion: '',
      motivo_reapertura: '',
      semaforo: '',
      ultima_nota: input.nota_inicial || '',
      creado_por: actor.usuario_id,
      creado_en: now,
      actualizado_por: actor.usuario_id,
      actualizado_en: now
    };
    activity.semaforo = calculateSemaforo_(activity);
    appendObject_(JUCA_CONFIG.SHEETS.ACTIVIDADES, activity);
    logEvent_({
      entidad: 'ACTIVIDAD', entidad_id: id, accion: 'CREAR',
      usuario_id: actor.usuario_id, detalle: 'Alta de actividad'
    });
    return activity;
  } finally {
    lock.releaseLock();
  }
}

function changeActivityStatus_(actividadId, newStatus, options) {
  var actor = requireRole_(['ADMIN', 'COORDINACION', 'RESPONSABLE', 'REVISOR']);
  var found = findRowById_(JUCA_CONFIG.SHEETS.ACTIVIDADES, 'actividad_id', actividadId);
  if (!found) throw new Error('Actividad no encontrada: ' + actividadId);
  var current = String(found.obj.estado);
  var allowed = ACTIVITY_TRANSITIONS[current] || [];
  if (allowed.indexOf(newStatus) === -1) {
    throw new Error('Transición no permitida: ' + current + ' -> ' + newStatus);
  }
  if (newStatus === JUCA_CONFIG.ESTADOS.CANCELADA && !options.motivo) {
    throw new Error('Motivo de cancelación obligatorio.');
  }
  if (newStatus === JUCA_CONFIG.ESTADOS.EN_REVISION && String(found.obj.requiere_evidencia) === 'SI' && !found.obj.evidencia_vigente_id) {
    throw new Error('No se puede enviar a revisión sin evidencia vigente.');
  }
  if (newStatus === JUCA_CONFIG.ESTADOS.CERRADA) {
    if (String(found.obj.requiere_evidencia) === 'SI' && !found.obj.evidencia_vigente_id) {
      throw new Error('No se puede cerrar sin evidencia vigente.');
    }
  }
  var now = nowIso_();
  var patch = {
    estado: newStatus,
    actualizado_por: actor.usuario_id,
    actualizado_en: now,
    semaforo: ''
  };
  if (newStatus === JUCA_CONFIG.ESTADOS.CANCELADA) patch.motivo_cancelacion = options.motivo;
  if (newStatus === JUCA_CONFIG.ESTADOS.CERRADA) patch.fecha_cierre = now;
  if (current === JUCA_CONFIG.ESTADOS.CERRADA && newStatus === JUCA_CONFIG.ESTADOS.EN_PROCESO) {
    if (!options.motivo) throw new Error('Motivo de reapertura obligatorio.');
    patch.motivo_reapertura = options.motivo;
    patch.fecha_cierre = '';
  }
  patch.semaforo = calculateSemaforo_(Object.assign({}, found.obj, patch));
  var updated = updateRowById_(JUCA_CONFIG.SHEETS.ACTIVIDADES, 'actividad_id', actividadId, patch);
  logEvent_({
    entidad: 'ACTIVIDAD', entidad_id: actividadId, accion: 'CAMBIAR_ESTADO',
    campo: 'estado', valor_anterior: current, valor_nuevo: newStatus,
    usuario_id: actor.usuario_id, detalle: options.motivo || ''
  });
  return updated;
}
