# Setup MVP (Apps Script + Sheets + Drive)

## Prerrequisitos
- Cuenta institucional con acceso a Google Sheets y Drive.
- Proyecto de Apps Script vinculado o desplegado con `clasp` (opcional).
- Permisos para crear carpetas en Drive y editar la hoja de control.

## 1. Crear recursos base
1. Crear una Google Sheet (ej. `JUCA_Control_MVP`).
2. Crear carpeta raíz en Drive (ej. `JUCA_Evidencias_MVP`).
3. Obtener IDs:
   - `SPREADSHEET_ID`: de la URL de la Sheet.
   - `DRIVE_ROOT_FOLDER_ID`: de la URL de la carpeta.

## 2. Configurar Script Properties
En Apps Script > Project Settings > Script properties:
- `JUCA_SPREADSHEET_ID` = `<ID de la hoja>`
- `JUCA_DRIVE_ROOT_FOLDER_ID` = `<ID carpeta raíz>`

## 3. Cargar código
Opción A (manual): copiar archivos de `src/` al editor de Apps Script.
Opción B (`clasp`): configurar `.clasp.json` local (no versionado) y `clasp push`.

## 4. Inicializar estructura
Ejecutar una vez:
1. `setupSheets()` — crea pestañas y encabezados según `JUCA_SCHEMA`.
2. `seedCatalogs()` — inserta catálogos base (si está vacío).

## 5. Cargar usuarios y periodo
- Agregar usuarios autorizados en `CFG_Usuarios` (correo institucional, rol, activo=SI).
- Crear periodo activo en `CFG_Periodos`.

## 6. Pruebas mínimas (Fase 1)
- Crear actividad (`createActivity_` / acción `createActivity`).
- Cambiar estado válido/ inválido.
- Verificar bitácora.
- Probar con usuario sin rol (debe rechazar).
- Probar doble guardado (no duplicar folio).

## 7. Seguridad (antes de piloto)
- Confirmar `executeAs`/`access` del Web App según política institucional.
- Restringir acceso a la Sheet (solo admin técnico).
- No usar la hoja como interfaz operativa.
- Validar tratamiento de datos sensibles (no capturar detalle sensible en MVP).

## Estado de esta base
- Incluye: esquema, secuencias con lock, creación de actividad, transición de estados, bitácora.
- Pendiente: UI web, gestión de evidencias Drive, dashboard, filtros, pruebas automatizadas.

## 8. Desplegar Web App (MVP)
1. En Apps Script: Deploy > New deployment > Web app.
2. Execute as: según política (ideal: User accessing; requiere que el usuario esté en CFG_Usuarios).
3. Access: dentro del dominio.
4. Abrir URL y validar: carga de usuario, alta de actividad, cambio de estado, evidencia y bitácora.

## 9. Pruebas mínimas del flujo
- Crear actividad con responsable y fecha compromiso.
- Verificar folio único y registro en `BIT_Bitacora`.
- Cambiar estado válido (PENDIENTE -> EN_PROCESO).
- Intentar transición inválida (debe rechazar).
- Registrar evidencia (URL Drive) y confirmar versión vigente.
- Enviar a revisión / validar / cerrar (validando evidencia obligatoria).
- Cancelar una actividad con motivo.
- Confirmar que no existe borrado físico desde UI.
