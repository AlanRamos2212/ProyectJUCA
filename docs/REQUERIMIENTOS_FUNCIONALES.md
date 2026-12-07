# Requerimientos Funcionales (RF) - Proyecto JUCA

## 1. Propósito
Definir los requerimientos funcionales del sistema JUCA (seguimiento operativo de la Coordinación Académica UTEQ), con base en el análisis de los documentos de especificación, manual operativo, manual ejecutivo, guía MCD y preparación JUCA.

Este documento sirve como base de planificación, diseño, desarrollo y aceptación. Los RF se implementarán por fases para entregar primero un flujo completo y auditable.

## 2. Alcance del producto
JUCA debe controlar el ciclo operativo:

**necesidad -> responsable -> fecha/autorización -> evidencia versionada -> revisión -> validación -> cierre -> historial recuperable**

El sistema debe responder: quién solicitó, quién atendió, qué evidencia existe, dónde está, qué correcciones hubo, quién validó y cuándo cerró.

### En alcance inicial (MVP)
- Acceso restringido por rol.
- Catálogos configurables.
- Gestión de actividades/pendientes.
- Gestión de evidencias y vínculo con Drive.
- Bitácora de cambios.
- Dashboard operativo con filtros y trazabilidad al registro.

### Fuera de alcance inicial (planificado por fases)
- Automatización avanzada e indicadores históricos.
- Integración automática con SIIL/Lizard/correo (primero solo referencias).
- Migración a base de datos externa (solo si el volumen lo exige).

## 3. Supuestos y dependencias
- A-01: No se validaron archivos operativos reales de Excel; los datos de la guía MCD son de trabajo y requieren conciliación.
- A-02: La imagen `Dashboard.png` es referencia visual, no fuente de datos ni criterio de aceptación.
- A-03: El MVP usará Apps Script + Google Sheets + Google Drive, sujeto a validación de acceso institucional, cuotas y permisos.
- A-04: Sheets no será interfaz diaria; la operación se hará por interfaz web/app de Apps Script.
- A-05: La bitácora en hoja es operativa; no equivale a auditoría inalterable sin controles adicionales.
- A-06: No se almacenarán detalles sensibles innecesarios (casos de alumnos, asuntos laborales, evaluaciones) en el MVP.
- A-07: SIIL y Lizard se manejarán como referencias manuales mientras no exista contrato/API/autorización.
- D-01: Confirmar usuarios institucionales, roles y permisos.
- D-02: Recuperar matrices MCD, proyección de grupos, analítico de cargas, perfiles docentes e inventarios de espacios.
- D-03: Definir política de retención, privacidad y respaldo.

## 4. Roles previstos
| Rol | Responsabilidad principal |
|---|---|
| Coordinación/Jefatura | Alta, asignación, autorización, validación, cierre, configuración. |
| Responsable operativo | Atención de actividades, carga de evidencia, actualización de estado. |
| Revisor/Auditor | Consulta, revisión, observaciones, verificación de acciones. |
| Consulta/Directivo | Lectura de dashboard, reportes y expedientes autorizados. |
| Administrador técnico | Catálogos, permisos, respaldos, importaciones y mantenimiento. |

## 5. Mapa de fases
| Fase | Objetivo | RF incluidos |
|---|---|---|
| Fase 0 | Validación funcional, datos y seguridad | RF-PLT-001 a RF-PLT-006, RF-ADM-001 a RF-ADM-005 |
| Fase 1 | MVP flujo completo auditable | RF-ACT-001 a RF-ACT-012, RF-EVI-001 a RF-EVI-008, RF-BIT-001 a RF-BIT-004, RF-DASH-001 a RF-DASH-005 |
| Fase 2 | Planeación académica y control docente | RF-DOC-001 a RF-DOC-008, RF-MCD-001 a RF-MCD-010 |
| Fase 3 | Auditoría, calidad y acciones correctivas | RF-AUD-001 a RF-AUD-010 |
| Fase 4 | Seguimiento operativo transversal | RF-SEG-001 a RF-SEG-012 |
| Fase 5 | Automatización e indicadores | RF-IND-001 a RF-IND-008 |
| Fase 6 | Escalabilidad y operación mantenible | RF-OPS-001 a RF-OPS-008 |

