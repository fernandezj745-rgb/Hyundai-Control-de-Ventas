# Hyundai Control de Ventas — Multi-PDV Fase 5

Esta es una versión candidata de trabajo basada en el HTML Multi-PDV Fase 1, el Worker administrativo preparado y las reglas Firestore compartidas en la conversación. No está publicada.

## Cambios heredados de la Fase 2

- Separa `isPrincipalAdmin` de `isAdmin`.
- Un administrador secundario (`role: pdv_admin`) puede administrar referencias y metas de los PDV activos que tenga asignados.
- Si tiene más de un PDV asignado, puede cambiar entre ellos; no recibe la opción global “Todos los PDV”.
- Solo el administrador principal puede abrir la administración de usuarios y borrar manualmente el historial compartido.
- La lectura de la ficha del PDV sigue permitida al usuario asignado para mostrar el estado; el acceso a ventas, metas, catálogo, inventario y reportes exige que el PDV esté activo.
- El Worker verifica que todos los PDV asignados existan y estén activos antes de crear o modificar un usuario.
- Si falla la creación del perfil, el Worker intenta eliminar la cuenta Auth recién creada para no dejar usuarios huérfanos.
- El Worker incluye limpieza programada diaria de documentos `daily_reports` cuyo `expiresAt` ya venció.

## Cambios heredados de la Fase 3 — ventas

- En “Mis ventas” se muestran acciones para editar y eliminar las ventas propias.
- En el listado general del PDV, los administradores pueden editar o eliminar las ventas del equipo dentro de sus permisos; el administrador principal puede hacerlo en cualquier PDV.
- La eliminación pide confirmación y permite indicar un motivo.
- La edición permite corregir cantidad y valor unitario sin IVA, y pide un motivo opcional.
- Cada corrección o eliminación crea un registro inmutable en `sales_audit`, con venta, PDV, actor, fecha, motivo y valores anteriores/nuevos.
- Al cambiar la cantidad se ajusta el inventario en una operación atómica. Al eliminar una venta se devuelve la cantidad al inventario y se crea un movimiento `sale-cancelled`.
- Las cargas directas manuales están protegidas contra edición/eliminación desde el listado de ventas; se siguen administrando desde su panel.
- El historial de auditoría se muestra a los administradores principal y de PDV.

## Proyecto

Firebase: `seguimiento-de-ventas-1f818`.
Administrador principal configurado en la aplicación: `fernandezj745@gmail.com`.
Worker: `hyundai-admin-users`.
Cron: `17 4 * * *` (04:17 UTC).

Secretos requeridos en Cloudflare:
- `GOOGLE_SERVICE_ACCOUNT_JSON`
- `FIREBASE_API_KEY`
- `FIREBASE_PROJECT_ID=seguimiento-de-ventas-1f818`
- `ADMIN_EMAIL=fernandezj745@gmail.com`

No se incluye ninguna clave privada.

## Validación

Desde esta carpeta:

```bash
npm install
npm run validate
npm run test:rules
```

`npm run validate` comprueba sintaxis del módulo HTML, Worker y pruebas, IDs HTML sin duplicados y presencia de controles de seguridad.

`npm run test:rules` ejecuta el emulador de Firestore con `test/security.test.js`. Las reglas de reportes exigen que `expiresAt` sea una fecha futura y no supere siete días desde la solicitud. Las 24 pruebas están preparadas, pero no se afirma que hayan pasado hasta ejecutar el emulador. El proyecto de pruebas `demo-no-project` coincide con el proyecto que inicia Firebase Emulator; es un proyecto ficticio local y no modifica Firebase real.

## Despliegue

NO desplegar todavía. Primero instalar dependencias y ejecutar las 24 pruebas; luego revisar manualmente el comportamiento con una cuenta principal, una cuenta `pdv_admin` con dos tiendas y una cuenta normal. Las reglas de este paquete son candidatas y no reemplazan las reglas activas hasta completar esa verificación.


