# Especificación API — filtros, alertas y comparativa B2B/B2C

Contratos verificados contra `/docs` (OpenAPI local) y contrastados con `backend/app/routes.py`. Los tipos TypeScript se refieren a `api-types.ts` y `param-types.ts`. Los ejemplos de salida de UI de esta especificación son ilustrativos; describen estados que la interfaz debe comunicar, no cambios implementados.

## 1. Filtro de rango de fechas

### Endpoints y tipos

| Uso | Endpoint | Parámetros | Respuesta |
|---|---|---|---|
| Movimientos filtrados del dashboard | `GET /api/metrics` | `DateRangeFilter` (`start_date`, `end_date`) | Array de `FinancialMovement` (tipo existente en `frontend/src/lib/financial-types.ts`) |
| Rango global y facetas | `GET /api/metrics/facets` | Sin parámetros | `FacetsResponse` |

`DateRangeFilter.start_date` y `end_date` son strings opcionales `YYYY-MM-DD`, ambos inclusivos. Si se omite un campo, ese lado queda sin límite; por tanto, un único input se especifica como un filtro unilateral: solo `start_date` limita desde esa fecha en adelante, y solo `end_date` limita hasta esa fecha. No es necesario completar ni inferir el otro extremo. `/api/metrics` también acepta `category` (`suppliers|sales|operational|administrative|others`) y `operation_type` (`income|outcome`), pero no forman parte del filtro solicitado. `FacetsResponse.min_date` y `max_date` usan `YYYY-MM-DD` y refieren al dataset completo; las facetas no aceptan parámetros de query.

### Casos límite y salida de UI esperada

1. **Sin fechas:** `GET /api/metrics` sin `start_date`/`end_date`; se reciben todos los movimientos disponibles. La referencia de rango sigue indicando `min_date`–`max_date` global.
   - UI: “Mostrando todos los datos · Rango disponible: 2025-01-03 – 2025-12-28”. (Fechas solo ilustrativas.)
2. **Un solo input de fecha:** se envía únicamente `start_date=2025-06-01` (o, equivalentemente, únicamente `end_date=2025-06-30`); el límite omitido no se añade a la query y el filtro queda abierto por ese lado.
   - UI: “Desde 2025-06-01 · Sin fecha de fin” (o “Sin fecha de inicio · Hasta 2025-06-30”); los datos reflejan el límite unilateral inclusivo.
3. **Rango válido sin movimientos:** se envía un rango con formato correcto, pero no hay movimientos coincidentes; API responde `200` con `[]`.
   - UI: “No hay datos para el rango seleccionado (2026-01-01 – 2026-01-31)”. No tratarlo como error de red.
4. **Fecha malformada:** por ejemplo `start_date=2026-13-40`; FastAPI responde `422` por validación.
   - UI: “No se pudo aplicar el rango de fechas. Comprueba que las fechas sean válidas.”

## 2. Alertas de anomalías

### Endpoint y tipos

- `GET /api/metrics/alerts` → `AlertsResponse` (`AlertEntry[]`).
- Parámetros modelados por `AlertsParams`: `threshold?: number`, `start_date?: string`, `end_date?: string`.
- El endpoint admite además `group_by?: "day" | "week" | "month"` (default `month`) y `business_type?: "B2B" | "B2C"`. Fechas son inclusivas y `YYYY-MM-DD`.
- `threshold` es ratio decimal, default `0.3`, mínimo `0`, sin máximo declarado. API devuelve cada alerta como `{period, outcome_total, baseline_average, increase_ratio}`. `increase_ratio` es ratio (por ejemplo `0.3` = 30%); `period` se formatea según agrupación.

**Desajuste del brief:** el PM pide media móvil de tres períodos y threshold `0.01–1.0`; la API promedia todos los períodos anteriores disponibles y solo declara `threshold >= 0`. No presentar `baseline_average` como media móvil de 3 períodos. La API compara estrictamente `increase_ratio > threshold`.

### Casos límite y salida de UI esperada

