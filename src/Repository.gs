/**
 * Acceso a hojas y operaciones base.
 */

function ensureHeaders_(sheetName) {
  var sheet = getSheet_(sheetName);
  var expected = getSchema_(sheetName);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, expected.length).setValues([expected]);
    sheet.setFrozenRows(1);
    return;
  }
  var current = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), expected.length)).getValues()[0];
  var missing = expected.filter(function (h) { return current.indexOf(h) === -1; });
  if (missing.length > 0) {
    throw new Error('Encabezados faltantes en ' + sheetName + ': ' + missing.join(', '));
  }
}

function appendObject_(sheetName, obj) {
  var sheet = getSheet_(sheetName);
  var headers = getSchema_(sheetName);
  var row = objectToRow_(obj, headers);
  sheet.appendRow(row);
  return obj;
}

function findRowById_(sheetName, idField, idValue) {
  var sheet = getSheet_(sheetName);
  var headers = getSchema_(sheetName);
  var idx = headers.indexOf(idField);
  if (idx === -1) throw new Error('Campo ID no existe en esquema: ' + idField);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;
  var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][idx]) === String(idValue)) {
      return { rowNumber: i + 2, obj: rowToObject_(values[i], headers) };
    }
  }
  return null;
}

function updateRowById_(sheetName, idField, idValue, patch) {
  var found = findRowById_(sheetName, idField, idValue);
  if (!found) throw new Error('No se encontró ' + idField + '=' + idValue + ' en ' + sheetName);
  var sheet = getSheet_(sheetName);
  var headers = getSchema_(sheetName);
  var updated = {};
  headers.forEach(function (h) { updated[h] = found.obj[h]; });
  Object.keys(patch || {}).forEach(function (k) {
    if (headers.indexOf(k) === -1) throw new Error('Campo no permitido en ' + sheetName + ': ' + k);
    updated[k] = patch[k];
  });
  sheet.getRange(found.rowNumber, 1, 1, headers.length).setValues([objectToRow_(updated, headers)]);
  return updated;
}

function nextSequence_(entity, periodKey) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getSheet_(JUCA_CONFIG.SHEETS.SECUENCIAS);
    var headers = getSchema_(JUCA_CONFIG.SHEETS.SECUENCIAS);
    var lastRow = sheet.getLastRow();
    var values = lastRow < 2 ? [] : sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
    var now = nowIso_();
    for (var i = 0; i < values.length; i++) {
      if (String(values[i][0]) === entity && String(values[i][1]) === String(periodKey)) {
        var next = Number(values[i][2] || 0) + 1;
        sheet.getRange(i + 2, 3).setValue(next);
        sheet.getRange(i + 2, 4).setValue(now);
        return next;
      }
    }
    sheet.appendRow([entity, String(periodKey), 1, now]);
    return 1;
  } finally {
    lock.releaseLock();
  }
}
