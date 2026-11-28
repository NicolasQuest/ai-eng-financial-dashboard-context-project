# Arquitectura y stack

## Servicios y ejecución

La raíz contiene dos servicios orquestados por `docker-compose.yml`:

- **Frontend** en `frontend/`, puerto 5173: React 19, TypeScript, Vite 8 y Tailwind CSS 4. Vite reenvía `/api` a `http://backend:8000` en desarrollo (`frontend/vite.config.ts`). `VITE_API_BASE_URL` permite sobrescribir el origen (`frontend/.env.example`).
- **Backend** en `backend/`, puerto 8000 (debugpy 5678): Python 3.13, FastAPI y Uvicorn. El entry point `backend/app/main.py` crea la app, configura CORS y registra el router de `backend/app/routes.py`.

Inicio documentado: `docker compose up --build` (`README.md`). Los Dockerfiles son `frontend/Dockerfile` y `backend/Dockerfile`.

## Flujo de datos

`frontend/src/main.tsx` monta `App`; `frontend/src/App.tsx` solicita `/api/metrics`, convierte los movimientos con funciones de `frontend/src/lib/financial-utils.ts` y los presenta mediante componentes de `frontend/src/components/dashboard/`. En el estado inspeccionado, el `fetch` y la resolución de URL están inline en App, pese a que `.agents/rules/frontend-api-client.md` prescribe centralizar llamadas nuevas/modificadas en `frontend/src/lib/api.ts`.

El backend genera datos deterministas para solicitudes con semilla 42 y expone rutas bajo `/api/metrics` más `/health`. Modelos de respuesta y filtros viven en `backend/app/routes.py`; los tipos TypeScript visibles para la UI están en `frontend/src/lib/financial-types.ts`.

## Dependencias y calidad

- Backend: `fastapi`, `uvicorn[standard]`, `debugpy`, `pytest`, `pytest-cov`, `httpx` (`backend/requirements.txt`).
- Frontend: `react`, `react-dom`, `recharts`, `lucide-react`, `tailwindcss`, `vite`, `typescript`, `vitest`, ESLint, `clsx`, `tailwind-merge` y `class-variance-authority` (`frontend/package.json`).
- Scripts frontend: `npm run dev`, `npm run build`, `npm run lint`, `npm test`.
- Pruebas backend: pytest; pruebas frontend: Vitest (`frontend/src/lib/financial-utils.test.ts`).