## 6. Requerimientos funcionales

### 6.1 Plataforma y seguridad (RF-PLT)
| ID | Requerimiento | Prioridad | Fase | Criterio de aceptación |
|---|---|---|---|---|
| RF-PLT-001 | El sistema debe autenticar usuarios con cuenta institucional autorizada. | Must | 0/1 | Un usuario no autorizado no puede acceder a datos ni acciones. |
| RF-PLT-002 | El sistema debe aplicar control de acceso por rol y por acción. | Must | 0/1 | Cada rol solo ve y ejecuta las acciones permitidas; se prueba por rol. |
| RF-PLT-003 | El sistema debe restringir la captura diaria a la interfaz de Apps Script (no edición directa operativa). | Must | 0/1 | Los flujos críticos se realizan desde la UI; la hoja no se usa como front-end. |
| RF-PLT-004 | El sistema debe validar campos obligatorios, formatos, fechas y catálogos antes de guardar. | Must | 1 | No se guardan registros incompletos o con valores fuera de catálogo. |
| RF-PLT-005 | El sistema debe manejar concurrencia en altas/ediciones críticas para evitar duplicados. | Must | 1 | Dos guardados simultáneos no generan folios/IDs duplicados. |
| RF-PLT-006 | El sistema debe registrar errores de operación y mostrar mensajes comprensibles al usuario. | Should | 1 | Ante fallo de permisos/validación, el usuario recibe causa y siguiente paso. |

### 6.2 Administración y catálogos (RF-ADM)
| ID | Requerimiento | Prioridad | Fase | Criterio de aceptación |
|---|---|---|---|---|
| RF-ADM-001 | El sistema debe administrar catálogos configurables (áreas, tipos, prioridades, estados, periodos, ubicaciones). | Must | 0/1 | Un administrador puede alta/baja lógica/edición sin cambiar código. |
| RF-ADM-002 | El sistema debe administrar usuarios, roles y estatus (activo/inactivo). | Must | 0/1 | Un usuario inactivo no puede operar; cambios quedan registrados. |
| RF-ADM-003 | El sistema debe administrar periodos académicos/operativos y marcar el periodo activo. | Must | 0/1 | Los registros se asocian a un periodo válido. |
| RF-ADM-004 | El sistema debe permitir parametrizar reglas de semáforo y alertas. | Should | 1/5 | Los umbrales se configuran y se reflejan en dashboard/alertas. |
| RF-ADM-005 | El sistema debe permitir importación controlada con vista previa, mapeo, validación y reporte. | Must | 2 | La importación detecta duplicados/errores y no carga filas inválidas sin reporte. |

