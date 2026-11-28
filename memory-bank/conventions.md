# Convenciones y decisiones

## Instrucciones vigentes

- `AGENTS.md` requiere revisar `./.agents/rules` y `./memory-bank` antes de actuar, y consultar `./.agents/skills` si existe.
- API frontend: las llamadas nuevas o modificadas desde `frontend/src/` deben pasar por `frontend/src/lib/api.ts`, exponer funciones tipadas por endpoint y centralizar URL base y errores. Añadir/actualizar pruebas del cliente. Esta prescripción está en `.agents/rules/frontend-api-client.md`; la llamada inline actual de App es una excepción heredada/gap, no un patrón recomendado.
- Documentación de API, nombres, paginación, arquitectura, pruebas de integración, pre-commit y calidad Python se detallan en `.agents/rules/`. Leer la regla aplicable al tocar esa área.

## Prácticas derivadas de la estructura actual

- Mantener los cálculos financieros en utilidades testeables y no acoplarlos al render: `frontend/src/lib/financial-utils.ts` y `frontend/src/lib/financial-utils.test.ts`.
- Tipar los datos compartidos del dashboard en `frontend/src/lib/financial-types.ts`; conservar alineación con los modelos Pydantic y respuestas de `backend/app/routes.py`.
- Las pruebas de API están en `backend/tests/`; las unitarias frontend usan Vitest junto al código probado.
- Usar el proxy Vite `/api` en desarrollo por defecto; configurar `VITE_API_BASE_URL` solo al necesitar un origen distinto.

## Decisiones no documentadas

No se encontró evidencia de una decisión formal sobre base de datos, autenticación, despliegue productivo, formato de moneda configurable o estrategia de versionado de API. No asumir esas decisiones; proponerlas y registrarlas cuando se acuerden.
