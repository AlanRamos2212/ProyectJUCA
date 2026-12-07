# Matriz de Estados y Transiciones (MVP) - Proyecto JUCA

## 1. Estados de actividad
| Estado | Descripción | ¿Cuenta como abierta? | ¿Permite edición operativa? |
|---|---|---:|---:|
| PENDIENTE | Registrada, aún no iniciada. | Sí | Sí |
| EN_PROCESO | En atención por responsable. | Sí | Sí |
| BLOQUEADA | Detenida por dependencia o falta externa. | Sí | Sí (seguimiento/motivo) |
| EN_REVISION | Evidencia entregada, pendiente de revisión. | Sí | Sí (revisión) |
| VALIDADA | Revisada y aceptada; pendiente de cierre formal. | Sí | Limitada |
| CERRADA | Concluida con evidencia/validación requerida. | No | Solo reapertura autorizada |
| CANCELADA | Ya no procede; conserva historial. | No | No (solo consulta) |

## 2. Transiciones permitidas
| Desde | Hacia | Rol permitido | Condiciones mínimas |
|---|---|---|---|
| PENDIENTE | EN_PROCESO | Responsable / Coordinación / Admin | Responsable asignado. |
| PENDIENTE | BLOQUEADA | Responsable / Coordinación | Motivo/dependencia registrada. |
| PENDIENTE | CANCELADA | Coordinación / Admin | Motivo de cancelación. |
| EN_PROCESO | BLOQUEADA | Responsable / Coordinación | Motivo/dependencia registrada. |
| EN_PROCESO | EN_REVISION | Responsable | Evidencia vinculada si `requiere_evidencia=SI`. |
| EN_PROCESO | CANCELADA | Coordinación / Admin | Motivo de cancelación. |
| BLOQUEADA | EN_PROCESO | Responsable / Coordinación | Se libera bloqueo (nota). |
| BLOQUEADA | CANCELADA | Coordinación / Admin | Motivo de cancelación. |
| EN_REVISION | EN_PROCESO | Revisor / Coordinación | Comentario de devolución/corrección. |
| EN_REVISION | VALIDADA | Revisor / Coordinación | Revisión conforme. |
| EN_REVISION | CANCELADA | Coordinación / Admin | Motivo de cancelación. |
| VALIDADA | CERRADA | Coordinación / Admin | Fecha cierre; evidencia vigente si aplica. |
| VALIDADA | EN_PROCESO | Coordinación / Admin | Motivo de reapertura operativa. |
| CERRADA | EN_PROCESO | Coordinación / Admin | Motivo de reapertura + autorización. |
| CANCELADA | (ninguna) | - | Solo consulta; crear nueva actividad si se reactiva. |

## 3. Reglas de validación por transición
- **Toda transición** registra: usuario, fecha, estado anterior, estado nuevo, comentario/motivo cuando aplique.
- **A CANCELADA**: `motivo_cancelacion` obligatorio.
- **A EN_REVISION**: si `requiere_evidencia=SI`, debe existir al menos 1 evidencia vigente.
- **A CERRADA**: `fecha_cierre` obligatoria; no permitir cierre con evidencia obligatoria faltante.
- **A BLOQUEADA**: registrar dependencia o motivo.
- **Reapertura**: `motivo_reapertura` obligatorio.

## 4. Semáforo (cálculo)
El semáforo se calcula por sistema (no manual), con base en `fecha_compromiso`, `estado` y reglas de `CFG_Reglas`.

| Semáforo | Condición inicial sugerida |
|---|---|
| GRIS | `CANCELADA`. |
| VERDE | `CERRADA` en tiempo, o abierta con > 5 días naturales para vencer. |
| AMARILLO | Abierta y faltan 1 a 5 días naturales para vencer. |
| ROJO | Abierta y vencida (`hoy > fecha_compromiso`), o `BLOQUEADA` vencida. |
| AZUL (opcional) | `CERRADA` (para distinguir de abiertas en verde). |

> Los umbrales deben confirmarse en Fase 0. El cálculo debe ser determinista y visible en dashboard.

## 5. Permisos por acción (resumen MVP)
| Acción | Admin | Coordinación | Responsable | Revisor | Consulta |
|---|---:|---:|---:|---:|---:|
| Ver dashboard/listas | Sí | Sí | Sí (asignadas/área) | Sí | Sí |
| Crear actividad | Sí | Sí | No* | No | No |
| Editar actividad | Sí | Sí | Campos operativos | No | No |
| Cambiar estado | Sí | Sí | Según matriz | Según matriz | No |
| Cargar evidencia | Sí | Sí | Sí | No | No |
| Validar/cerrar | Sí | Sí | No | Validar (si se define) | No |
| Cancelar/reabrir | Sí | Sí | No | No | No |
| Administrar catálogos/usuarios | Sí | No | No | No | No |
| Ver bitácora | Sí | Sí | Propia/área | Sí | No |

\* Puede habilitarse "solicitud" en fase posterior; en MVP la crea Coordinación/Admin.

## 6. Eventos de bitácora mínimos
Registrar evento para:
- creación de actividad;
- edición de campos clave (responsable, fechas, prioridad, descripción);
- cambio de estado;
- carga/nueva versión de evidencia;
- cancelación/reapertura;
- cambios de usuario/rol/catálogo.