### 6.3 Gestión de actividades (RF-ACT)
| ID | Requerimiento | Prioridad | Fase | Criterio de aceptación |
|---|---|---|---|---|
| RF-ACT-001 | El sistema debe registrar actividades con folio único, tipo, descripción, solicitante, área, prioridad y periodo. | Must | 1 | Toda actividad creada tiene ID único y campos mínimos completos. |
| RF-ACT-002 | El sistema debe asignar uno o más responsables, fecha compromiso y fecha de autorización. | Must | 1 | La actividad muestra responsable vigente y fechas obligatorias según tipo. |
| RF-ACT-003 | El sistema debe gestionar estados configurables (pendiente, en proceso, en revisión, validada, cerrada, cancelada, etc.). | Must | 1 | Solo se permiten transiciones válidas definidas por configuración/regla. |
| RF-ACT-004 | El sistema debe impedir borrar actividades; la baja se realiza por cancelación con motivo. | Must | 1 | No existe borrado físico desde UI; cancelación conserva historial. |
| RF-ACT-005 | El sistema debe permitir registrar dependencias entre actividades. | Should | 1 | Una actividad puede marcarse bloqueada por otra y se visualiza la dependencia. |
| RF-ACT-006 | El sistema debe permitir comentarios/seguimiento operativo por actividad. | Must | 1 | Los comentarios guardan autor, fecha y texto. |
| RF-ACT-007 | El sistema debe calcular semáforo por fecha compromiso y estado. | Must | 1 | El estado visual coincide con reglas de vencimiento configuradas. |
| RF-ACT-008 | El sistema debe permitir filtros y búsqueda por estado, responsable, periodo, área, prioridad y texto. | Must | 1 | El usuario localiza registros sin recorrer la hoja manualmente. |
| RF-ACT-009 | El sistema debe exigir evidencia/condiciones mínimas antes de cerrar o validar. | Must | 1 | No se cierra una actividad con evidencia obligatoria faltante. |
| RF-ACT-010 | El sistema debe soportar reapertura con motivo, usuario y fecha. | Should | 1 | Una actividad cerrada puede reabrirse dejando rastro en bitácora. |
| RF-ACT-011 | El sistema debe mostrar el historial completo de la actividad en una vista de detalle. | Must | 1 | La vista reúne datos, estado, responsables, evidencias y eventos. |
| RF-ACT-012 | El sistema debe permitir registrar referencias externas (SIIL, Lizard, correo, oficio) como liga/folio. | Should | 1 | La referencia queda asociada al registro sin requerir integración automática. |

### 6.4 Evidencias y Drive (RF-EVI)
| ID | Requerimiento | Prioridad | Fase | Criterio de aceptación |
|---|---|---|---|---|
| RF-EVI-001 | El sistema debe vincular cada actividad a una carpeta/ruta de Drive autorizada. | Must | 1 | La actividad guarda enlace/ID de carpeta y permite abrirlo. |
| RF-EVI-002 | El sistema debe registrar metadatos de evidencia (nombre, tipo, versión, fecha, usuario, enlace/ID). | Must | 1 | Cada evidencia visible tiene metadatos completos y trazables. |
| RF-EVI-003 | El sistema debe soportar versionado de evidencia y conservar versiones anteriores. | Must | 1 | Una nueva versión no elimina la anterior; el historial las muestra. |
| RF-EVI-004 | El sistema debe permitir marcar evidencia como vigente/obsoleta. | Should | 1 | La vista de detalle distingue la versión vigente. |
| RF-EVI-005 | El sistema debe validar permisos de Drive antes de confirmar carga/vínculo. | Must | 1 | Si falta permiso, se muestra error y no se registra vínculo roto sin aviso. |
| RF-EVI-006 | El sistema debe generar estructura de carpetas por periodo/proceso/actividad cuando se configure. | Should | 1 | La carpeta se crea con convención de nombre y se asocia al registro. |
| RF-EVI-007 | El sistema debe permitir compartir evidencia solo con usuarios/grupos autorizados. | Must | 1 | El acceso a carpetas/links respeta la matriz de permisos aprobada. |
| RF-EVI-008 | El sistema debe permitir localizar evidencia por folio, actividad, periodo o responsable. | Must | 1 | La búsqueda devuelve el registro y su enlace de evidencia. |

### 6.5 Bitácora y trazabilidad (RF-BIT)
| ID | Requerimiento | Prioridad | Fase | Criterio de aceptación |
|---|---|---|---|---|
| RF-BIT-001 | El sistema debe registrar eventos de alta, edición, cambio de estado, reasignación y cierre. | Must | 1 | Cada evento guarda quién, cuándo, qué registro y qué cambió. |
| RF-BIT-002 | El sistema debe registrar eventos de carga/reemplazo de evidencia y cambios de permiso relevantes. | Must | 1 | El historial permite identificar la versión y usuario que la cargó. |
| RF-BIT-003 | El sistema debe impedir edición manual operativa de la bitácora desde la UI. | Must | 1 | No hay acción de editar/borrar eventos en la interfaz. |
| RF-BIT-004 | El sistema debe permitir consultar/exportar bitácora por rango, usuario y registro. | Should | 1 | Un auditor puede filtrar eventos y exportar el resultado. |

