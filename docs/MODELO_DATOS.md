# Modelo de Datos (MVP) - Proyecto JUCA

## 1. Objetivo
Definir la estructura de datos inicial para el MVP (Opción A): **Actividades + Evidencias + Bitácora + Dashboard**, sobre Google Sheets + Apps Script + Drive.

Principios:
- Una pestaña por entidad principal.
- IDs únicos generados por sistema (no por usuario).
- Sin borrado físico de registros operativos.
- Campos de auditoría mínimos en toda entidad: `creado_por`, `creado_en`, `actualizado_por`, `actualizado_en`.
- Catálogos y reglas separadas de datos transaccionales.

## 2. Convenciones
| Elemento | Convención | Ejemplo |
|---|---|---|
| ID actividad | `ACT-YYYY-####` | `ACT-2026-0001` |
| ID evidencia | `EVI-YYYY-####` | `EVI-2026-0001` |
| ID bitácora | `BIT-YYYYMMDD-######` | `BIT-20260507-000001` |
| ID usuario | `USR-###` | `USR-001` |
| ID periodo | `PER-YYYY-N` | `PER-2026-3` |
| Fecha/hora | ISO 8601 local (`YYYY-MM-DD HH:mm:ss`) | `2026-05-07 14:30:00` |
| Booleano | `SI/NO` | `SI` |
| Listas | valores de catálogo | `EN_PROCESO` |

## 3. Pestañas (MVP)

### 3.1 `CFG_Usuarios`
| Campo | Tipo | Req. | Descripción |
|---|---|---|---|
| usuario_id | texto | Sí | ID único (`USR-###`). |
| nombre | texto | Sí | Nombre completo. |
| correo | texto | Sí | Correo institucional (clave de acceso). |
| rol | catálogo | Sí | `ADMIN`, `COORDINACION`, `RESPONSABLE`, `REVISOR`, `CONSULTA`. |
| area | catálogo | No | Área/unidad. |
| activo | SI/NO | Sí | Control de acceso. |
| creado_en | datetime | Sí | Alta. |
| actualizado_en | datetime | Sí | Último cambio. |

### 3.2 `CFG_Catalogos`
| Campo | Tipo | Req. | Descripción |
|---|---|---|---|
| catalogo | texto | Sí | Nombre del catálogo (ej. `ESTADO_ACTIVIDAD`). |
| clave | texto | Sí | Clave interna estable. |
| etiqueta | texto | Sí | Texto visible. |
| orden | número | No | Orden de despliegue. |
| activo | SI/NO | Sí | Baja lógica. |
| color | texto | No | Color semáforo/UI (hex o nombre). |
| descripcion | texto | No | Uso/regla. |

Catálogos mínimos:
- `ESTADO_ACTIVIDAD`: `PENDIENTE`, `EN_PROCESO`, `EN_REVISION`, `VALIDADA`, `CERRADA`, `CANCELADA`, `BLOQUEADA`.
- `PRIORIDAD`: `ALTA`, `MEDIA`, `BAJA`.
- `TIPO_ACTIVIDAD`: configurable por coordinación.
- `AREA`: configurable.
- `TIPO_EVIDENCIA`: `DOCUMENTO`, `CAPTURA`, `CORREO_REF`, `OFICIO`, `OTRO`.
- `ROL`: según CFG_Usuarios.

### 3.3 `CFG_Periodos`
| Campo | Tipo | Req. | Descripción |
|---|---|---|---|
| periodo_id | texto | Sí | `PER-YYYY-N`. |
| nombre | texto | Sí | Ej. `Mayo-Agosto 2026`. |
| fecha_inicio | fecha | Sí | Inicio. |
| fecha_fin | fecha | Sí | Fin. |
| activo | SI/NO | Sí | Periodo operativo actual (solo uno activo). |
| cerrado | SI/NO | Sí | Bloquea cambios masivos/importaciones. |

### 3.4 `CFG_Reglas`
| Campo | Tipo | Req. | Descripción |
|---|---|---|---|
| regla_id | texto | Sí | ID de regla. |
| tipo | texto | Sí | `SEMAFORO`, `TRANSICION`, `VALIDACION`. |
| clave | texto | Sí | Nombre técnico. |
| valor | texto/json | Sí | Parámetro (ej. días amarillo/rojo). |
| activo | SI/NO | Sí | Vigencia. |
| descripcion | texto | No | Explicación. |

Reglas semáforo sugeridas (iniciales):
- `VERDE`: > 5 días hábiles para vencer o cerrada en tiempo.
- `AMARILLO`: 1 a 5 días para vencer.
- `ROJO`: vencida o bloqueada con fecha vencida.
- `GRIS`: cancelada.

