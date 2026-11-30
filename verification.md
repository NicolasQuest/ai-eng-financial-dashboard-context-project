# Archivo de verificacion del agente

## Metodología de verificación

Todas las marcas ✅/❌ de este documento (Fases I a IV) se basan en **inspección estática**: lectura de archivos, `grep`, conteo de líneas/funciones y comparación cruzada entre código, tests y documentación. **No se ejecutaron** suites de tests (`pytest`, `npm test`), build, lint ni `docker compose up` en ninguna sesión de verificación — esta sesión no tuvo Docker disponible. Un ✅ significa "coincide con lo que se observa leyendo el código", no "se corrió y pasó". Donde esa distinción importa (por ejemplo, el comportamiento de validación automática de FastAPI/Pydantic ante inputs inválidos), se aclara explícitamente en el hallazgo correspondiente.

## Fase I — Comprender el handover

### Mapeador de datos del proyecto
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

### Resumen del proyecto

#### ¿Qué hace?
    Es un **dashboard ejecutivo de métricas financieras** que permite visualizar de forma clara y rápida el rendimiento económico de una empresa.

    **Funcionalidades principales:**
    - Muestra **4 KPIs clave**: Ingresos totales, Gastos totales, Beneficio neto y Margen de beneficio (%).
    - Grafica la **evolución mensual** de Ingresos vs Gastos en un gráfico de líneas.
    - Grafica el **margen de beneficio (%)** mes a mes.
    - El backend genera **360 movimientos financieros simulados** (mock) con datos de 12 meses, clasificados por tipo de operación (income/outcome), categoría (suppliers, sales, operational, administrative, others) y tipo de negocio (B2B/B2C).
    - Expone **8 endpoints de métricas** que permiten filtrar, agrupar, comparar períodos y detectar alertas de gastos anómalos, además de `GET /health` como health check.

---

#### ¿Cómo se conecta?
    1. El usuario abre el frontend en `http://localhost:5173`.
    2. `App.tsx` hace un `fetch("/api/metrics")` al backend.
    3. En **desarrollo**, Vite redirige (proxy) las peticiones `/api/*` a `http://backend:8000`.
    4. En **producción** o con backend externo, se usa `VITE_API_BASE_URL` en el `.env`.
    5. El backend responde con JSON y el frontend renderiza KPIs y gráficos.
    6. Los contenedores se comunican por **red interna de Docker** (`backend:8000`).
---

#### ¿Cómo se ejecuta?

#### Opción 1 — Docker Compose (recomendada)

```bash
docker compose up --build
```

| Servicio	            | URL                           |
|-----------------------|-------------------------------|
| Frontend	            | http://localhost:5173         |
| Backend.              | API http://localhost:8000     |
| Documentación Swagger | http://localhost:8000/docs    |

---

## Resumen de verificación (Fase I)

| Punto verificado | Resultado |
| :--- | :--- |
| Estructura de archivos (árbol completo) | ✅ Correcto |
| Servicios y puertos (docker-compose.yml) | ✅ Correcto |
| Dependencias backend (requirements.txt) | ✅ Correcto |
| Dependencias frontend (package.json) | ✅ Correcto |
| Entry points backend (main.py, Dockerfile) | ✅ Correcto |
| Entry points frontend (main.tsx, App.tsx, vite.config.ts) | ✅ Correcto |
| 8 endpoints de métricas + `GET /health` (routes.py) | ✅ Correcto |
| 360 movimientos mock / 12 meses | ✅ Correcto |
| Tests backend: 15 (test_routes.py) | ✅ Correcto |
| Tests frontend: `financial-utils.test.ts` | ❌ → ✅ El agente informó 4, el archivo real tiene 5 `it(...)`. Corregido. |
| Resumen funcional (qué hace / cómo se conecta / cómo se ejecuta) | ✅ Correcto |

---

## Fase II — Hallazgos de ingeniería

Consolidado de `memory/architecture.md`, `documentation.md`, `dx.md`, `maintainability.md`, `naming.md`, `performance.md`, `testing.md` y `conclusions.md`. Se descartaron duplicados, frases vagas sin archivo/comportamiento concreto, y se completaron los hallazgos que habían quedado truncados en los archivos originales (marcados ✍️). Todo en una sola lista ordenada por prioridad.

### Resumen de prioridades