### 6.6 Dashboard y consulta (RF-DASH)
| ID | Requerimiento | Prioridad | Fase | Criterio de aceptación |
|---|---|---|---|---|
| RF-DASH-001 | El sistema debe mostrar un dashboard con conteos por estado, prioridad y semáforo. | Must | 1 | Los indicadores del dashboard coinciden con los registros filtrados. |
| RF-DASH-002 | El usuario debe poder abrir desde un indicador la lista de registros que lo componen. | Must | 1 | Todo número mostrado es trazable a registros (drill-down). |
| RF-DASH-003 | El dashboard debe permitir filtros por periodo, área, responsable y rango de fechas. | Must | 1 | Al cambiar filtros, los conteos y listas se actualizan coherentemente. |
| RF-DASH-004 | El sistema debe mostrar actividades vencidas y próximas a vencer. | Must | 1 | Se identifican vencidas/próximas según regla de semáforo vigente. |
| RF-DASH-005 | El sistema debe permitir exportar reportes operativos (tabla/PDF/CSV según viabilidad). | Should | 1/5 | El exporte incluye fecha de corte, filtros y fuente. |

### 6.7 Control docente (RF-DOC)
| ID | Requerimiento | Prioridad | Fase | Criterio de aceptación |
|---|---|---|---|---|
| RF-DOC-001 | El sistema debe registrar docentes con datos de identificación laboral y periodo. | Must | 2 | No existen duplicados activos para el mismo docente/periodo sin alerta. |
| RF-DOC-002 | El sistema debe registrar perfil/categoría, tipo (PA/PA2/PTC/otro) y estatus. | Must | 2 | El perfil vigente se puede consultar por periodo. |
| RF-DOC-003 | El sistema debe registrar carga asignada, horas y grupos por periodo. | Must | 2 | La carga total se calcula desde registros asociados, no captura manual aislada. |
| RF-DOC-004 | El sistema debe registrar entregas docentes requeridas (planeación, evaluación, evidencias, etc.). | Must | 2 | Cada entrega tiene responsable, fecha límite, estado y evidencia. |
| RF-DOC-005 | El sistema debe controlar devoluciones/correcciones con versión y comentario. | Must | 2 | La versión anterior permanece disponible y la corrección queda trazada. |
| RF-DOC-006 | El sistema debe mostrar historial docente por periodo (cargas, entregas, observaciones). | Should | 2 | La vista consolida la información del docente en el periodo seleccionado. |
| RF-DOC-007 | El sistema debe permitir detectar pendientes de contratación/cobertura asociados a docente/grupo. | Should | 2 | Los pendientes aparecen como registros con responsable y fecha. |
| RF-DOC-008 | El sistema debe restringir datos sensibles de expedientes laborales/personales. | Must | 2 | Solo roles autorizados acceden a información sensible configurada. |

### 6.8 Planeación académica MCD (RF-MCD)
| ID | Requerimiento | Prioridad | Fase | Criterio de aceptación |
|---|---|---|---|---|
| RF-MCD-001 | El sistema debe registrar programas, materias, grupos, cuatrimestre y turno. | Must | 2 | Se puede consultar la estructura académica por periodo. |
| RF-MCD-002 | El sistema debe importar MCD desde fuente autorizada con vista previa y validación. | Must | 2 | La importación reporta filas válidas, inválidas y duplicadas antes de aplicar. |
| RF-MCD-003 | El sistema debe calcular/mostrar horas por materia, grupo y totales por periodo. | Must | 2 | Los totales coinciden con los registros fuente importados/validados. |
| RF-MCD-004 | El sistema debe distinguir cobertura (PTC/PA/PA2/vacante/por definir) sin asumir vacante por diferencia simple. | Must | 2 | Toda vacante/pendiente requiere estado explícito y evidencia/nota. |
| RF-MCD-005 | El sistema debe permitir asignar profesor a materia-grupo-periodo con vigencia. | Must | 2 | No se traslapan asignaciones inválidas para el mismo grupo/horario sin alerta. |
| RF-MCD-006 | El sistema debe registrar tutorías, estadías y actividades complementarias asociadas. | Should | 2 | Estos conceptos se ven en carga y en reportes del periodo. |
| RF-MCD-007 | El sistema debe registrar horarios y espacios con detección de conflictos. | Should | 2 | El sistema alerta choque de grupo, profesor o aula en el mismo horario. |
| RF-MCD-008 | El sistema debe generar vista de conciliación MCD vs carga vs horario vs evidencia. | Should | 2 | Las diferencias se listan como pendientes accionables. |
| RF-MCD-009 | El sistema debe conservar historial por periodo y no sobrescribir ciclos cerrados. | Must | 2 | Un periodo cerrado no cambia por importaciones del periodo activo. |
| RF-MCD-010 | El sistema debe permitir exportar reportes de planeación para revisión. | Should | 2 | El reporte incluye periodo, fuente y fecha de generación. |