### 3.5 `ACT_Actividades` (principal)
| Campo | Tipo | Req. | Descripción |
|---|---|---|---|
| actividad_id | texto | Sí | Folio único. |
| periodo_id | texto | Sí | FK a periodo. |
| tipo | catálogo | Sí | Tipo de actividad. |
| titulo | texto | Sí | Resumen corto. |
| descripcion | texto | Sí | Detalle. |
| area_origen | catálogo | Sí | Área solicitante. |
| solicitante | texto | Sí | Quién solicita. |
| responsable_id | texto | Sí | FK usuario responsable principal. |
| responsables_apoyo | texto | No | IDs separados por coma (MVP). |
| prioridad | catálogo | Sí | Alta/Media/Baja. |
| estado | catálogo | Sí | Estado actual. |
| fecha_solicitud | fecha | Sí | Fecha de solicitud. |
| fecha_autorizacion | fecha | No | Fecha de autorización. |
| fecha_compromiso | fecha | Sí | Fecha límite. |
| fecha_cierre | datetime | No | Cierre real. |
| requiere_evidencia | SI/NO | Sí | Regla de cierre. |
| evidencia_vigente_id | texto | No | FK evidencia vigente. |
| carpeta_drive_id | texto | No | ID carpeta Drive. |
| carpeta_drive_url | texto | No | URL carpeta. |
| dependencia_de | texto | No | ID(s) de actividad bloqueante. |
| referencia_externa | texto | No | Folio/liga SIIL/Lizard/correo. |
| motivo_cancelacion | texto | No | Obligatorio al cancelar. |
| motivo_reapertura | texto | No | Obligatorio al reabrir. |
| semaforo | texto | Sí | Calculado. |
| ultima_nota | texto | No | Resumen último seguimiento. |
| creado_por | texto | Sí | Usuario. |
| creado_en | datetime | Sí | Alta. |
| actualizado_por | texto | Sí | Usuario. |
| actualizado_en | datetime | Sí | Último cambio. |

### 3.6 `EVI_Evidencias`
| Campo | Tipo | Req. | Descripción |
|---|---|---|---|
| evidencia_id | texto | Sí | ID único. |
| actividad_id | texto | Sí | FK actividad. |
| version | número | Sí | 1..n por actividad. |
| nombre_archivo | texto | Sí | Nombre visible. |
| tipo_evidencia | catálogo | Sí | Tipo. |
| drive_file_id | texto | Sí | ID archivo Drive. |
| drive_url | texto | Sí | Liga. |
| mime_type | texto | No | Tipo MIME. |
| estado_version | catálogo | Sí | `VIGENTE`, `OBSOLETA`. |
| comentario | texto | No | Nota de carga/corrección. |
| cargado_por | texto | Sí | Usuario. |
| cargado_en | datetime | Sí | Fecha carga. |
| reemplaza_a | texto | No | evidencia_id anterior. |

### 3.7 `ACT_Seguimiento`
| Campo | Tipo | Req. | Descripción |
|---|---|---|---|
| seguimiento_id | texto | Sí | ID único. |
| actividad_id | texto | Sí | FK actividad. |
| tipo | catálogo | Sí | `COMENTARIO`, `REVISION`, `DEVOLUCION`, `VALIDACION`. |
| mensaje | texto | Sí | Detalle. |
| estado_resultante | catálogo | No | Estado tras acción. |
| usuario_id | texto | Sí | Autor. |
| creado_en | datetime | Sí | Fecha. |

### 3.8 `BIT_Bitacora`
| Campo | Tipo | Req. | Descripción |
|---|---|---|---|
| bitacora_id | texto | Sí | ID único. |
| entidad | texto | Sí | `ACTIVIDAD`, `EVIDENCIA`, `USUARIO`, etc. |
| entidad_id | texto | Sí | ID afectado. |
| accion | texto | Sí | `CREAR`, `EDITAR`, `CAMBIAR_ESTADO`, `CARGAR_EVIDENCIA`, `CANCELAR`, `REABRIR`. |
| campo | texto | No | Campo afectado. |
| valor_anterior | texto | No | Antes. |
| valor_nuevo | texto | No | Después. |
| usuario_id | texto | Sí | Quién ejecutó. |
| fecha_evento | datetime | Sí | Cuándo. |
| detalle | texto | No | Contexto. |

### 3.9 `IDX_Secuencias`
| Campo | Tipo | Req. | Descripción |
|---|---|---|---|
| entidad | texto | Sí | ACT/EVI/BIT/USR. |
| periodo_clave | texto | Sí | Año/período/fecha según entidad. |
| ultimo_numero | número | Sí | Último consecutivo. |
| actualizado_en | datetime | Sí | Control. |

## 4. Relaciones
- `CFG_Periodos.periodo_id` 1:N `ACT_Actividades.periodo_id`
- `CFG_Usuarios.usuario_id` 1:N `ACT_Actividades.responsable_id`
- `ACT_Actividades.actividad_id` 1:N `EVI_Evidencias.actividad_id`
- `ACT_Actividades.actividad_id` 1:N `ACT_Seguimiento.actividad_id`
- `ACT_Actividades.actividad_id` 1:N `BIT_Bitacora.entidad_id` (cuando entidad=ACTIVIDAD)
- `EVI_Evidencias.evidencia_id` 1:N `EVI_Evidencias.reemplaza_a`

## 5. Reglas de integridad (MVP)
- No generar IDs en cliente sin reservar secuencia en servidor (`LockService`).
- `estado=CANCELADA` requiere `motivo_cancelacion`.
- `estado=CERRADA` requiere `fecha_cierre`, responsable, y evidencia vigente cuando `requiere_evidencia=SI`.
- Al cargar nueva evidencia, la anterior pasa a `OBSOLETA` y la nueva a `VIGENTE`.
- `BIT_Bitacora` solo inserta filas (append-only por aplicación).
- Borrado físico bloqueado en UI; solo cancelación/baja lógica.

## 6. Fuera del MVP (Fase 2+)
- `DOC_Docentes`, `DOC_Cargas`, `MCD_Grupos`, `MCD_Materias`, `MCD_Horarios`, `AUD_Auditorias`, `AUD_Hallazgos`, `SEG_Solicitudes`.
- Estas entidades deberán reutilizar `periodo_id`, `usuario_id`, patrón de evidencia versionada y bitácora.
