# Especificación de componentes — filtros, alertas y comparativa B2B/B2C

Este documento describe contratos de componentes para las tres funcionalidades del dashboard. Los props de datos y consultas reutilizan los tipos de `api-types.ts` y `param-types.ts`. Las interfaces de API reflejan los campos reales del backend; no se deben renombrar ni atribuirles semánticas que la API no ofrece.

## Tipos compartidos

- `FacetsResponse`: facetas globales, incluidos `min_date` y `max_date` en formato `YYYY-MM-DD` y listas globales `business_types`/`categories`.
- `AlertEntry` / `AlertsResponse`: `period`, `outcome_total`, `baseline_average`, `increase_ratio`; respuesta es un array que puede estar vacío.
- `CategoryEntry` / `TopCategoriesResponse`: `category`, `operation_type`, `total_amount`; respuesta es un array con hasta el `limit` solicitado.
- `DateRangeFilter`: `start_date?` y `end_date?`, strings `YYYY-MM-DD`.
- `AlertsParams`: `threshold?` numérico y filtro de fechas.
- `TopCategoriesParams`: `operation_type?`, `limit?` y filtro de fechas.

## 1. Filtro de rango de fechas

### `DateRangeFilter`

| Prop | Tipo | Requerido | Significado |
|---|---|---:|---|
| `start_date` | `string` (`YYYY-MM-DD`) | No | Fecha inicial inclusiva enviada como query param `start_date`; ausente si no hay límite inferior. |
| `end_date` | `string` (`YYYY-MM-DD`) | No | Fecha final inclusiva enviada como query param `end_date`; ausente si no hay límite superior. |

### Datos de rango disponibles

Las facetas se reciben como `FacetsResponse`. El consumidor utiliza `min_date` y `max_date` como rango del dataset completo, no como límites del filtro activo. El contrato API no ofrece facets segmentadas por rango.

### Alineación con API

`GET /api/metrics` admite `start_date` y `end_date` opcionales y devuelve movimientos `FinancialMovement[]`. `GET /api/metrics/facets` no acepta parámetros y devuelve `FacetsResponse`. El frontend puede pasar las fechas como `DateRangeFilter`; no convertir las fechas a timestamps ni omitir el formato de fecha.

## 2. Tabla de alertas de anomalías

### `AlertsParams`

| Prop | Tipo | Requerido | Significado |
|---|---|---:|---|
| `threshold` | `number` | No | Ratio decimal; backend default `0.3`, mínimo `0` y sin máximo declarado. |
| `start_date` | `string` (`YYYY-MM-DD`) | No | Inicio inclusivo del rango; heredado de `DateRangeFilter`. |
| `end_date` | `string` (`YYYY-MM-DD`) | No | Fin inclusivo del rango; heredado de `DateRangeFilter`. |

### `AlertEntry`

| Prop | Tipo | Significado en componente |
|---|---|---|
| `period` | `string` | Período reportado por API. El formato depende de agrupación: día `YYYY-MM-DD`, semana ISO `YYYY-Www`, mes `YYYY-MM`. |
| `outcome_total` | `number` | Total de gasto (`outcome`) registrado en el período. |
| `baseline_average` | `number` | Media de outcome de todos los períodos previos disponibles según implementación actual; no es una media móvil fija de 3 períodos. |
| `increase_ratio` | `number` | Ratio decimal de aumento. Multiplicar por 100 solo al mostrarlo como porcentaje; `0.3` equivale a `30%`. |

El resultado de consulta es `AlertsResponse` (`AlertEntry[]`); array vacío representa cero alertas y no un objeto de error.

### Desajuste del brief

El brief pide media móvil de tres períodos y umbral entre `0.01` y `1.0`. El API actual promedia todos los períodos anteriores disponibles y valida solo `threshold >= 0`. Los tipos existentes reflejan el contrato real. Si producto confirma la semántica móvil o un máximo/mínimo distinto, actualizar primero el contrato API y estos tipos; el componente no debe inferir ni inventar esos valores.

## 3. Vista comparativa B2B vs B2C

### `TopCategoriesParams`

| Prop | Tipo | Requerido | Significado |
|---|---|---:|---|
| `operation_type` | `"income" \| "outcome"` | No | Tipo de operación; comparación de ingresos requiere `income`. Default API: `outcome`. |
| `limit` | `number` | No | Límite entero de resultados, 1–20; para top cinco usar `5`. Default API: `5`. |
| `start_date` | `string` (`YYYY-MM-DD`) | No | Inicio inclusivo del rango; heredado de `DateRangeFilter`. |
| `end_date` | `string` (`YYYY-MM-DD`) | No | Fin inclusivo del rango; heredado de `DateRangeFilter`. |

`TopCategoriesParams` no tipa `business_type`: el archivo de tipos de fase 2 no lo incluye aunque el endpoint sí lo admite. **Ajuste requerido para alinear props/tipos:** añadir a `TopCategoriesParams` el campo opcional `business_type?: "B2B" | "B2C"`, con JSDoc que indique que segmenta la consulta por línea de negocio. El componente debe emitir una consulta por cada valor de negocio.

### `CategoryEntry`

| Prop | Tipo | Significado en componente |
|---|---|---|
| `category` | `"suppliers" \| "sales" \| "operational" \| "administrative" \| "others"` | Identificador/nombre de categoría según enum de API. |
| `operation_type` | `"income" \| "outcome"` | Tipo de operación del agregado; para esta vista se espera `income`. |
| `total_amount` | `number` | Importe total de la categoría devuelto por API. |

La respuesta de categorías es `TopCategoriesResponse` (`CategoryEntry[]`). `FacetsResponse.categories` es catálogo global; no representa categorías disponibles de manera distinta por cada grupo.

### Desajuste: porcentaje del total del grupo

El PM pide un porcentaje por categoría, pero `CategoryEntry` solo contiene `total_amount`; `categories/top` no devuelve porcentaje ni total global del grupo. Para proporcionar el porcentaje, el dato debe componerse con el total de ingresos de cada grupo consultado con el mismo intervalo, por ejemplo mediante `/api/metrics/summary` filtrado a `operation_type=income` y `business_type=B2B|B2C`. Ese resumen tiene respuesta `{period, income, outcome, net}[]`; no se debe interpretar `net` como ingreso. El porcentaje no forma parte de `CategoryEntry` y no se debe añadir a ese tipo como si fuese campo API.

## Dependencias de datos resumidas

| Funcionalidad | Tipos | Endpoints y query relevantes |
|---|---|---|
| Filtro de fechas | `DateRangeFilter`, `FacetsResponse` | `/api/metrics?start_date&end_date`; `/api/metrics/facets` |
| Alertas | `AlertsParams`, `AlertsResponse` | `/api/metrics/alerts?threshold&start_date&end_date` (el backend también admite `group_by` y `business_type`) |
| Comparativa | `TopCategoriesParams`, `TopCategoriesResponse`, `FacetsResponse` | `/api/metrics/categories/top?operation_type=income&limit=5&business_type=B2B|B2C&start_date&end_date`; `/api/metrics/summary` para total de ingresos por grupo |

Nota: esta es una especificación de props y tipos, no introduce componentes de código ni cambia los archivos de tipos de la fase 2.