## Cambios de esta Fase 5 — orden del cierre diario

## Registro de venta de la competencia (cierre diario)

- Se pueden agregar marcas libremente y quitar filas que no se necesiten.
- Se registran tamaños en pulgadas y cantidades con el formato `50 (2), 43 (1)`; admite tamaños entre 20 y 120 pulgadas.
- Los datos de competencia no se suman a ventas Hyundai, metas, inventario ni ventas por embajador.
- Se incluyen únicamente en el texto del reporte diario y como detalle estructurado dentro del documento `daily_reports`, que vence con el mismo plazo de 7 días.
- El cierre conserva dos acciones principales: `Generar reporte` y `Compartir por WhatsApp`; se elimina la tercera opción de copiar.


## Plan de pruebas para la sesión de implementación

### Antes de comenzar
1. Confirmar que se tiene acceso al proyecto Firebase `seguimiento-de-ventas-1f818` y a Cloudflare.
2. Descargar y conservar una copia de seguridad de las reglas Firestore y de la versión actualmente publicada.
3. No publicar reglas ni Worker hasta completar las pruebas locales y revisar los permisos.

### Pruebas funcionales en la aplicación
1. Iniciar sesión como administrador principal y abrir Ventas → Cierre del día.
2. Generar el reporte y verificar que conserve el contenido y cálculos Hyundai actuales.
3. Confirmar que la sección Venta de la competencia aparezca después del contenido del reporte, al final del cierre.
4. Agregar una marca nueva, registrar varios tamaños y cantidades, editar y eliminar una fila.
5. Generar el reporte y verificar que la competencia aparezca al final del texto compartible.
6. Confirmar que la competencia no cambie ventas Hyundai, metas, inventario ni aportes por embajador.
7. Probar Compartir por WhatsApp y revisar que el texto incluya el reporte y la competencia en el orden esperado.
8. Revisar el historial compartido y confirmar que los reportes se conservan dentro del plazo de siete días.
9. Repetir las comprobaciones de acceso con una cuenta `pdv_admin` y una cuenta normal, sin cambiar datos reales.

### Pruebas técnicas y publicación
- Ejecutar `npm install`, `npm run validate` y `npm run test:rules`.
- Las 24 pruebas de reglas están preparadas; deben ejecutarse y pasar en el emulador antes de considerar aprobada la versión.
- Si alguna prueba falla, detener la publicación y corregir primero.
- Publicar Hosting, reglas y Worker únicamente después de la aprobación explícita del usuario y de conservar el respaldo.
- Al terminar, abrir la aplicación publicada, iniciar sesión y repetir una prueba de cierre con datos de prueba.

### Estado al preparar esta entrega
- Validación estática: aprobada.
- Dependencias instaladas: no.
- Pruebas del emulador: pendientes.
- Pruebas en teléfonos/cuentas reales: pendientes.
- Publicación Firebase/Cloudflare: no realizada.


## Módulo independiente de Asignaciones

- Consulta por usuario: muestra rol, PDV asignados y PDV principal; permite modificar la selección y guardar mediante el endpoint administrativo `updateManagedUser`.
- Consulta por PDV: muestra los usuarios asignados, su rol y estado.
- La edición valida que exista al menos un PDV y que el PDV principal forme parte de la selección.
- El módulo utiliza el servicio administrativo existente; no escribe directamente perfiles sensibles desde el cliente.
- Retirar un PDV actualiza las asignaciones del perfil. La conservación de ventas históricas depende de las reglas Firestore y debe verificarse con el emulador antes de publicar.

### Estado de esta entrega

La interfaz independiente de Asignaciones está incorporada y pasó la validación estática (164 IDs únicos y sintaxis del módulo JavaScript correcta). Las 24 pruebas de reglas están preparadas, pero no se ejecutaron en emulador; tampoco se hicieron pruebas con cuentas reales ni despliegue.

