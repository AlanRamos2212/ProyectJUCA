/**
 * Utilidades generales.
 */

function nowIso_() {
  return Utilities.formatDate(new Date(), JUCA_CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
}

function todayIso_() {
  return Utilities.formatDate(new Date(), JUCA_CONFIG.TIMEZONE, 'yyyy-MM-dd');
}

function normalizeEmail_(email) {
  return String(email || '').trim().toLowerCase();
}

function requireValue_(value, fieldName) {
  if (value === null || value === undefined || String(value).trim() === '') {
    throw new Error('Campo obligatorio: ' + fieldName);
  }
  return value;
}

function assertInCatalog_(value, allowed, fieldName) {
  if (allowed.indexOf(value) === -1) {
    throw new Error('Valor inválido para ' + fieldName + ': ' + value);
  }
  return value;
}

function indexByHeader_(sheet) {
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var map = {};
  headers.forEach(function (h, i) {
    if (h) map[String(h).trim()] = i;
  });
  return map;
}

function rowToObject_(row, headers) {
  var obj = {};
  headers.forEach(function (h, i) { obj[h] = row[i]; });
  return obj;
}

function objectToRow_(obj, headers) {
  return headers.map(function (h) {
    return Object.prototype.hasOwnProperty.call(obj, h) ? obj[h] : '';
  });
}
