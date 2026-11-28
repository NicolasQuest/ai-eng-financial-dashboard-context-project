# Capa de cliente API en el frontend

## Alcance

Aplica a llamadas HTTP nuevas o modificadas desde `frontend/src/`, incluyendo componentes y hooks que consuman la API del backend.

## Justificación

`App.tsx` resuelve su única llamada de red con un `fetch` inline a `/api/metrics`. No hay un módulo cliente en `frontend/src/lib/` (que hoy solo tiene `financial-types.ts`, `financial-utils.ts`, `mock-data.ts` y `utils.ts`), por lo que cualquier URL base, manejo de errores o configuración de request queda acoplado al componente que la usa.

## Guía específica del proyecto

- Al agregar o modificar una llamada a la API, hacerlo a través de `frontend/src/lib/api.ts` (crearlo si no existe), no con `fetch` directo en el componente.
- Exponer funciones tipadas por endpoint (por ejemplo `getMetrics()`, `getMetricsSummary(params)`), devolviendo los tipos de `financial-types.ts`.
- Centralizar en ese módulo la resolución de `API_BASE_URL` y el manejo común de errores de red; no repetir esa lógica en cada componente.
- Mantener los componentes enfocados en presentación: reciben datos o llaman a funciones del cliente, no arman URLs ni parsean `Response` directamente.
- Si una tarea toca `App.tsx` u otro componente con `fetch` inline existente, migrar esa llamada puntual al cliente como parte del mismo cambio, sin extender el refactor a lo que no se está tocando.
- Actualizar o agregar pruebas junto con cualquier función nueva del cliente.
