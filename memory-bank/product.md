# Producto y alcance

## Resumen

Financial Metrics Dashboard es una aplicación web para visualizar indicadores financieros. La interfaz presenta KPI (ingresos, gastos, beneficio y margen) y gráficos mensuales de ingresos/gastos y porcentaje de beneficio. La descripción coincide con `README.md` y `frontend/src/App.tsx`, `frontend/src/components/dashboard/kpi-row.tsx` y los componentes de gráficos.

## Datos y capacidades verificables

- La API genera 360 movimientos financieros simulados (30 por mes) con `generate_mock_movements(seed=42)`; no hay integración con una fuente contable real (`backend/app/routes.py`, `backend/tests/test_routes.py::test_generate_mock_movements_returns_full_year_sorted_data`).
- Los movimientos incluyen fecha, importe, tipo de operación, categoría y tipo de negocio B2B/B2C.
- La API permite consultar movimientos filtrados, facetas, resúmenes agrupados, categorías principales, comparación de períodos y alertas de aumento de gastos. La implementación está en `backend/app/routes.py`; los tests de `backend/tests/test_routes.py` cubren respuestas y filtros principales.
- La UI actual obtiene `GET /api/metrics`, calcula KPI y agregados mensuales en el navegador (`frontend/src/App.tsx`, `frontend/src/lib/financial-utils.ts`).

## Límites

Los datos son ficticios y se recrean en memoria. No se observan autenticación, persistencia, ingestión de datos reales ni controles de filtros interactivos conectados a la API. No se debe describir el panel como herramienta de contabilidad ni tomar sus resultados como asesoramiento financiero.
