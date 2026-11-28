# Paginación de endpoints de lista

## Alcance

Aplica a endpoints de la API que devuelven colecciones de movimientos u otros resultados que puedan crecer con el dataset.

## Justificación

Los endpoints que devuelven listas completas no limitan el tamaño de las respuestas. El dataset actual es pequeño, pero esa suposición no debería convertirse en una limitación silenciosa.

## Guía específica del proyecto

- Al crear o modificar un endpoint que devuelve una lista, evaluar y, cuando corresponda, implementar paginación mediante `limit` y `offset`.
- Aplicar la paginación después de los filtros y el ordenamiento para que las páginas sean coherentes.
- Validar los parámetros con límites explícitos; por ejemplo, impedir valores negativos y establecer un máximo razonable para `limit`.
- Documentar los parámetros y la semántica de paginación en `API.md`.
- Añadir pruebas para la primera página, páginas posteriores, resultados vacíos y valores inválidos.
- No cambiar silenciosamente la respuesta de endpoints existentes: coordinar los cambios de contrato con sus consumidores y documentación.