### 6.9 Auditoría y calidad (RF-AUD)
| ID | Requerimiento | Prioridad | Fase | Criterio de aceptación |
|---|---|---|---|---|
| RF-AUD-001 | El sistema debe registrar auditorías con tipo, objetivo, alcance, fecha y responsable. | Must | 3 | Cada auditoría tiene folio único y estado. |
| RF-AUD-002 | El sistema debe registrar requerimientos/criterios de auditoría por auditoría. | Must | 3 | Los requerimientos se pueden asignar y dar seguimiento individual. |
| RF-AUD-003 | El sistema debe vincular solicitudes, entregas, correcciones, oficios y evidencia al requerimiento. | Must | 3 | La ruta completa es consultable desde el requerimiento. |
| RF-AUD-004 | El sistema debe registrar hallazgos/no conformidades con severidad y descripción. | Must | 3 | Todo hallazgo tiene responsable, fecha compromiso y estado. |
| RF-AUD-005 | El sistema debe registrar acciones correctivas y preventivas. | Must | 3 | Cada acción tiene responsable, plan, evidencia y fecha. |
| RF-AUD-006 | El sistema debe exigir verificación de eficacia antes de cerrar hallazgos. | Must | 3 | No se cierra un hallazgo sin evidencia de verificación. |
| RF-AUD-007 | El sistema debe generar expediente de auditoría con índice de evidencias. | Should | 3 | El expediente reúne registros y enlaces autorizados en un paquete consultable. |
| RF-AUD-008 | El sistema debe permitir filtrar hallazgos por estado, área, severidad y periodo. | Should | 3 | La consulta permite priorizar hallazgos abiertos. |
| RF-AUD-009 | El sistema debe mantener trazabilidad entre hallazgo, acción correctiva y evidencia de cierre. | Must | 3 | Se puede navegar del hallazgo a su cierre y viceversa. |
| RF-AUD-010 | El sistema debe restringir acceso a expedientes sensibles de auditoría. | Must | 3 | Solo roles autorizados consultan/comparten el expediente. |