## Seguridad de acceso histórico por PDV

- El acceso a ventas, reportes diarios y demás datos operativos se determina con las asignaciones actuales del perfil.
- Al retirar un PDV de `profiles/{uid}.pdvIds`, el usuario pierde también el acceso a los registros históricos de ese PDV; los documentos no se borran ni se trasladan.
- El administrador principal conserva acceso global. Un administrador secundario conserva acceso únicamente a los PDV que tenga asignados.
- Los perfiles con `disabled: true` pierden acceso a los datos operativos aunque exista un token de sesión todavía vigente. Los perfiles antiguos sin ese campo se consideran habilitados por compatibilidad.
- Se agregaron pruebas para retiro de PDV a embajadores y administradores secundarios, bloqueo de consultas por colección con cuentas desactivadas y conservación del acceso global del administrador principal.

**Pendiente:** ejecutar las pruebas con Firebase Emulator Suite y validar con cuentas reales antes de desplegar las reglas.


## Centro de Configuración

- Se incorporó la sección Seguridad al menú de configuración.
- Permisos y roles muestra la matriz informativa de administrador principal, administrador de PDV y embajador. Los cambios de rol se siguen gestionando desde Usuarios y Asignaciones; esta ficha no presenta controles que no guarden cambios reales.
- Parámetros de ventas dirige al resumen y a la carga directa existente por categoría. Se conserva la regla: la carga directa se modifica únicamente por el administrador principal y los valores se guardan sin descontar IVA.
- Reporte diario informa la retención fija de siete días y la limpieza programada; no se presenta como parámetro editable porque esta versión no tiene un control persistente para cambiarla.
- Inventario abre el módulo operativo. Respaldos abre la sección de ventas donde están los controles reales de exportación e importación JSON.
- Información del sistema identifica el proyecto, el servicio administrativo y la versión del paquete sin afirmar que esté desplegada.
- El acceso al Centro de Configuración está limitado en la interfaz al administrador principal. Las reglas de Firebase y el Worker siguen siendo la autoridad para los datos.

### Estado de configuración en esta entrega

La navegación y las vistas informativas se integraron y pasaron la validación estática. No se añadieron interruptores decorativos ni opciones de configuración que no tengan persistencia real. Las pruebas del emulador, pruebas con cuentas reales y despliegue siguen pendientes.

## Revisión final de Administración y Configuración

- La matriz de roles distingue facultades del administrador principal, administrador de PDV y embajador; no presenta al administrador secundario como administrador global.
- La opción Respaldos aclara que la importación/exportación JSON actual opera sobre el modelo local del navegador y no restaura documentos de Firestore. Una exportación completa multi-PDV requiere un flujo administrativo del lado servidor.
- Validación estática ejecutada: 169 IDs HTML únicos, sintaxis del módulo HTML, Worker y pruebas correctas; comprobaciones de reglas e integración aprobadas.
- 24 pruebas de reglas están preparadas, pero no ejecutadas: en este entorno no están instalados `firebase-tools`, `firebase` ni `@firebase/rules-unit-testing`.
- No se desplegaron reglas, Hosting ni Worker y no se modificó ninguna APK.


## Revisión de seguridad adicional (cambio local, no desplegado)

- Los documentos `daily_reports` ahora son inmutables después de su creación (`allow update: if false`). Esto impide que el autor cambie `expiresAt` para extender la retención. La creación sigue limitada a un vencimiento posterior a `request.time` y no mayor de siete días.
- La regla no sustituye la limpieza programada: los documentos vencidos deben seguir siendo eliminados por el Worker.
- La auditoría obligatoria para cada edición/eliminación de ventas sigue pendiente. La interfaz registra auditoría en la transacción, pero las reglas actuales no prueban que exista un documento `sales_audit` correspondiente. No se declara resuelto en esta revisión.
- Las validaciones automatizadas de reglas deben volver a ejecutarse en el emulador antes de cualquier despliegue.

