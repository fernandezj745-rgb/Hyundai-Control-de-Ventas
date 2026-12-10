# Avance: exportación de existencias actuales

Se agregó al panel de inventario un botón para descargar un libro Excel con cuatro hojas:

- Filtros: PDV consultado, categoría, umbral de alerta, totales y fecha de generación.
- Resumen PDV categoría: referencias, unidades, agotadas y pocas unidades por tienda y categoría.
- Alertas agotados y bajos: referencias que requieren revisión.
- Existencias actuales: detalle de PDV, ciudad, categoría, referencia, PLU, EAN, unidades y estado.

La exportación utiliza únicamente `inventoryItems`, que ya está cargado por la consulta de inventario con el alcance de PDV autorizado para el usuario. No crea movimientos ni modifica existencias. El filtro de categoría se respeta y el umbral configurable define el estado de alerta.

Validación realizada: comprobación estática de HTML/JavaScript y aserciones del validador del proyecto. No se ha probado con Firebase Emulator, datos reales ni dispositivo Android.
