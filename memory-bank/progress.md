# Progreso

## Actualización: fix de CORS y readiness check

### Skills aplicadas

- `security-best-practices`: consultada para aplicar la guía FastAPI `FASTAPI-CORS-001` al cambio SEC-002.
- `pr-readiness-check`: sus criterios se aplicaron manualmente al cambio real. La skill local existe en `.agents/skills/pr-readiness-check/SKILL.md`.

### Cambios verificados

- `backend/app/main.py`: CORS permite únicamente `http://localhost:5173` y `http://127.0.0.1:5173`; credenciales desactivadas, métodos limitados a GET y encabezados explícitos.
- `memory-bank/security-best-practices.md`: SEC-002 marcado como resuelto; se deja anotada la cobertura CORS pendiente.
- `memory-bank/pr-readiness-check-validation.md`: registra el resultado del readiness check sobre el cambio real.
- Pendiente: agregar pruebas para ambos orígenes permitidos y el rechazo de un origen no permitido en `backend/tests/`.
- Validación automática: Ruff no se ejecutó; no registrar el lint como aprobado.

### Skills del ecosistema elegido

- Se eligió `security-best-practices` porque el cambio aborda una configuración de seguridad del backend FastAPI y la skill incluye una referencia específica para CORS.
- No se aplicaron skills de React/Vercel ni de diseño frontend: el cambio no modifica frontend ni interfaz.
- La skill `pr-readiness-check` se creó para este repositorio con el formato local `.agents/skills/`; documenta convenciones y validaciones del proyecto. La nota de validación concreta está en `pr-readiness-check-validation.md`.

## Actualización: accesibilidad y carga diferida del dashboard

### Cambios aplicados

- `frontend/src/App.tsx`: agregado enlace para saltar al contenido principal, destino `main` con `id` y foco programático, `role="alert"` al error y carga diferida de los dos gráficos con `lazy`/`Suspense` y fallback visual.
- `frontend/src/components/dashboard/dashboard-header.tsx`: icono decorativo marcado con `aria-hidden="true"`.
- `frontend/src/components/dashboard/kpi-card.tsx`: icono KPI decorativo marcado con `aria-hidden="true"`.
- `frontend/index.html`: idioma del documento cambiado a español (`lang="es"`) y título actualizado a “Panel de métricas financieras”.

### Validaciones

- Revalidación ejecutada desde `frontend/` tras actualizar `lucide-react` a la versión 1.85: `npm run lint` pasó; `npm run test` pasó (1 archivo, 5 pruebas); `npm run build` pasó (TypeScript y Vite 8.0.8, 2768 módulos transformados).
- La salida del build confirma chunks separados para `income-outcome-chart`, `profit-percent-chart` y `LineChart`, verificando la carga diferida de los gráficos.
- Los comandos npm muestran advertencias sobre entradas de configuración de registry desconocidas; no impidieron las validaciones.

### Alcance excluido

- No se migró el `fetch` de `App.tsx` a `frontend/src/lib/api.ts`.
- No se localizó toda la UI ni se modificó `frontend/src/lib/financial-utils.ts`, según el alcance solicitado.