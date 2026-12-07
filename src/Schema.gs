/**
 * Esquema de columnas por pestaña (MVP).
 * Fuente: docs/MODELO_DATOS.md
 */

var JUCA_SCHEMA = {};

JUCA_SCHEMA[JUCA_CONFIG.SHEETS.USUARIOS] = [
  'usuario_id', 'nombre', 'correo', 'rol', 'area', 'activo', 'creado_en', 'actualizado_en'
];

JUCA_SCHEMA[JUCA_CONFIG.SHEETS.CATALOGOS] = [
  'catalogo', 'clave', 'etiqueta', 'orden', 'activo', 'color', 'descripcion'
];

JUCA_SCHEMA[JUCA_CONFIG.SHEETS.PERIODOS] = [
  'periodo_id', 'nombre', 'fecha_inicio', 'fecha_fin', 'activo', 'cerrado'
];

JUCA_SCHEMA[JUCA_CONFIG.SHEETS.REGLAS] = [
  'regla_id', 'tipo', 'clave', 'valor', 'activo', 'descripcion'
];

JUCA_SCHEMA[JUCA_CONFIG.SHEETS.ACTIVIDADES] = [
  'actividad_id', 'periodo_id', 'tipo', 'titulo', 'descripcion', 'area_origen', 'solicitante',
  'responsable_id', 'responsables_apoyo', 'prioridad', 'estado', 'fecha_solicitud',
  'fecha_autorizacion', 'fecha_compromiso', 'fecha_cierre', 'requiere_evidencia',
  'evidencia_vigente_id', 'carpeta_drive_id', 'carpeta_drive_url', 'dependencia_de',
  'referencia_externa', 'motivo_cancelacion', 'motivo_reapertura', 'semaforo', 'ultima_nota',
  'creado_por', 'creado_en', 'actualizado_por', 'actualizado_en'
];

JUCA_SCHEMA[JUCA_CONFIG.SHEETS.SEGUIMIENTO] = [
  'seguimiento_id', 'actividad_id', 'tipo', 'mensaje', 'estado_resultante', 'usuario_id', 'creado_en'
];

JUCA_SCHEMA[JUCA_CONFIG.SHEETS.EVIDENCIAS] = [
  'evidencia_id', 'actividad_id', 'version', 'nombre_archivo', 'tipo_evidencia',
  'drive_file_id', 'drive_url', 'mime_type', 'estado_version', 'comentario',
  'cargado_por', 'cargado_en', 'reemplaza_a'
];

JUCA_SCHEMA[JUCA_CONFIG.SHEETS.BITACORA] = [
  'bitacora_id', 'entidad', 'entidad_id', 'accion', 'campo', 'valor_anterior',
  'valor_nuevo', 'usuario_id', 'fecha_evento', 'detalle'
];

JUCA_SCHEMA[JUCA_CONFIG.SHEETS.SECUENCIAS] = [
  'entidad', 'periodo_clave', 'ultimo_numero', 'actualizado_en'
];

function getSchema_(sheetName) {
  var schema = JUCA_SCHEMA[sheetName];
  if (!schema) throw new Error('Sin esquema para pestaña: ' + sheetName);
  return schema;
}