## Actualización · Venta de la competencia
- Se renovó el registro del cierre diario con selectores de marca, tamaño y unidades, más controles para sumar/restar.
- La tabla agrupa por marca y muestra tamaños con cantidades, total por marca y total general; permite editar y eliminar.
- Se añadió “Otra marca” para registrar fabricantes no incluidos en la lista.
- El reporte visual y el texto para WhatsApp muestran el detalle y el total de unidades de competencia.
- La competencia permanece separada de las ventas Hyundai, las metas, el inventario y los indicadores mensuales; se guarda dentro del reporte diario con la retención de 7 días ya configurada.

Validación estática ejecutada con `npm run validate`. No se publicó Firebase Hosting ni se ejecutaron pruebas en emulador en esta actualización.

## Catálogo permanente de marcas de competencia

- El catálogo global se guarda en Firestore en `competitor_brands` y se comparte entre todos los PDV.
- El administrador principal puede agregar marcas, retirarlas o reactivarlas desde Administración → Marcas de competencia.
- Las marcas retiradas (`active: false`) dejan de aparecer en nuevos registros; los reportes históricos conservan el nombre registrado.
- Al iniciar con un catálogo vacío, la aplicación registra Samsung, LG, Hisense, TCL, Challenger y Caixun.
- Los usuarios de PDV solo consultan y seleccionan las marcas activas. Las ventas de competencia siguen separadas de las ventas Hyundai y de las metas.

Después de publicar el Hosting, publica también las reglas Firestore incluidas en `firestore/firestore.rules`:

```bash
firebase deploy --only firestore:rules
```

## Diseño aprobado: Cierre del Día (8 dic 2026)
La propuesta móvil azul y blanca de Cierre del Día fue aprobada. La referencia está en `docs/designs/cierre-del-dia-aprobado-2026-12-08.png` y el alcance/reglas funcionales en `AVANCE-CIERRE-DEL-DIA-2026-12-08.md`. Es un diseño aprobado pendiente de integración funcional; no implica publicación.

## Integración visual móvil — Cierre del Día (8 dic 2026)
- Se aplicó a `#dailyReportPanel` una capa de estilos móvil azul/blanca basada en la referencia aprobada.
- En teléfonos, las cuatro tarjetas de categorías se organizan en dos columnas; los indicadores de meta pasan a dos columnas y los controles de competencia y acciones de reporte tienen áreas táctiles más amplias.
- Se conserva la lógica existente de cálculo, generación/guardado del reporte, compartir por WhatsApp y separación de ventas de competencia.
- La referencia visual aprobada se conserva en `docs/designs/cierre-del-dia-aprobado-2026-12-08.png`.
- Validación estática ejecutada después del cambio: 183 IDs únicos y sintaxis correcta. No se ejecutaron pruebas de Firebase Emulator ni pruebas en dispositivo; no se publicó Hosting, reglas ni Worker.

## Ventas del Equipo — panel móvil (8 dic 2026)
- Se añadió una subsección de navegación independiente para Ventas del Equipo.
- Incluye KPIs de total vendido, unidades, embajadores y registros.
- Permite filtrar por PDV y rango de fechas y agrupar por embajador, categoría o PDV.
- Los resultados se muestran en tarjetas móviles y los filtros no modifican datos.
- Excluye cargas directas administrativas del detalle de ventas para evitar duplicación.
- Validación estática: `npm run validate` pasó con 189 IDs HTML únicos.
- Pendiente: pruebas en Firebase Emulator y Android, especialmente autorización de PDV por rol. No se desplegó.

## Avance 8 dic 2026 — detalle de embajador
En Ventas del Equipo, tocar un embajador abre un detalle con totales, unidades, resumen por categoría e historial individual, manteniendo filtros activos. Editar/eliminar respetan propietario o administrador y excluyen cargas administrativas protegidas. Ver `AVANCE-DETALLE-EMBAJADOR-2026-12-08.md`.

