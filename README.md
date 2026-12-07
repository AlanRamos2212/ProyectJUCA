# Proyecto JUCA

Sistema integral de control y seguimiento operativo para la Coordinación Académica (UTEQ).

## Objetivo
Centralizar el seguimiento de actividades, responsables, fechas, evidencias y validaciones en un flujo auditable:

**necesidad -> responsable -> fecha/autorización -> evidencia versionada -> revisión -> validación -> cierre -> historial recuperable**

## Estado actual
- Fase: **Inicio de Fase 1 (MVP)** — base de planeación + esqueleto técnico.
- Rama de trabajo: `develop` (base estable: `main`).
- Stack MVP: Google Apps Script + Google Sheets + Google Drive (validar acceso institucional antes de piloto).

## Documentación
- [Requerimientos Funcionales (RF)](docs/REQUERIMIENTOS_FUNCIONALES.md)
- [Modelo de Datos MVP](docs/MODELO_DATOS.md)
- [Matriz de Estados y Transiciones](docs/MATRIZ_ESTADOS.md)
- [Setup MVP](docs/SETUP_MVP.md)

## Estructura
```text
src/
  appsscript.json   # manifiesto Apps Script
  Config.gs         # configuración y acceso a Sheet
  Schema.gs         # encabezados por pestaña
  Utils.gs          # utilidades
  Repository.gs     # acceso a datos + secuencias con lock
  Audit.gs          # bitácora append-only
  Activities.gs     # reglas de negocio de actividades
  Code.gs           # entry points (setup/doGet/doPost)
docs/               # RF, modelo de datos, estados, setup
```

## Alcance MVP (Opción A)
- Acceso por rol.
- Catálogos configurables.
- Gestión de actividades (alta, asignación, estados, cierre/cancelación).
- Evidencias versionadas vinculadas a Drive.
- Bitácora de cambios.
- Dashboard operativo con trazabilidad al registro.

## Principios
- Primero un flujo completo y auditable; después más módulos.
- No borrar registros: cancelar con motivo.
- Toda cifra/indicador debe ser trazable a su fuente.
- No asumir vacantes ni integraciones automáticas sin validación.