### 6.10 Seguimiento operativo transversal (RF-SEG)
| ID | Requerimiento | Prioridad | Fase | Criterio de aceptación |
|---|---|---|---|---|
| RF-SEG-001 | El sistema debe registrar solicitudes interárea con área destino, responsable, fecha y acuse. | Must | 4 | Cada solicitud tiene estado y evidencia/acuse de atención. |
| RF-SEG-002 | El sistema debe registrar comunicaciones relacionadas (correo/oficio) como referencia trazable. | Should | 4 | La comunicación queda ligada a actividad/solicitud con folio o enlace. |
| RF-SEG-003 | El sistema debe registrar incidencias operativas y su resolución. | Should | 4 | La incidencia tiene responsable, fecha, estado y cierre. |
| RF-SEG-004 | El sistema debe registrar necesidades de recursos/infraestructura con seguimiento. | Should | 4 | La solicitud incluye prioridad, responsable y evidencia de atención. |
| RF-SEG-005 | El sistema debe registrar actividades de tutoría con responsable y evidencia. | Should | 4 | Se puede consultar cumplimiento por periodo. |
| RF-SEG-006 | El sistema debe registrar estadías/visitas con fechas, responsable y estatus. | Should | 4 | El registro permite controlar pendientes y evidencia asociada. |
| RF-SEG-007 | El sistema debe permitir vincular registros transversales a actividades del núcleo. | Must | 4 | Un registro transversal puede originar o ligar una actividad JUCA. |
| RF-SEG-008 | El sistema debe aplicar permisos reforzados para dominios sensibles (alumnos/asuntos laborales). | Must | 4 | Los datos sensibles solo son visibles para roles autorizados. |
| RF-SEG-009 | El sistema debe permitir adjuntar evidencia y cerrar con validación. | Must | 4 | No se cierra sin evidencia cuando la regla del tipo lo exige. |
| RF-SEG-010 | El sistema debe soportar filtros por tipo de proceso, área, estado y periodo. | Should | 4 | La consulta separa solicitudes, incidencias, tutorías, etc. |
| RF-SEG-011 | El sistema debe conservar historial de cambios y reasignaciones. | Must | 4 | Los cambios quedan en bitácora con usuario y fecha. |
| RF-SEG-012 | El sistema debe permitir registrar SLA/fecha compromiso y medir cumplimiento. | Should | 4 | Los reportes muestran atendidas en tiempo vs vencidas. |

### 6.11 Automatización e indicadores (RF-IND)
| ID | Requerimiento | Prioridad | Fase | Criterio de aceptación |
|---|---|---|---|---|
| RF-IND-001 | El sistema debe generar recordatorios por vencimiento y actividades pendientes. | Should | 5 | La alerta se dispara según regla configurada y enlaza al registro. |
| RF-IND-002 | El sistema debe permitir plantillas de actividades recurrentes. | Should | 5 | Una plantilla genera actividades con responsable, periodicidad y tipo. |
| RF-IND-003 | El sistema debe registrar log de alertas enviadas y fallidas. | Should | 5 | Existe evidencia de envío, destinatario y resultado. |
| RF-IND-004 | El sistema debe calcular indicadores con fórmula, fuente, periodo y responsable definidos. | Must | 5 | Cada indicador muestra su definición y datos base. |
| RF-IND-005 | El sistema debe mostrar comparativos por periodo (histórico). | Should | 5 | El usuario puede comparar periodos con la misma definición. |
| RF-IND-006 | El sistema debe generar reportes periódicos para coordinación/dirección. | Should | 5 | El reporte incluye fecha de corte, filtros y responsable de emisión. |
| RF-IND-007 | El sistema debe permitir configurar metas/umbrales por indicador. | Could | 5 | El semáforo del indicador refleja meta/umbral configurado. |
| RF-IND-008 | El sistema debe evitar alertas duplicadas por el mismo evento/regla. | Should | 5 | El log muestra control de duplicidad por ventana/regla. |

### 6.12 Operación, calidad y escalabilidad (RF-OPS)
| ID | Requerimiento | Prioridad | Fase | Criterio de aceptación |
|---|---|---|---|---|
| RF-OPS-001 | El sistema debe contar con respaldos de datos y procedimiento de restauración. | Must | 6 | Se ejecuta una prueba de restauración documentada. |
| RF-OPS-002 | El sistema debe tener ambiente de pruebas separado de operación. | Must | 0/6 | Los cambios se validan antes de aplicarse a datos reales. |
| RF-OPS-003 | El sistema debe documentar despliegue, configuración y operación técnica. | Must | 6 | Existe manual técnico y checklist de despliegue. |
| RF-OPS-004 | El sistema debe separar capa de UI, reglas de negocio y acceso a datos. | Should | 1+ | Los módulos no dependen de celdas fijas hardcodeadas en la UI. |
| RF-OPS-005 | El sistema debe manejar errores de cuota/rendimiento de Apps Script/Sheets. | Should | 6 | Los límites conocidos se documentan y hay manejo de reintento/aviso. |
| RF-OPS-006 | El sistema debe incluir pruebas de aceptación del flujo completo y por rol. | Must | 1+ | Existe evidencia de pruebas para crear-asignar-evidenciar-cerrar. |
| RF-OPS-007 | El sistema debe versionar releases y mantener changelog. | Should | 6 | Cada entrega identifica cambios, fecha y responsable. |
| RF-OPS-008 | El sistema debe definir criterios de migración cuando Sheets ya no sea suficiente. | Could | 6 | Se documentan umbrales de volumen/rendimiento y plan de migración. |