| # | Prioridad | Categoría | Hallazgo |
| :--- | :--- | :--- | :--- |
| 1 | 🔴 Alta | Arquitectura | `routes.py` monolítico (392 líneas: modelos + lógica + endpoints) |
| 2 | 🔴 Alta | Arquitectura / Rendimiento | Mock regenerado en cada request (9 endpoints × 360 objetos) |
| 3 | 🔴 Alta | Mantenibilidad | `business_type` soportado de forma inconsistente entre endpoints |
| 4 | 🟡 Media | Naming / Arquitectura | `/api/metrics/b2b` y `/b2c` duplican la lógica de `/api/metrics` |
| 5 | 🟡 Media | Testing | Cobertura insuficiente de componentes frontend |
| 6 | 🟡 Media | DX | Sin Makefile ni scripts de conveniencia unificados |
| 7 | 🟡 Media | Rendimiento | Sin paginación en ningún endpoint |
| 8 | 🟡 Media | Documentación | Cero comentarios/docstrings en `routes.py` (392 líneas) |
| 9 | 🟡 Media | DX | `debugpy` queda escuchando en el CMD del Dockerfile aunque no se use |
| 10 | 🟡 Media | DX | Sin linter Python (`ruff`/`flake8`) en `requirements.txt` |
| 11 | 🟡 Media | Arquitectura | El frontend solo consume `/api/metrics`; los otros 7 endpoints de métricas no tienen consumidor (`/health` no cuenta, no es una función de dashboard) |
| 12 | 🟡 Media | Mantenibilidad | `start_date > end_date` no se valida (devuelve 200 vacío); el resto de inputs inválidos sí los valida FastAPI/Pydantic automáticamente |
| 13 | 🟡 Media | Naming | Pluralización inconsistente de rutas (`/b2b`, `/b2c`) |
| 14 | 🟡 Media | Testing | Backend sin tests de casos límite |
| 15 | 🟡 Media | Testing | Tests dependientes de `seed=42` |
| 16 | 🟢 Baja | Naming | Constantes numéricas "mágicas" sin extraer (probabilidades, montos, umbral, movimientos/mes) |
| 17 | 🟢 Baja | DX | Sin `.dockerignore` en `backend/` ni `frontend/` (verificado: no existe) |
| 18 | 🟢 Baja | Documentación | Sin `API.md` más allá del Swagger automático |
| 19 | 🟢 Baja | DX | Sin pre-commit hooks |
| 20 | 🟢 Baja | Arquitectura | Sin capa de cliente API en frontend (`fetch` hardcodeado) |
| 21 | 🟢 Baja | Testing | Sin tests de integración/E2E |

### Hallazgos (detalle, mismo orden y numeración que la tabla)

