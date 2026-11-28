# Archivo de verificacion del agente

## Mapeador de datos del proyecto
  - ***Estructura***
        ai-eng-financial-dashboard-context-project/
            │
            ├── 📄 docker-compose.yml          # Orquestación de servicios (backend + frontend)
            ├── 📄 AGENTS.md                   # Guía para agentes de IA
            ├── 📄 README.md                   # Documentación en inglés
            ├── 📄 README.es.md                # Documentación en español
            ├── 📄 package-lock.json           # Lock genérico (raíz)
            │
            ├── backend/                       # 🖥️ API REST — Python + FastAPI
            │   ├── 📄 Dockerfile              # Build del backend (Python 3.13)
            │   ├── 📄 requirements.txt        # Dependencias Python
            │   │
            │   ├── app/                       # ★ Código principal del backend
            │   │   ├── __init__.py            # Marca app como paquete Python
            │   │   ├── main.py                # ★ Entry point de FastAPI
            │   │   └── routes.py              # ★ Endpoints y lógica de negocio
            │   │
            │   └── tests/                     # ✅ Tests del backend
            │       ├── conftest.py            # Configuración de pytest (sys.path)
            │       └── test_routes.py         # Tests de endpoints y utilidades
            │
            └── frontend/                      # 🎨 Dashboard UI — React + TypeScript + Vite
                ├── 📄 Dockerfile              # Build del frontend
                ├── 📄 package.json            # Dependencias y scripts npm
                ├── 📄 package-lock.json       # Lock de npm
                ├── 📄 tsconfig.json           # Config TypeScript (base)
                ├── 📄 tsconfig.app.json       # Config para app
                ├── 📄 tsconfig.node.json      # Config para Node
                ├── 📄 vite.config.ts          # ★ Config Vite (proxy, alias, plugins)
                ├── 📄 components.json         # shadcn/ui config
                ├── 📄 eslint.config.js        # Linter ESLint
                ├── 📄 .env.example            # Ejemplo de variables de entorno
                ├── 📄 index.html              # ★ HTML base (entry point)
                │
                ├── public/
                │   └── favicon.svg            # Icono del sitio
                │
                └── src/                       # ★ Código fuente React
                    ├── main.tsx               # ★ Entry point React (ReactDOM.createRoot)
                    ├── App.tsx                # ★ Componente raíz (fetch + layout)
                    ├── index.css              # ★ Estilos globales Tailwind + CSS vars
                    │
                    ├── assets/
                    │   └── hero.png           # Imagen de hero
                    │
                    ├── lib/                   # Lógica auxiliar
                    │   ├── financial-types.ts # ★ Tipos compartidos (movimientos, KPIs)
                    │   ├── financial-utils.ts # ★ Cálculos KPI, monthly data, formatos
                    │   ├── financial-utils.test.ts  # ✅ Tests unitarios (vitest)
                    │   ├── mock-data.ts       # ★ Datos mock estáticos (2024)
                    │   └── utils.ts          # Utilidad cn() para Tailwind
                    │
                    └── components/
                        ├── dashboard/         # ★ Componentes del dashboard
                        │   ├── dashboard-header.tsx    # Encabezado con título y período
                        │   ├── kpi-card.tsx            # Tarjeta KPI individual
                        │   ├── kpi-row.tsx             # Fila de 4 KPIs (Income, Outcome, Profit, Margin)     
                        │   ├── income-outcome-chart.tsx# Gráfico de líneas Ingresos vs Gastos
                        │   └── profit-percent-chart.tsx# Gráfico de margen de beneficio %
                        │
                        └── ui/                # Componentes base (shadcn/ui)
                            ├── card.tsx       # Card, CardHeader, CardContent, etc.
                            └── skeleton.tsx   # Skeleton loader
 
  - ***Servicios*** 
        ### Servicios del Proyecto

        | Servicio | Tecnología | Puerto | Descripción |
        | :--- | :--- | :--- | :--- |
        | **Backend API** | Python 3.13 + FastAPI + Uvicorn | `8000` / `5678` (debug) | API REST con datos financieros simulados. |
        | **Frontend** | React 19 + TypeScript + Vite | `5173` | Dashboard visual de métricas financieras. |

        ### Dependencias Backend (`requirements.txt`)

        | Paquete | Propósito |
        | :--- | :--- |
        | `fastapi` | Framework web REST. |
        | `uvicorn[standard]` | Servidor ASGI. |
        | `debugpy` | Debugger remoto. |
        | `pytest` + `pytest-cov` | Testing + cobertura. |
        | `httpx` | Cliente HTTP para tests. |

        ### Dependencias Frontend (`package.json`)

        | Paquete | Propósito |
        | :--- | :--- |
        | `react` / `react-dom` | UI framework. |
        | `recharts` | Gráficos (líneas). |
        | `lucide-react` | Iconos SVG. |
        | `tailwindcss` | CSS utility-first. |
        | `class-variance-authority` | Variantes de componentes. |
        | `vite` | Bundler + dev server. |
        | `vitest` | Test runner unitario. |
        | `typescript` | Tipado estático. |
        | `tailwind-merge` + `clsx` | Utilidades CSS. |
        
  - ***Entry points***
        ### Backend — Entry Points

        | Entry Point | Archivo | Descripción |
        | :--- | :--- | :--- |
        | **App FastAPI** | `backend/app/main.py` | Instancia principal de la aplicación. Configura CORS e incluye el router. |
        | **CMD de Docker** | `backend/Dockerfile` | Comando de arranque: `uvicorn app.main:app` con `debugpy` y `reload`. |

        ### Backend — Endpoints API (en `routes.py`)

        | Endpoint | Método | Descripción |
        | :--- | :--- | :--- |
        | `GET /health` | Health check | Devuelve `{"status": "ok"}`. |
        | `GET /api/metrics` | Movimientos financieros | Lista con filtros: `start_date`, `end_date`, `category`, `operation_type`. |
        | `GET /api/metrics/facets` | Facetas/filtros | Operaciones, tipos de negocio, categorías, rango de fechas. |
        | `GET /api/metrics/summary` | Resumen agrupado | Agrupa por `day`, `week` o `month`. Filtro adicional: `business_type`. |
        | `GET /api/metrics/categories/top` | Top categorías | Por `operation_type`, con `limit` (1-20). |
        | `GET /api/metrics/comparison` | Comparativa períodos | Neto actual vs período anterior. Requiere `start_date` y `end_date`. |
        | `GET /api/metrics/alerts` | Alertas de gasto | Detecta aumentos anómalos sobre `threshold` (default `0.3` = 30%). |
        | `GET /api/metrics/b2b` | Solo movimientos B2B | Igual filtros que `/api/metrics`. |
        | `GET /api/metrics/b2c` | Solo movimientos B2C | Igual filtros que `/api/metrics`. |

        ### Frontend — Entry Points

        | Entry Point | Archivo | Línea clave | Descripción |
        | :--- | :--- | :--- | :--- |
        | **HTML raíz** | `frontend/index.html` | `<script src="/src/main.tsx">` | Carga la aplicación React. |
        | **React root** | `frontend/src/main.tsx` | `createRoot(...).render(<App/>)` | Monta la app en el DOM. |
        | **Componente App** | `frontend/src/App.tsx` | `function App()` | Componente principal: fetch a API + render KPIs y gráficos. |
        | **Vite config** | `frontend/vite.config.ts` | `server.proxy: {"/api": ...}` | Proxy de desarrollo hacia `backend:8000`. |

        ### Tests

        | Archivo | Framework | Cantidad de tests |
        | :--- | :--- | :--- |
        | `backend/tests/test_routes.py` | `pytest` + `TestClient` | **15 tests:** mock data, filtros, endpoints, comparación, alertas. |
        | `frontend/src/lib/financial-utils.test.ts` | `vitest` | **5 tests:** KPIs, monthly data, formatos. | 