## 7. Reglas de negocio clave
- RN-01: Ninguna actividad se elimina físicamente; se cancela con motivo.
- RN-02: Toda actividad cerrada debe conservar evidencia, responsable, fechas y bitácora.
- RN-03: Una evidencia nueva genera versión; no reemplaza el historial.
- RN-04: La diferencia entre horas totales y horas cubiertas no se registra automáticamente como vacante.
- RN-05: Un hallazgo no se cierra sin verificación de eficacia.
- RN-06: Los indicadores deben ser trazables al registro fuente.
- RN-07: Los datos sensibles se limitan al mínimo necesario y acceso autorizado.

## 8. Backlog inicial sugerido (orden de ejecución)
1. **F0-S1:** confirmar roles, alcance, catálogos y reglas de estado.
2. **F0-S2:** validar acceso a Drive/Apps Script y matriz de permisos.
3. **F1-S1:** modelo de datos (Actividad, Usuario, Catálogo, Evidencia, Bitácora).
4. **F1-S2:** UI de captura/listado/detalle de actividades.
5. **F1-S3:** integración Drive (carpeta/enlace/versiones) y validaciones.
6. **F1-S4:** bitácora + dashboard + filtros + pruebas por rol.
7. **F1-S5:** piloto con datos reales no sensibles y ajustes.
8. **F2:** docentes y MCD (solo tras conciliar fuentes).
9. **F3-F6:** auditoría, transversal, automatización y endurecimiento.

## 9. Criterios de aceptación globales del MVP
- CA-01: Se puede ejecutar el flujo completo crear -> asignar -> evidenciar -> revisar -> validar -> cerrar.
- CA-02: No hay folios duplicados en pruebas de concurrencia.
- CA-03: Toda acción crítica genera evento en bitácora.
- CA-04: El dashboard abre la lista de registros que soporta cada conteo.
- CA-05: Los permisos se validan por rol (no solo ocultamiento de botones).
- CA-06: Las versiones de evidencia permanecen accesibles.
- CA-07: La importación rechaza filas inválidas con reporte.
- CA-08: La solución funciona en computadora y tableta para el flujo principal.

## 10. Riesgos y mitigación
| Riesgo | Impacto | Mitigación |
|---|---|---|
| Datos fuente inconsistentes (MCD/cargas) | Alto | Fase 0 de conciliación; importación con vista previa. |
| Permisos Drive/Apps Script insuficientes | Alto | Prueba técnica temprana con cuentas institucionales. |
| Uso de Sheet como front-end | Alto | UI web; hoja solo como almacenamiento controlado. |
| Información sensible en registros | Alto | Minimización de datos, roles y revisión institucional. |
| Límites de Sheets/Apps Script | Medio | Diseño modular, pruebas de cuota y criterio de migración. |
| Alcance excesivo en MVP | Alto | Priorizar flujo núcleo y diferir módulos no críticos. |

## 11. Decisión de alcance pendiente
Antes de iniciar Fase 2, definir formalmente:
- **Opción A (recomendada):** MVP solo con núcleo Actividades + Evidencias + Bitácora + Dashboard.
- **Opción B:** MVP ampliado incluyendo MCD/Docentes, condicionado a recibir fuentes conciliadas.

La recomendación es **Opción A** para asegurar un flujo auditable en producción temprana.
