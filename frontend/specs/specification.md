# Especificación SSD — contrato API de filtros, alertas y comparativa B2B/B2C

**Fuente:** `/docs` (OpenAPI local, consultado el 2026-11-30), contrastado con las rutas de `backend/app/routes.py`. Las fechas usan formato `YYYY-MM-DD` (`date`); los filtros por fecha en movimientos, resumen, categorías y alertas son inclusivos. Los parámetros inválidos generan `422`.

## Funcionalidad 1 — Filtro por rango de fechas

### Contrato

- `GET /api/metrics`
  - Query opcionales: `start_date`, `end_date` (`date`); `category` (`suppliers|sales|operational|administrative|others`); `operation_type` (`income|outcome`).
  - Respuesta `200`: array ordenado cronológicamente de `{create_date, amount, operation_type, category, business_type}`.
- `GET /api/metrics/facets`
  - Sin query params.
  - Respuesta `200`: `{operation_types, business_types, categories, min_date, max_date}`. `min_date` y `max_date` son fechas del dataset completo; no dependen de filtros.

### Desajuste y resolución propuesta

El PM pide filtrar “todos los datos” del dashboard. `/api/metrics` admite ambas fechas y el frontend actual obtiene los movimientos de este endpoint mediante un `fetch` inline en `frontend/src/App.tsx`; la UI calcula KPI y agregaciones localmente. **Propuesta:** especificar que las fechas se envían a `/api/metrics` y que `facets.min_date`/`max_date` son únicamente los extremos globales disponibles, no extremos de la consulta filtrada.

## Funcionalidad 2 — Alertas de anomalías

### Contrato

- `GET /api/metrics/alerts`
  - Query: `threshold` número opcional (default `0.3`, mínimo `0`, sin máximo declarado); `group_by` (`day|week|month`, default `month`); `start_date`, `end_date` (`date`, opcionales); `business_type` (`B2B|B2C`, opcional).
  - Respuesta `200`: array de `{period, outcome_total, baseline_average, increase_ratio}`.
  - El cálculo actual marca alerta cuando `increase_ratio > threshold`.

### Desajuste y resolución propuesta

El PM describe `baseline_average` como media móvil de los **3 períodos anteriores** y fija el umbral en `0.01–1.0`. La API calcula la media de **todos los períodos anteriores disponibles** (no una ventana móvil de tres) y OpenAPI solo restringe el mínimo a `0`, sin máximo. Además `increase_ratio` es ratio decimal, no porcentaje. **Propuesta:** no llamar “media móvil de 3 períodos” al campo actual; describirlo como media acumulada histórica, reflejar el límite API `threshold >= 0` y presentar `increase_ratio × 100` si se expresa como porcentaje. Si se exige semántica de tres períodos y rango `0.01–1.0`, requiere ajustar el contrato/backend antes de implementar.

## Funcionalidad 3 — Comparativa de ingresos B2B/B2C

### Contrato

- `GET /api/metrics/categories/top`
  - Query: `operation_type` (`income|outcome`, default `outcome`); `limit` entero 1–20 (default `5`); `start_date`, `end_date` (`date`, opcionales); `business_type` (`B2B|B2C`, opcional).
  - Respuesta `200`: array de `{category, operation_type, total_amount}`.
- `GET /api/metrics/summary`
  - Query: `group_by` (`day|week|month`, default `month`); `start_date`, `end_date` (`date`, opcionales); `category`, `operation_type`, `business_type` opcionales, con enums indicados arriba.
  - Respuesta `200`: array de `{period, income, outcome, net}`.
- `GET /api/metrics/facets`
  - Respuesta y campos según funcionalidad 1; `business_types` y `categories` son listas globales disponibles.

### Desajuste y resolución propuesta

El PM pide que cada categoría incluya porcentaje sobre el ingreso total del grupo. `categories/top` devuelve `total_amount`, pero no devuelve total de grupo ni porcentaje; `facets.categories` es global y no segmenta categorías por negocio. **Propuesta:** obtener por separado cada grupo mediante `business_type=B2B` y `business_type=B2C`; calcular el denominador con `summary` (sumando `income` en el mismo intervalo, con `operation_type=income`) y expresar el porcentaje a partir de ese total. Las rutas `/api/metrics/b2b` y `/api/metrics/b2c` también existen, pero devuelven movimientos sin agregación y no aportan campos porcentuales.

## Referencia al patrón frontend

El dashboard actual realiza `fetch` a `/api/metrics` desde `frontend/src/App.tsx`, sin cliente API central, y deriva KPI/gráficos en cliente. No hay llamadas actuales verificadas a facets, alerts, summary o categories/top. La convención del repo recomienda centralizar nuevas llamadas en `frontend/src/lib/api.ts`; aquí se registra únicamente como referencia de consumo, no como diseño de implementación.

## Verificación

Se consultó `/docs` con el backend local en marcha y se contrastaron parámetros y schemas con `backend/app/routes.py`. Esta especificación registra el contrato observado; no implica cambios de API, código o pruebas.