1. **[Arquitectura] `routes.py` monolítico (ALTA):** modelos Pydantic, helpers y los 9 endpoints viven en un solo archivo de 392 líneas. *Sugerencia:* separar en `models.py` (schemas), `services.py` (lógica) y `routes.py` (solo endpoints).
2. **[Arquitectura / Rendimiento] Mock regenerado en cada request (ALTA):** las 9 rutas llaman individualmente a `generate_mock_movements(seed=42)` → hasta 3240 objetos Pydantic creados por carga de página. *Riesgo:* no escala si los datos crecen. *Sugerencia:* generar una sola vez al iniciar la app o cachear con `lru_cache`.
3. **[Mantenibilidad] `business_type` inconsistente entre endpoints (ALTA):** `/api/metrics` no lo soporta, pero `/summary`, `/categories/top`, `/comparison` y `/alerts` sí; `/b2b` y `/b2c` lo tienen hardcodeado. *Riesgo:* un consumidor de `/api/metrics` espera poder filtrar por tipo de negocio y no puede. *Sugerencia:* añadir `business_type` al endpoint base y evaluar eliminar `/b2b` y `/b2c` (ver #4).
4. **[Naming / Arquitectura] `/api/metrics/b2b` y `/b2c` duplican la lógica de `/api/metrics` (MEDIA):** confirmé en `routes.py` que `get_b2b_metrics`/`get_b2c_metrics` repiten el mismo `filter_movements` + `ensure_chronological_order` que `get_metrics`, solo agregando un filtro hardcodeado de `business_type`. *Problema:* el resto de endpoints usa `business_type` como query param opcional; crear endpoints separados rompe el patrón REST y duplica código. *Sugerencia:* eliminarlos y usar `/api/metrics?business_type=B2B`.
5. **[Testing] Cobertura insuficiente de componentes frontend (MEDIA):** solo hay tests de `financial-utils.ts` (5 tests — corregido, ver Fase I), nada de componentes (`dashboard-header`, `kpi-card`, `kpi-row`, gráficos), ni de estados de carga/error/datos vacíos.
6. **[DX] Sin Makefile ni scripts de conveniencia unificados (MEDIA):** no hay comandos únicos para levantar backend/frontend/tests. *Sugerencia:* un `Makefile` con targets `up`, `down`, `test`, `lint`, `backend`, `frontend`.
7. **[Rendimiento] Sin paginación en ningún endpoint (MEDIA):** los endpoints devuelven listas completas; funciona con 360 registros pero no escala. *Sugerencia:* agregar `offset`/`limit`.
8. **[Documentación] Cero comentarios/docstrings en `routes.py` (MEDIA):** verifiqué que las 392 líneas tienen 0 líneas de comentario — solo código y modelos Pydantic. *Riesgo:* funciones como `_build_movement` o `detect_outcome_alerts` exigen leer toda la implementación para entender su propósito. *Sugerencia:* añadir docstrings a las funciones públicas y comentarios breves en la lógica no obvia.
9. **[DX] `debugpy` queda escuchando en el CMD del Dockerfile aunque no se use (MEDIA):** confirmado en `backend/Dockerfile` — el `CMD` arranca `python -m debugpy --listen 0.0.0.0:5678 ...` incondicionalmente. *Sugerencia:* usar un entrypoint script que lo active solo si `DEBUG=true`.
10. **[DX] Sin linter Python (`ruff`/`flake8`) en `requirements.txt` (MEDIA):** el frontend tiene ESLint, el backend no tiene control de calidad de código equivalente. *Sugerencia:* añadir `ruff` con una configuración básica.
11. **[Arquitectura] El frontend solo consume `/api/metrics` (MEDIA):** `App.tsx` únicamente llama a `GET /api/metrics`. De los otros 8 endpoints, 7 son de métricas (`facets`, `summary`, `categories/top`, `comparison`, `alerts`, `b2b`, `b2c`) y están testeados pero sin uso real en la UI; `/health` no cuenta como funcionalidad de dashboard, es un endpoint de infraestructura.
12. **[Mantenibilidad] `start_date > end_date` no se valida (MEDIA):** ningún endpoint de `routes.py` levanta `HTTPException` explícitamente. Los parámetros tipados (`category`, `operation_type`, `business_type` como `Literal`; `limit`/`threshold` con `ge`/`le`) ya son validados automáticamente por FastAPI/Pydantic y devuelven `422` sin código adicional — no verificado en esta sesión por falta de Docker, pero es el comportamiento estándar. El gap real es que `filter_movements_by_date` no compara `start_date` contra `end_date`, así que un rango invertido devuelve `200` con lista vacía en vez de un error.
13. **[Naming] Pluralización inconsistente de rutas (MEDIA):** `/facets` y `/categories/top` son plurales; `/b2b` y `/b2c` no siguen el mismo patrón que el resto.
14. **[Testing] Backend sin tests de caso límite (MEDIA):** `test_routes.py` no prueba `start_date > end_date` (gap real, sin validar), ni confirma con un test el `422` que FastAPI/Pydantic debería devolver automáticamente ante `category`/`operation_type`/`business_type` inválidos o `limit`/`threshold` fuera de rango (comportamiento esperado pero no verificado con un test).
15. **[Testing] Tests dependientes de `seed=42` (MEDIA):** todos los tests de `test_routes.py` dependen de `generate_mock_movements(seed=42)`; si cambia la semilla o la lógica de generación, fallan sin relación directa con el cambio real. *Sugerencia:* usar fixtures con datos fijos en vez de generación aleatoria.
16. **[Naming] Constantes numéricas "mágicas" sin extraer (BAJA) ✍️:** `OUTCOME_CATEGORIES` sí está extraída como constante, pero otros valores no: movimientos por mes (`30`), probabilidad de income (`random.uniform(0.45, 0.7)`), probabilidad B2B/B2C (`0.55`), rangos de montos (`800-12000`, `500-9000`) y el umbral default de alertas (`0.3`) quedan como literales sueltos en `routes.py`. *Sugerencia:* extraerlos a constantes nombradas al inicio del archivo (ej. `MOVEMENTS_PER_MONTH = 30`, `DEFAULT_ALERT_THRESHOLD = 0.3`).
17. **[DX] Sin `.dockerignore` en `backend/` ni `frontend/` (BAJA) ✍️:** verificado con `find` que no existe ninguno; los `COPY . .` de ambos Dockerfiles copian todo el contexto (`node_modules/`, `__pycache__/`, `.venv/` si existieran localmente), inflando la imagen. *Sugerencia:* agregar un `.dockerignore` en cada carpeta.
18. **[Documentación] Sin `API.md` más allá del Swagger automático (BAJA):** *Sugerencia:* un `API.md` con cada endpoint, sus parámetros y ejemplos de respuesta.
19. **[DX] Sin pre-commit hooks (BAJA):** verificado que no existe configuración de `pre-commit`. *Sugerencia:* `ruff` (Python) + `eslint` (TS) + formateo básico antes de cada commit.
20. **[Arquitectura] Sin capa de cliente API en frontend (BAJA):** el `fetch` está hardcodeado en `App.tsx`. *Sugerencia:* extraer a `src/lib/api.ts`.
21. **[Testing] Sin tests de integración/E2E (BAJA):** no existe carpeta `e2e/` ni configuración de Playwright/Cypress en el repo; nada verifica frontend+backend juntos.

### Propuestas de reglas (no son convenciones adoptadas; requieren decisión antes de considerarse vigentes — formato Regla / Por qué / Evidencia / Regla, una por hallazgo)

# Regla: Separar `routes.py` en modelos, servicios y rutas

**Por qué:** Los modelos Pydantic, los helpers de lógica de negocio y los 9 endpoints de FastAPI viven en el mismo archivo de 392 líneas, lo que obliga a recorrer todo el archivo para entender o tocar una sola pieza.

**Evidencia:**
- `backend/app/routes.py` líneas 22–62: 6 clases Pydantic (`FinancialMovement`, `MetricsFacets`, `MetricsSummaryItem`, `TopCategoryItem`, `MetricsComparison`, `MetricsAlert`).
- `backend/app/routes.py` líneas 65–240: helpers de negocio (`generate_mock_movements`, `filter_movements`, `summarize_movements`, `detect_outcome_alerts`, etc.).
- `backend/app/routes.py` líneas 243–391: los 9 handlers `@router.get`.

**Regla:** Crear `backend/app/models.py` (schemas), `backend/app/services.py` (los helpers) y dejar `backend/app/routes.py` solo con los decoradores `@router.get` que llaman a `services.py`.

---

# Regla: Generar el dataset mock una sola vez, nunca dentro de un handler

**Por qué:** Cada endpoint regenera el dataset completo en cada llamada; una sola carga de página que golpea varios endpoints crea miles de objetos Pydantic descartables.

**Evidencia:**
- `backend/app/routes.py` líneas 255 (`get_metrics`), 264 (`get_metrics_facets`), 277 (`get_metrics_summary`), 295 (`get_top_categories`), 311 (`get_metrics_comparison`), 350 (`get_metrics_alerts`), 370 (`get_b2b_metrics`), 386 (`get_b2c_metrics`): cada uno llama por su cuenta a `generate_mock_movements(seed=42)`.
- `backend/app/routes.py` líneas 94–104: `generate_mock_movements` arma 12 × 30 = 360 objetos `FinancialMovement` por llamada.

**Regla:** Generar los 360 movimientos una sola vez (singleton a nivel módulo o `@lru_cache`) y que cada endpoint lea de esa lista cacheada en vez de llamar a `generate_mock_movements(seed=42)` directamente.

---

# Regla: Soportar `business_type` como query param en todos los endpoints de `/api/metrics*`, no como endpoints separados

**Por qué:** La mayoría de los endpoints ya tratan `business_type` como filtro opcional; `/api/metrics` no, obligando a quien quiere ese filtro sobre los datos base a descubrir los endpoints separados `/b2b`/`/b2c`.

**Evidencia:**
- `backend/app/routes.py` líneas 248–259 (`get_metrics`): sin parámetro `business_type`.
- `backend/app/routes.py` líneas 275, 293, 309, 348 (`get_metrics_summary`, `get_top_categories`, `get_metrics_comparison`, `get_metrics_alerts`): todos declaran `business_type: BusinessType | None = Query(default=None)`.
- `backend/app/routes.py` líneas 362–391 (`get_b2b_metrics`, `get_b2c_metrics`): `business_type` hardcodeado vía list comprehension en lugar de parámetro.

**Regla:** Agregar `business_type: BusinessType | None = Query(default=None)` a `get_metrics` y eliminar `/api/metrics/b2b` y `/api/metrics/b2c` una vez que `/api/metrics?business_type=B2B` cubra el mismo caso.

---

# Regla: No crear un endpoint dedicado para un valor que ya es query param en otro lado

**Por qué:** `/api/metrics/b2b` y `/api/metrics/b2c` duplican exactamente el mismo pipeline de filtrado que `/api/metrics`, solo con un campo prefijado — dos endpoints extra para mantener y testear sin aportar ningún comportamiento nuevo.

**Evidencia:**
- `backend/app/routes.py` líneas 362–375 (`get_b2b_metrics`) y 378–391 (`get_b2c_metrics`): ambos llaman a `filter_movements(...)` y luego `ensure_chronological_order(...)`, idéntico a `get_metrics` (líneas 248–259), solo prefiltrando por `business_type`.

**Regla:** Eliminar `get_b2b_metrics`/`get_b2c_metrics` y sus rutas una vez que `business_type` sea query param de `/api/metrics` (ver regla anterior).

---

# Regla: Todo componente del dashboard necesita su propio archivo de test

**Por qué:** El único archivo de test del frontend cubre funciones puras; ningún componente de UI real (incluyendo sus estados de carga/vacío/error) tiene cobertura.

**Evidencia:**
- `frontend/src/components/dashboard/`: `dashboard-header.tsx`, `kpi-card.tsx`, `kpi-row.tsx`, `income-outcome-chart.tsx`, `profit-percent-chart.tsx` — ninguno tiene un `.test.tsx` al lado.
- `frontend/src/components/ui/`: `card.tsx`, `skeleton.tsx` — tampoco tienen tests.
- `frontend/src/lib/financial-utils.test.ts` es el único archivo de test de todo el frontend (5 tests, verificado).

**Regla:** Agregar un `<nombre>.test.tsx` junto a cada componente de `components/dashboard/` y `components/ui/`, usando React Testing Library + vitest, cubriendo al menos los estados de carga, error y con datos.

---

# Regla: Proveer un comando unificado para levantar/testear/lintear el proyecto

**Por qué:** Hoy correr el proyecto requiere conocer de memoria los comandos de dos stacks distintos; no hay un único entrypoint que un contribuidor nuevo (o un agente) pueda ejecutar sin leer la configuración de backend y frontend por separado.

**Evidencia:**
- `README.md` línea 42: la única forma documentada de arrancar algo es `docker compose up --build`.
- `frontend/package.json` `scripts`: existen `dev`, `build`, `lint`, `test`, pero solo para el frontend.
- `backend/requirements.txt`: no hay un runner de scripts; los comandos de backend (`pytest`, `uvicorn ...`) no están envueltos en ningún lado.
- No existe ningún `Makefile` en el repo.

**Regla:** Agregar un `Makefile` en la raíz con targets `up`, `down`, `test` (corre `pytest` y `npm test`), `lint` (corre `npm run lint`), `backend`, `frontend`.

---

# Regla: Todo endpoint que devuelva una lista debe soportar paginación

**Por qué:** Todos los endpoints devuelven el resultado completo; funciona hoy con 360 registros mock pero no tiene techo si el dataset crece.

**Evidencia:**
- `backend/app/routes.py` líneas 248–259 (`get_metrics`), 362–391 (`get_b2b_metrics`/`get_b2c_metrics`): devuelven `ensure_chronological_order(filtered)` sin `limit`/`offset`.
- Solo `get_top_categories` (línea 290) tiene un `limit` acotado (`ge=1, le=20`), y no está relacionado con paginación general.

**Regla:** Agregar `limit`/`offset` opcionales a `get_metrics`, `get_b2b_metrics`, `get_b2c_metrics` y `get_metrics_summary`, aplicados después del filtrado.

---

# Regla: Las funciones públicas de `routes.py` deben tener docstring

**Por qué:** Helpers no triviales como `_build_movement` o `detect_outcome_alerts` exigen leer todo el cuerpo para entender qué hacen, porque no hay un solo comentario o docstring en el archivo.

**Evidencia:**
- `grep -c "^\s*#" backend/app/routes.py` → `0` (cero líneas de comentario en 392 líneas).
- `backend/app/routes.py` líneas 71–91 (`_build_movement`), 219–240 (`detect_outcome_alerts`): sin docstring, pese a lógica no obvia (umbrales de probabilidad, ramificación por categoría).

**Regla:** Agregar un docstring de una línea a toda función de `routes.py` que no sea trivial, empezando por `_build_movement`, `generate_mock_movements`, `summarize_movements` y `detect_outcome_alerts`.

---

# Regla: `debugpy` no debe quedar escuchando salvo que se habilite explícitamente

**Por qué:** El puerto de debug se abre en cada arranque del contenedor sin importar si alguien va a conectar un debugger, lo cual es innecesario fuera de una sesión de debugging local activa.

**Evidencia:**
- `backend/Dockerfile` línea 11: `CMD ["python", "-m", "debugpy", "--listen", "0.0.0.0:5678", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]` — incondicional.

**Regla:** Envolver el `CMD` en un entrypoint script que solo arranque vía `debugpy` cuando `DEBUG=true` (u otra variable equivalente), y corra `uvicorn` directo en caso contrario.

---

# Regla: El backend necesita un linter, igual que el frontend

**Por qué:** El control de calidad de código está desbalanceado — el frontend tiene ESLint configurado, el backend no tiene nada equivalente.

**Evidencia:**
- `frontend/eslint.config.js` existe y `frontend/package.json` tiene script `lint`.
- `backend/requirements.txt`: `fastapi`, `uvicorn[standard]`, `debugpy`, `pytest`, `pytest-cov`, `httpx` — sin `ruff` ni `flake8`.

**Regla:** Agregar `ruff` a `backend/requirements.txt` con una configuración básica (`pyproject.toml`/`ruff.toml`), y un paso `lint` equivalente al del frontend.

---

# Regla: No dejar un endpoint de backend sin consumidor sin documentar por qué

**Por qué:** 7 de los 8 endpoints de métricas del backend están completamente construidos y testeados pero no tienen ningún consumidor real en la UI (se excluye `/health`, que no es una función de dashboard), lo que deja sin aclarar si son features planeadas, código sobrante, o están pensados para otro cliente.

**Evidencia:**
- `frontend/src/App.tsx` línea 16: la única llamada de red del frontend es `fetch(\`${API_BASE_URL}/api/metrics\`)`.
- `backend/app/routes.py`: `/api/metrics/facets`, `/summary`, `/categories/top`, `/comparison`, `/alerts`, `/b2b`, `/b2c` (7 endpoints de métricas) existen y están testeados en `test_routes.py`, pero ninguno se referencia en `frontend/src/`. (`/health` también existe sin consumidor en la UI, pero es un endpoint de infraestructura, no de producto.)

**Regla:** O se conectan esos endpoints a la UI (panel de alertas, gráfico de resumen, etc.), o se agrega una nota en `README.md`/`API.md` explicando que están pensados para otros consumidores.

---

# Regla: Una fecha de inicio posterior a la de fin debe devolver un error HTTP, no `200`

**Por qué:** `category`, `operation_type`, `business_type` (tipados como `Literal`) y los límites numéricos (`limit` con `ge=1, le=20`, `threshold` con `ge=0`) ya son validados automáticamente por FastAPI/Pydantic y devuelven `422` ante un valor fuera de rango sin necesitar código adicional — esto no se ejecutó en esta sesión para confirmarlo empíricamente (no hay Docker disponible), pero es el comportamiento estándar de FastAPI con esos tipos. El gap real y sin cubrir es otro: una combinación `start_date > end_date` es individualmente válida en cada campo, así que no dispara ninguna validación de tipo, y `filter_movements_by_date` simplemente devuelve una lista vacía con `200` en vez de señalar que el rango es inválido.

**Evidencia:**
- `backend/app/routes.py`: no hay ningún `raise HTTPException(...)` en el archivo (`grep -n "HTTPException" backend/app/routes.py` → sin resultados), por lo que no hay validación explícita de ningún tipo, incluida la de rango de fechas.
- `backend/app/routes.py` función `filter_movements_by_date`: filtra con `>=`/`<=` sin comparar `start_date` contra `end_date` entre sí.
- `backend/tests/test_routes.py`: todos los tests validan `response.status_code == 200`; ninguno prueba un `start_date > end_date` ni confirma el `422` automático de un valor de enum/límite inválido.

**Regla:** Agregar una validación explícita (`HTTPException(status_code=422, ...)`) para `start_date > end_date` en los endpoints que aceptan ambos parámetros, con su test correspondiente. Por separado, agregar al menos un test que confirme el `422` automático de FastAPI ante un `category`/`operation_type`/`business_type` inválido o un `limit`/`threshold` fuera de rango, para no depender de un comportamiento no verificado.

---

# Regla: Las rutas nuevas deben seguir el patrón de nombres existente

**Por qué:** Dos de las nueve rutas rompen la convención de pluralización/estructura que sigue el resto de la API, lo que hace que la superficie de la API se sienta inconsistente para un nuevo consumidor.

**Evidencia:**
- `backend/app/routes.py` línea 262 (`/api/metrics/facets`), línea 287 (`/api/metrics/categories/top`): sustantivos plurales y descriptivos.
- `backend/app/routes.py` línea 362 (`/api/metrics/b2b`), línea 378 (`/api/metrics/b2c`): tokens opacos, inconsistentes con el resto.

**Regla:** Las rutas nuevas deben seguir `/api/metrics/<sustantivo-plural>[/<sub-recurso>]`; una vez eliminados `/b2b`/`/b2c` (ver regla de arriba), no queda excepción que perpetuar.

---

# Regla: Todo endpoint filtrable necesita un test de caso límite

**Por qué:** La suite de tests cubre el happy path de cada endpoint pero nunca verifica qué pasa cuando los filtros reciben valores inválidos o límite.

**Evidencia:**
- `backend/tests/test_routes.py`: ninguno de los 15 tests (líneas 12, 19, 29, 36, 52, 62, 72, 81, 90, 104, 121, 133, 144, 157, 173) prueba `start_date > end_date`, un `category`/`operation_type` inválido, `limit=0`/`limit=999`, un `business_type` inválido, ni `threshold<=0`.

**Regla:** Agregar al menos un test negativo/límite por endpoint filtrable en `test_routes.py` cubriendo los casos de arriba.

---

# Regla: Los tests de backend no deben depender del seed real del generador de datos

**Por qué:** Todos los tests dependen indirectamente de que `generate_mock_movements(seed=42)` produzca siempre los mismos valores; cambiar el seed o la lógica de generación rompe tests por razones ajenas a lo que realmente cambió.

**Evidencia:**
- `backend/tests/test_routes.py` líneas 13 y 20 llaman directamente a `generate_mock_movements(seed=42)`; cada `client.get(...)` del archivo golpea endpoints que llaman a la misma función internamente (ej. `backend/app/routes.py` línea 255).

**Regla:** Introducir fixtures con una lista pequeña y hardcodeada de `FinancialMovement` para los tests de endpoints, reservando `generate_mock_movements` solo para el test que verifica su propia salida (línea 12).

---

# Regla: Extraer los números mágicos a constantes con nombre

**Por qué:** Un conjunto de valores (`OUTCOME_CATEGORIES`) ya es constante nombrada, pero varios otros literales numéricos que manejan la generación del mock están sueltos inline, sin que su significado o reutilización sea obvio.

**Evidencia:**
- `backend/app/routes.py` línea 17: `OUTCOME_CATEGORIES = [...]` — ya nombrada.
- `backend/app/routes.py` línea 74: `random.randint(1, 28)` (día del mes).
- `backend/app/routes.py` línea 76: `0.55` (ratio B2B/B2C).
- `backend/app/routes.py` línea 80: `random.uniform(800, 12000)` (rango de monto income).
- `backend/app/routes.py` línea 83: `random.uniform(500, 9000)` (rango de monto outcome).
- `backend/app/routes.py` línea 100: `random.uniform(0.45, 0.7)` (probabilidad de income).
- `backend/app/routes.py` línea 101: `range(30)` (movimientos por mes).
- `backend/app/routes.py` línea 344: `default=0.3` (umbral de alerta).

**Regla:** Extraer todo lo anterior a constantes nombradas al inicio de `routes.py` (ej. `MOVEMENTS_PER_MONTH = 30`, `DEFAULT_ALERT_THRESHOLD = 0.3`, `B2B_RATIO = 0.55`).

---

# Regla: Todo Dockerfile con `COPY . .` necesita su `.dockerignore`

**Por qué:** Ambos Dockerfiles copian todo el contexto de build a la imagen; sin `.dockerignore`, cualquier `node_modules/`, `__pycache__/` o `.venv/` local se copiaría también, infla el tamaño y el tiempo de build.

**Evidencia:**
- `backend/Dockerfile` línea 8: `COPY . .`
- `frontend/Dockerfile` línea 8: `COPY . .`
- `find . -iname ".dockerignore"` → sin resultados en ningún lugar del repo.

**Regla:** Agregar un `.dockerignore` en `backend/` (excluyendo `__pycache__/`, `.venv/`, `*.pyc`) y en `frontend/` (excluyendo `node_modules/`, `dist/`).

---

# Regla: Documentar la API más allá del Swagger autogenerado

**Por qué:** La única referencia de la API es el `/docs` automático de FastAPI, que no captura intención, ejemplos de payload ni notas de uso que un contribuidor necesitaría sin levantar el servidor.

**Evidencia:**
- Tabla "Entry points" de este mismo `verification.md`: el Swagger solo es alcanzable en `http://localhost:8000/docs`, generado desde los type hints de `backend/app/routes.py`.
- No existe `API.md` ni equivalente en ningún lugar del repo.

**Regla:** Agregar un `API.md` en la raíz listando cada endpoint, sus query params, y un ejemplo de request/response por endpoint.

---

# Regla: Enforzar lint/formato automáticamente antes de cada commit

**Por qué:** Nada impide hoy que un cambio mal formateado o que falle el lint entre al repo; tanto el nuevo linter de Python como el ESLint existente solo corren si alguien se acuerda de invocarlos.

**Evidencia:**
- No existe `.pre-commit-config.yaml` (ni equivalente) en ningún lugar del repo (verificado con `find`).

**Regla:** Agregar un `.pre-commit-config.yaml` que corra `ruff` (Python) y `eslint --fix` (TypeScript) sobre los archivos en stage.

---

# Regla: Las llamadas a la API deben pasar por un módulo cliente dedicado, no estar inline en componentes

**Por qué:** `App.tsx` hardcodea la única llamada HTTP del frontend directo en el componente, acoplándolo a los detalles de fetch/URL e impidiendo reutilizarla o configurarla centralizadamente.

**Evidencia:**
- `frontend/src/App.tsx` líneas 15–21: `async function fetchFinancialData() { const response = await fetch(\`${API_BASE_URL}/api/metrics\`); ... }` definida y llamada inline.
- `frontend/src/lib/`: tiene `financial-types.ts`, `financial-utils.ts`, `mock-data.ts`, `utils.ts` — ningún `api.ts`/`client.ts`.

**Regla:** Crear `frontend/src/lib/api.ts` exportando funciones tipadas (`getMetrics()`, `getMetricsSummary(params)`, etc.) sobre una única constante `API_BASE_URL`; que `App.tsx` las llame en vez de usar `fetch` directo.

---

# Regla: Toda feature que cruce frontend y backend necesita al menos un test de integración/E2E

**Por qué:** Hay tests unitarios en ambos lados (`test_routes.py`, `financial-utils.test.ts`) pero nada verifica que los dos funcionen juntos end-to-end (ej. que el proxy de Vite efectivamente llegue al backend real).

**Evidencia:**
- No existe carpeta `e2e/` ni configuración de Playwright/Cypress en ningún lugar del repo.
- `frontend/package.json` `scripts`: solo `test`/`test:watch`/`test:coverage` (vitest, a nivel unitario).

**Regla:** Agregar un test mínimo de Playwright (o equivalente) que levante ambos servicios (o use `docker compose up`) y verifique que el dashboard renderiza datos reales de `/api/metrics`.

---

## Resumen de verificación (Fase III)

| Punto verificado | Resultado |
| :--- | :--- |
| Carpeta de reglas | ✅ `.agents/rules/` (con punto, alineado con `AGENTS.md`) |
| Formato por archivo (Alcance / Justificación / Guía específica) | ✅ Correcto en los 8 archivos |
| Estructura: un solo archivo vs. varios | ❌ → ✅ El primer borrador era un único archivo consolidado (`project-guidelines.md`). Se corrigió: se agrupó en 8 archivos separados por tema (`architecture.md`, `api-pagination.md`, `python-quality.md`, `api-naming.md`, `api-documentation.md`, `pre-commit.md`, `integration-testing.md`, `frontend-api-client.md`), y se eliminó el archivo consolidado por quedar redundante. |
| Cobertura de las 21 reglas de Fase II | ⚠️ Parcial — quedó sin archivo propio hasta que se agregó `frontend-api-client.md`; el resto de huecos detectados (ver Fase II) se cubrieron con los 7 archivos nuevos. |
| Validación de reglas con tarea real en el repo | ❌ Pendiente — no se ejecutó ninguna (no existe `API.md`, `.pre-commit-config.yaml`, `ruff` en `requirements.txt`, `frontend/src/lib/api.ts` ni paginación en `get_metrics`). Se definieron las tareas de validación propuestas pero no se corrieron: hasta que no se validen, tratar estas reglas como propuestas pendientes, no como convenciones ya adoptadas. |
| Commit dedicado | ✅ `979409e Reglas del repositorio` (verificado con `git log --oneline`) |

## Resumen de verificación (Fase IV)

| Punto verificado | Resultado |
| :--- | :--- |
| Estructura modular (`product.md`, `architecture.md`, `conventions.md`, `status.md`, `README.md` índice) | ✅ Correcto |
| Overview de producto anclado en evidencia | ❌ → ✅ `product.md` describía el producto como "aplicación web **educativa**", una afirmación sin soporte (lo educativo es el ejercicio del repo en 4Geeks Academy, no el propósito del dashboard). Se corrigió: se sacó la palabra "educativa" del resumen. |
| Stack tecnológico | ✅ Correcto — versiones y dependencias verificadas contra `requirements.txt`/`package.json` |
| Estado actual (funciona / gaps / prioridades) | ✅ Correcto — incluye dos hallazgos nuevos verificados (rótulo `"2024 - Full Year"` desalineado del año real, `random.seed()` global) |
| Rechazo de roadmaps inventados | ✅ Correcto — `conventions.md` ("Decisiones no documentadas") y `status.md` ("Prioridades sugeridas") dejan explícito qué no está decidido en vez de inventarlo |
| Commit dedicado | ✅ `2ee7c1c Memory bank` (verificado con `git log --oneline`) |

---

## Resumen de verificación (Especificación SSD)

| Punto verificado | Resultado |
| :--- | :--- |
| Alcance respecto al checklist de "Exploración de la API" (4 bullets: mapear contrato vía `/docs`, contrastar con `fetch` existente, anotar desajustes PM-vs-API resolviéndolos en la spec, rastro opcional) | ❌ → ✅ La 1ª versión incluía secciones de `Comportamiento` (diseño de UI/UX por funcionalidad), `Criterios de aceptación` numerados y `Aspectos transversales` — contenido no pedido por el checklist. Se corrigió: la 2ª versión se acotó a `Contrato` + `Desajuste y resolución propuesta` por funcionalidad, más una referencia breve al patrón `fetch` del frontend — correcto y acotado |
| `frontend/specs/api-types.ts` contra OpenAPI (`/docs` y `backend/app/routes.py`) | ✅ `FacetsResponse`, `AlertEntry`/`AlertsResponse`, `CategoryEntry`/`TopCategoriesResponse` coinciden campo a campo con `MetricsFacets`, `MetricsAlert`, `TopCategoryItem`; sin `any` ni `object`; JSDoc de `period`, `baseline_average` e `increase_ratio` correcto |
| `frontend/specs/param-types.ts` contra OpenAPI | ✅ Correcto para el alcance pedido (`AlertsParams`: threshold + fechas; `TopCategoriesParams`: operation_type + limit + fechas); rangos/defaults exactos (`threshold >= 0` sin máximo, `limit` 1–20 default 5) |