---   

## Resumen del proyecto 

### ¿Qué hace?
    Es un **dashboard ejecutivo de métricas financieras** que permite visualizar de forma clara y rápida el rendimiento económico de una empresa.

    **Funcionalidades principales:**
    - Muestra **4 KPIs clave**: Ingresos totales, Gastos totales, Beneficio neto y Margen de beneficio (%).
    - Grafica la **evolución mensual** de Ingresos vs Gastos en un gráfico de líneas.
    - Grafica el **margen de beneficio (%)** mes a mes.
    - El backend genera **360 movimientos financieros simulados** (mock) con datos de 12 meses, clasificados por tipo de operación (income/outcome), categoría (suppliers, sales, operational, administrative, others) y tipo de negocio (B2B/B2C).
    - Expone **9 endpoints REST** que permiten filtrar, agrupar, comparar períodos y detectar alertas de gastos anómalos.

---

### ¿Cómo se conecta?
    1. El usuario abre el frontend en `http://localhost:5173`.
    2. `App.tsx` hace un `fetch("/api/metrics")` al backend.
    3. En **desarrollo**, Vite redirige (proxy) las peticiones `/api/*` a `http://backend:8000`.
    4. En **producción** o con backend externo, se usa `VITE_API_BASE_URL` en el `.env`.
    5. El backend responde con JSON y el frontend renderiza KPIs y gráficos.
    6. Los contenedores se comunican por **red interna de Docker** (`backend:8000`).
---

### ¿Cómo se ejecuta?

#### Opción 1 — Docker Compose (recomendada)

```bash
docker compose up --build


| Servicio	            | URL                           |
|-----------------------|-------------------------------|
| Frontend	            | http://localhost:5173         |
| Backend.              | API http://localhost:8000     |
| Documentación Swagger | http://localhost:8000/docs    |

---

## Resumen de verificación (Fase 1)

| Punto verificado | Resultado |
| :--- | :--- |
| Estructura de archivos (árbol completo) | ✅ Correcto |
| Servicios y puertos (docker-compose.yml) | ✅ Correcto |
| Dependencias backend (requirements.txt) | ✅ Correcto |
| Dependencias frontend (package.json) | ✅ Correcto |
| Entry points backend (main.py, Dockerfile) | ✅ Correcto |
| Entry points frontend (main.tsx, App.tsx, vite.config.ts) | ✅ Correcto |
| 9 endpoints REST (routes.py) | ✅ Correcto |
| 360 movimientos mock / 12 meses | ✅ Correcto |
| Tests backend: 15 (test_routes.py) | ✅ Correcto |
| Tests frontend: `financial-utils.test.ts` | ❌ → ✅ El agente informó 4, el archivo real tiene 5 `it(...)`. Corregido. |
| Resumen funcional (qué hace / cómo se conecta / cómo se ejecuta) | ✅ Correcto |