1. **Ninguna alerta:** consulta válida devuelve `[]` para el umbral y rango elegidos.
   - UI: conservar la sección y mostrar “No se detectaron anomalías para este umbral y período”.
2. **Primer período sin baseline:** no hay períodos históricos previos; el cálculo no genera alerta para ese punto.
   - UI: no mostrar una fila ficticia ni dividir por baseline cero; renderizar solo las alertas devueltas por API.
3. **Threshold fuera del rango sugerido por el brief, pero válido para el contrato** (por ejemplo `0`): OpenAPI lo acepta porque el mínimo es `0` y no fija máximo. La igualdad al threshold no alerta porque la comparación es estricta.
   - UI: si se envía `threshold=0`, representar el resultado de la API sin asumir la validación `0.01–1.0` hasta que el contrato se acuerde.

## 3. Comparativa de ingresos B2B vs B2C

### Endpoints y tipos

| Uso | Endpoint | Parámetros | Respuesta |
|---|---|---|---|
| Top categorías por grupo | `GET /api/metrics/categories/top` | `TopCategoriesParams` (incluye `business_type`: `B2B` o `B2C`) | `TopCategoriesResponse` (`CategoryEntry[]`) |
| Total/series de ingresos por grupo | `GET /api/metrics/summary` | `group_by`, `operation_type`, fechas y `business_type` | Array `{period, income, outcome, net}` |
| Catálogo de valores | `GET /api/metrics/facets` | Sin parámetros | `FacetsResponse` |

`TopCategoriesParams.operation_type` acepta `income|outcome` (default `outcome`); para esta comparación enviar `income`. `limit` es entero `1–20` (default `5`); para top cinco enviar `5`. `business_type` es opcional, valor `B2B` o `B2C`. Las fechas opcionales `start_date`/`end_date` son inclusivas y `YYYY-MM-DD`. `summary.group_by` acepta `day|week|month` (default `month`); operation type y business type usan los enums anteriores. `FacetsResponse.categories` y `business_types` son listas globales, no facetas por grupo.

`CategoryEntry` incluye solamente `category`, `operation_type`, `total_amount`. La API no proporciona porcentaje ni total de ingresos del grupo en `categories/top`. Para presentar porcentaje, debe obtenerse el total de ingresos del grupo con `summary` o movimientos filtrados y calcular `total_amount / group_income`; el total es cero implica porcentaje no definido. No usar `net` como total de ingresos.

### Casos límite y salida de UI esperada

1. **Un grupo sin ingresos/categorías:** `categories/top` devuelve `[]` y el total calculado desde summary es `0`.
   - UI: la tabla de ese grupo muestra “Sin categorías de ingreso para el período”; el porcentaje no aparece como `NaN`/`Infinity` (si se muestra una fila, indicar “—”). El otro grupo se muestra normalmente si tiene datos.
2. **Menos de cinco categorías:** API retorna solo las categorías existentes, sin rellenar hasta cinco.
   - UI: tabla con las filas recibidas; no crear categorías con importe cero.
3. **Intervalo con valores válidos pero sin movimientos para ambos grupos:** top categories devuelve dos arrays vacíos y summary devuelve arrays vacíos.
   - UI: ambas tablas indican “Sin datos para el período”; el comparativo señala “Sin ingresos para comparar” en vez de representar valores engañosos.

## Referencias de tipos

- `api-types.ts`: `FacetsResponse`, `AlertEntry`, `AlertsResponse`, `CategoryEntry`, `TopCategoriesResponse`.
- `param-types.ts`: `DateRangeFilter`, `AlertsParams`, `TopCategoriesParams`.
- Respuesta de movimientos existente: `FinancialMovement` en `frontend/src/lib/financial-types.ts`.

## Verificación y alcance

Las rutas y restricciones listadas corresponden al OpenAPI de FastAPI expuesto en `/docs`, verificado localmente. El dashboard actual usa un `fetch` inline de `/api/metrics` en `frontend/src/App.tsx`; no se encontraron consumos frontend existentes de alerts, facets, summary o categories/top. Las salidas de UI arriba son ejemplos de estados límite, no evidencia de funcionalidad ya implementada.