## Informe de inventario por PDV (8 dic 2026)
- En Inventario → Consultar existencias se agregó un informe por PDV con rango de fechas para entradas/salidas.
- El informe consulta movimientos autorizados en bloques de 500 y los cruza con las existencias actuales.
- Muestra resumen por PDV y detalle por referencia, incluyendo referencias agotadas.
- Exporta tres hojas Excel: Filtros, Resumen por PDV y Detalle referencias.
- El saldo mostrado es el actual; las entradas y salidas corresponden al periodo seleccionado. Ver `AVANCE-INFORME-INVENTARIO-POR-PDV-2026-12-08.md`.
- Validación estática aprobada; no se ejecutó Emulator ni se desplegó.


## Panel visual de existencias (8 dic 2026)
- Se agregó un tablero en Inventario → Consultar existencias con referencias, unidades actuales, agotados y pocas unidades.
- El umbral de pocas unidades se puede ajustar en pantalla (por defecto 3 unidades); solo cambia la clasificación visual, no modifica existencias.
- Filtros rápidos: todos, agotados, pocas unidades y disponibles. Conserva los filtros de categoría/búsqueda y la paginación de 10 referencias.
- El tablero usa únicamente el inventario que ya entrega la consulta limitada por PDV y permisos.
- Validación estática: `npm run validate`. Pendiente Emulator, prueba en Android y despliegue.

## Comparativo de inventario por PDV y categoría (8 dic 2026)
- El panel de existencias ahora compara cada PDV por categoría con referencias, unidades actuales, agotados y pocas unidades.
- Respeta el alcance de `inventoryItems` entregado por la consulta Firestore según PDV y permisos. El filtro de categoría y el umbral visual se aplican al comparativo.
- Las cifras representan saldos actuales, no un corte histórico.


## Exportación de existencias actuales (08-12-2026)

El panel de inventario permite descargar Excel con filtros, resumen por PDV/categoría, alertas de stock agotado o bajo y detalle de existencias actuales. La exportación es de consulta y no altera el inventario.


## Tablero visual de metas por categoría (8 dic 2026)
- Se rediseñaron las cuatro categorías como tarjetas móviles con avance porcentual, meta mensual editable según rol, ventas acumuladas, barra de progreso, proyección al cierre y venta diaria necesaria.
- Se incorporó un semáforo de ritmo: meta alcanzada, vas al ritmo, necesitas acelerar o define la meta. La clasificación compara la proyección lineal con la meta del mes y no altera los cálculos de ventas.
- Se mantienen los hitos 80%, 90%, 100% y 111% por categoría.
- Las cifras de la vista previa son ilustrativas; la aplicación calcula los valores reales con los datos del mes y PDV autorizado.
- Validación estática aprobada con `npm run validate`; pendiente Emulator, prueba en Android y despliegue.

## Cierre diario unificado por PDV (8 de diciembre de 2026)
- El reporte diario ahora exige un PDV concreto y filtra ventas por fecha + `pdvId`, evitando mezclar tiendas en el cierre.
- La carga directa manual conserva compatibilidad con el ID histórico de Éxito Las Flores; los demás PDV usan IDs propios.
- Los importes manuales se suman una sola vez al importe de su categoría y al total diario. No agregan unidades ni se atribuyen a un embajador.
- Competencia permanece separada de los indicadores Hyundai.
- Validación estática aprobada con comprobaciones nuevas; falta ejecutar Firebase Emulator y probar en dispositivo antes de publicar.


## Cambio del 10 de diciembre — carga directa por rol

El administrador principal conserva el acceso global a la carga directa. Los administradores de PDV (`pdv_admin`) pueden utilizarla únicamente en los PDV activos asignados a su perfil. Los embajadores no ven el panel y las reglas Firestore bloquean también las escrituras directas fuera de esos permisos.
