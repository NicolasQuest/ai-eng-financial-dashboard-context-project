# Estado actual

Revisión basada en el código y pruebas del repositorio el 28-11-26. No implica que los comandos de build/test se hayan ejecutado en esta revisión.

## Funciona según implementación y cobertura existente

- Backend FastAPI con health check, generación determinista de movimientos, filtros por fecha/categoría/tipo, facetas, resumen por período, top categorías, comparación, alertas y endpoints B2B/B2C (`backend/app/routes.py`). `backend/tests/test_routes.py` contiene pruebas para health, cantidad/orden de datos, filtros y respuestas de esas rutas.
- Frontend React monta un dashboard con estado de carga/error, cálculo de KPI y gráficos mensuales. Las funciones de cálculo y formato tienen pruebas unitarias (`frontend/src/App.tsx`, `frontend/src/lib/financial-utils.ts`, `frontend/src/lib/financial-utils.test.ts`).
- Compose y proxy de desarrollo están configurados en `docker-compose.yml` y `frontend/vite.config.ts`.

## Gaps conocidos a partir de la inspección

- El dashboard visible consume solo `/api/metrics`; los otros endpoints del backend no aparecen conectados a la UI en el flujo inspeccionado.
- El texto del encabezado de la UI dice `2024 - Full Year` (`frontend/src/App.tsx`), pero las fechas generadas dependen del año actual mediante `_year_for_month` en `backend/app/routes.py`. El rótulo puede quedar desactualizado y no refleja necesariamente el período servido.
- `frontend/src/App.tsx` conserva un `fetch` inline aunque `.agents/rules/frontend-api-client.md` define un cliente API central para llamadas nuevas/modificadas; no existe `frontend/src/lib/api.ts` en el inventario inspeccionado.
- Los datos son simulados y no persistentes. No se observaron autenticación ni integración de datos reales.
- La generación usa el generador aleatorio global de Python con `random.seed`; conviene evitar asumir que esta función es aislada/concurrente sin revisar su comportamiento.

## Prioridades sugeridas

1. Si se amplían llamadas HTTP, crear/usar `frontend/src/lib/api.ts` con tipos y errores comunes, siguiendo `.agents/rules/frontend-api-client.md`; añadir pruebas del cliente.
2. Alinear el período mostrado por la UI con las fechas reales recibidas o hacer el rótulo explícitamente configurable.
3. Decidir si el alcance es un dashboard de demostración con datos mock o si requiere persistencia/fuente real; documentar cualquier cambio de alcance.
4. Ejecutar build, lint y suites frontend/backend en CI o antes de integrar cambios; registrar resultados concretos cuando se verifiquen.
