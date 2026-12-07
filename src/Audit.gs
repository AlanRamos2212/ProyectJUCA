/**
 * Bitácora append-only (por aplicación).
 */

function logEvent_(event) {
  var now = nowIso_();
  var seq = nextSequence_('BIT', Utilities.formatDate(new Date(), JUCA_CONFIG.TIMEZONE, 'yyyyMMdd'));
  var id = 'BIT-' + Utilities.formatDate(new Date(), JUCA_CONFIG.TIMEZONE, 'yyyyMMdd') + '-' + Utilities.formatString('%06d', [seq]);
  var row = {
    bitacora_id: id,
    entidad: requireValue_(event.entidad, 'entidad'),
    entidad_id: requireValue_(event.entidad_id, 'entidad_id'),
    accion: requireValue_(event.accion, 'accion'),
    campo: event.campo || '',
    valor_anterior: event.valor_anterior || '',
    valor_nuevo: event.valor_nuevo || '',
    usuario_id: event.usuario_id || getCurrentUserEmail_(),
    fecha_evento: now,
    detalle: event.detalle || ''
  };
  appendObject_(JUCA_CONFIG.SHEETS.BITACORA, row);
  return row;
}
