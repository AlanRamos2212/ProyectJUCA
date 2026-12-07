/**
 * Configuración central del MVP JUCA.
 * Ajustar SPREADSHEET_ID y DRIVE_ROOT_FOLDER_ID en propiedades de script
 * (Script Properties) antes de usar en producción.
 */

var JUCA_CONFIG = {
  SPREADSHEET_ID_PROP: 'JUCA_SPREADSHEET_ID',
  DRIVE_ROOT_FOLDER_ID_PROP: 'JUCA_DRIVE_ROOT_FOLDER_ID',
  TIMEZONE: 'America/Mexico_City',
  SHEETS: {
    USUARIOS: 'CFG_Usuarios',
    CATALOGOS: 'CFG_Catalogos',
    PERIODOS: 'CFG_Periodos',
    REGLAS: 'CFG_Reglas',
    ACTIVIDADES: 'ACT_Actividades',
    SEGUIMIENTO: 'ACT_Seguimiento',
    EVIDENCIAS: 'EVI_Evidencias',
    BITACORA: 'BIT_Bitacora',
    SECUENCIAS: 'IDX_Secuencias'
  },
  ESTADOS: {
    PENDIENTE: 'PENDIENTE',
    EN_PROCESO: 'EN_PROCESO',
    BLOQUEADA: 'BLOQUEADA',
    EN_REVISION: 'EN_REVISION',
    VALIDADA: 'VALIDADA',
    CERRADA: 'CERRADA',
    CANCELADA: 'CANCELADA'
  },
  ROLES: {
    ADMIN: 'ADMIN',
    COORDINACION: 'COORDINACION',
    RESPONSABLE: 'RESPONSABLE',
    REVISOR: 'REVISOR',
    CONSULTA: 'CONSULTA'
  }
};

function getScriptProperty_(key, required) {
  var value = PropertiesService.getScriptProperties().getProperty(key);
  if (required && !value) {
    throw new Error('Falta propiedad de script: ' + key);
  }
  return value;
}

function getSpreadsheet_() {
  var id = getScriptProperty_(JUCA_CONFIG.SPREADSHEET_ID_PROP, true);
  return SpreadsheetApp.openById(id);
}

function getSheet_(name) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(name);
  if (!sheet) throw new Error('No existe la pestaña: ' + name);
  return sheet;
}
