/**
 * Evidencias (MVP): registro de metadatos y versionado.
 * La carga física puede hacerse en Drive; aquí se vincula y versiona.
 */

function listEvidenceByActivity_(actividadId) {
  var sheet = getSheet_(JUCA_CONFIG.SHEETS.EVIDENCIAS);
  var headers = getSchema_(JUCA_CONFIG.SHEETS.EVIDENCIAS);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, headers.length).getValues()
    .map(function (r) { return rowToObject_(r, headers); })
    .filter(function (r) { return String(r.actividad_id) === String(actividadId); })
    .sort(function (a, b) { return Number(b.version) - Number(a.version); });
}

function apiRegisterEvidence(input) {
  var actor = requireRole_(['ADMIN', 'COORDINACION', 'RESPONSABLE']);
  requireValue_(input.actividad_id, 'actividad_id');
  requireValue_(input.nombre_archivo, 'nombre_archivo');
  requireValue_(input.drive_url, 'drive_url');

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var found = findRowById_(JUCA_CONFIG.SHEETS.ACTIVIDADES, 'actividad_id', input.actividad_id);
    if (!found) throw new Error('Actividad no encontrada: ' + input.actividad_id);

    var existing = listEvidenceByActivity_(input.actividad_id);
    var nextVersion = existing.length > 0 ? Number(existing[0].version) + 1 : 1;
    var year = Utilities.formatDate(new Date(), JUCA_CONFIG.TIMEZONE, 'yyyy');
    var seq = nextSequence_('EVI', year);
    var id = 'EVI-' + year + '-' + Utilities.formatString('%04d', [seq]);
    var now = nowIso_();

    // Marcar anteriores como obsoletas
    if (existing.length > 0) {
      var sheet = getSheet_(JUCA_CONFIG.SHEETS.EVIDENCIAS);
      var headers = getSchema_(JUCA_CONFIG.SHEETS.EVIDENCIAS);
      var estadoIdx = headers.indexOf('estado_version');
      var idIdx = headers.indexOf('evidencia_id');
      var lastRow = sheet.getLastRow();
      var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
      for (var i = 0; i < values.length; i++) {
        if (String(values[i][1]) === String(input.actividad_id) && String(values[i][estadoIdx]) === 'VIGENTE') {
          sheet.getRange(i + 2, estadoIdx + 1).setValue('OBSOLETA');
        }
      }
    }

    var evidence = {
      evidencia_id: id,
      actividad_id: input.actividad_id,
      version: nextVersion,
      nombre_archivo: input.nombre_archivo,
      tipo_evidencia: input.tipo_evidencia || 'DOCUMENTO',
      drive_file_id: input.drive_file_id || extractDriveId_(input.drive_url),
      drive_url: input.drive_url,
      mime_type: input.mime_type || '',
      estado_version: 'VIGENTE',
      comentario: input.comentario || '',
      cargado_por: actor.usuario_id,
      cargado_en: now,
      reemplaza_a: existing.length > 0 ? existing[0].evidencia_id : ''
    };
    appendObject_(JUCA_CONFIG.SHEETS.EVIDENCIAS, evidence);

    updateRowById_(JUCA_CONFIG.SHEETS.ACTIVIDADES, 'actividad_id', input.actividad_id, {
      evidencia_vigente_id: id,
      actualizado_por: actor.usuario_id,
      actualizado_en: now
    });

    logEvent_({
      entidad: 'EVIDENCIA', entidad_id: id, accion: 'CARGAR_EVIDENCIA',
      usuario_id: actor.usuario_id,
      detalle: 'Actividad ' + input.actividad_id + ' v' + nextVersion + ' - ' + input.nombre_archivo
    });
    logEvent_({
      entidad: 'ACTIVIDAD', entidad_id: input.actividad_id, accion: 'VINCULAR_EVIDENCIA',
      campo: 'evidencia_vigente_id', valor_nuevo: id,
      usuario_id: actor.usuario_id, detalle: input.nombre_archivo
    });

    return evidence;
  } finally {
    lock.releaseLock();
  }
}

function extractDriveId_(url) {
  var m = String(url || '').match(/[-\w]{25,}/);
  return m ? m[0] : '';
}

/**
 * Crea (o recupera) carpeta de actividad dentro de la carpeta raíz.
 * Requiere JUCA_DRIVE_ROOT_FOLDER_ID en Script Properties.
 */
function ensureActivityFolder_(actividadId) {
  var rootId = getScriptProperty_(JUCA_CONFIG.DRIVE_ROOT_FOLDER_ID_PROP, true);
  var root = DriveApp.getFolderById(rootId);
  var name = 'JUCA_' + actividadId;
  var it = root.getFoldersByName(name);
  var folder = it.hasNext() ? it.next() : root.createFolder(name);
  return { id: folder.getId(), url: folder.getUrl() };
}

function apiEnsureActivityFolder(actividadId) {
  var actor = requireRole_(['ADMIN', 'COORDINACION', 'RESPONSABLE']);
  var found = findRowById_(JUCA_CONFIG.SHEETS.ACTIVIDADES, 'actividad_id', actividadId);
  if (!found) throw new Error('Actividad no encontrada');
  if (found.obj.carpeta_drive_id) {
    return { id: found.obj.carpeta_drive_id, url: found.obj.carpeta_drive_url, existing: true };
  }
  var folder = ensureActivityFolder_(actividadId);
  updateRowById_(JUCA_CONFIG.SHEETS.ACTIVIDADES, 'actividad_id', actividadId, {
    carpeta_drive_id: folder.id,
    carpeta_drive_url: folder.url,
    actualizado_por: actor.usuario_id,
    actualizado_en: nowIso_()
  });
  logEvent_({
    entidad: 'ACTIVIDAD', entidad_id: actividadId, accion: 'CREAR_CARPETA_DRIVE',
    valor_nuevo: folder.id, usuario_id: actor.usuario_id, detalle: folder.url
  });
  return { id: folder.id, url: folder.url, existing: false };
}
