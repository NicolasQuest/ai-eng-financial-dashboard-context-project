# Convenciones de nombres para rutas API

## Alcance

Aplica a rutas nuevas o modificadas bajo `/api/metrics`.

## Justificación

Una estructura de nombres coherente facilita descubrir y consumir la API. La fase de verificación identificó diferencias entre rutas descriptivas como `/facets` y `/categories/top`, y rutas específicas como `/b2b` y `/b2c`.

## Guía específica del proyecto

- Nombrar las rutas nuevas con sustantivos descriptivos y seguir, cuando corresponda, el patrón `/api/metrics/<recurso-plural>[/<subrecurso>]`.
- Antes de crear una ruta para un valor de filtro, comprobar si ese comportamiento corresponde a un parámetro de consulta de un endpoint existente.
- No renombrar ni eliminar `/api/metrics/b2b` o `/api/metrics/b2c` sin comprobar consumidores, pruebas y documentación. Si se reemplazan por un filtro como `business_type`, documentar el cambio de contrato.
- Añadir o actualizar pruebas y ejemplos de API para cada ruta nueva o modificada.
