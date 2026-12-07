# Proyecto JUCA

Sistema integral de control y seguimiento operativo para la Coordinación Académica (UTEQ).

## Objetivo
Centralizar el seguimiento de actividades, responsables, fechas, evidencias y validaciones en un flujo auditable:

**necesidad -> responsable -> fecha/autorización -> evidencia versionada -> revisión -> validación -> cierre -> historial recuperable**

## Estado actual
- Fase: **Planificación / definición de RF**.
- Base documental analizada: especificación del sistema, manual operativo, manual ejecutivo, guía MCD y documento de preparación.
- No hay código de aplicación en esta versión; este commit establece la línea base de planeación.

## Documentación
- [Requerimientos Funcionales (RF)](docs/REQUERIMIENTOS_FUNCIONALES.md)

## Alcance MVP recomendado (Fase 1)
- Acceso por rol.
- Catálogos configurables.
- Gestión de actividades (alta, asignación, estados, filtros, cierre/cancelación).
- Evidencias versionadas vinculadas a Drive.
- Bitácora de cambios.
- Dashboard operativo con trazabilidad al registro.

## Principios
- Primero un flujo completo y auditable; después más módulos.
- No borrar registros: cancelar con motivo.
- Toda cifra/indicador debe ser trazable a su fuente.
- No asumir vacantes ni integraciones automáticas sin validación.

## Siguiente paso
Validar Fase 0: alcance, roles, permisos, fuentes de datos y reglas de negocio antes de implementar el MVP.
