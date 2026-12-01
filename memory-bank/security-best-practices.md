# Auditoría de seguridad

**Alcance:** revisión estática del backend FastAPI, frontend React/Vite, configuración Docker y dependencias declaradas.  
**Resumen:** los riesgos más relevantes observados son la exposición del puerto de depuración `5678`, la configuración CORS permisiva y el uso de modo desarrollo con recarga en la configuración Docker del backend. No encontré evidencia de secretos hardcodeados durante la búsqueda estática. La exposición efectiva depende también de la red y de la configuración de despliegue, que no se verificaron en ejecución.

## Alta

### SEC-001 — Puerto de depuración expuesto

- **Regla:** `python-fastapi-web-server-security.md` §1 (configuración ASGI/de depuración); verificar que interfaces de depuración no queden expuestas en producción.
- **Ubicación:** `docker-compose.yml:20`; `backend/Dockerfile:10,12`.
- **Evidencia:** Compose publica `5678:5678`; la imagen declara `EXPOSE 8000 5678`. El comando del Dockerfile inicia `debugpy` escuchando en `0.0.0.0:5678`.
- **Impacto:** si el puerto es accesible desde redes no confiables, un cliente podría conectarse al depurador. La accesibilidad real depende del despliegue y las reglas de red.
- **Corrección propuesta:** no iniciar `debugpy` ni publicar el puerto de depuración en el perfil de producción. Si se necesita para desarrollo, limitar su publicación a localhost y separarla de la configuración de despliegue.

## Media

### SEC-002 — CORS permite cualquier origen, método y encabezado

- **Regla:** `python-fastapi-web-server-security.md`, `FASTAPI-CORS-001` (CORS explícito y de mínimo privilegio).
- **Ubicación:** `backend/app/main.py:8-12`.
- **Evidencia:** `allow_origins=["*"]`, `allow_credentials=True`, `allow_methods=["*"]` y `allow_headers=["*"]`.
- **Impacto:** política más amplia de lo necesario. CORS no sustituye autenticación ni autorización; el riesgo práctico depende de los datos, la autenticación y el uso del API desde navegadores.
- **Corrección propuesta:** definir orígenes confiables por entorno, limitar métodos y encabezados a los requeridos y mantener `allow_credentials` desactivado salvo necesidad comprobada.

### SEC-003 — El contenedor del backend ejecuta Uvicorn con recarga y depurador

- **Regla:** `python-fastapi-web-server-security.md` §1 (configuración ASGI) y guía de producción sobre no desplegar recarga o depuración en producción.
- **Ubicación:** `backend/Dockerfile:12`.
- **Evidencia:** el comando usa `debugpy`, `uvicorn ... --reload` y `--host 0.0.0.0`.
- **Impacto:** configuración orientada a desarrollo que aumenta la superficie expuesta y no es apropiada como valor predeterminado de producción.
- **Corrección propuesta:** usar un comando de producción separado, sin depurador ni `--reload`; conservar el comando actual solo en el flujo local de desarrollo.

## Baja

### SEC-004 — Puertos de aplicación publicados por Compose

- **Regla:** `python-fastapi-web-server-security.md` §1 (configuración ASGI, proxy y despliegue); exposición de red debe limitarse al uso previsto.
- **Ubicación:** `docker-compose.yml:7`, `docker-compose.yml:19-20`.
- **Evidencia:** frontend publica `5173:5173`; backend publica `8000:8000` y `5678:5678` sin una dirección de interfaz de host explícita.
- **Impacto:** Docker normalmente publica estos puertos en las interfaces del host. En un equipo o entorno accesible desde otras redes, podrían quedar disponibles fuera de localhost. No se verificó la topología del despliegue.
- **Corrección propuesta:** para desarrollo local, enlazar a `127.0.0.1` cuando no se requiera acceso remoto; en producción, publicar solo los puertos necesarios mediante el proxy o balanceador previsto. Eliminar la publicación de `5678` según SEC-001.

### SEC-005 — Dependencias Python sin versiones fijadas ni lockfile visible

- **Regla:** `python-fastapi-web-server-security.md` §1 (dependencias y cadena de suministro; mantenerlas actualizadas y revisadas).
- **Ubicación:** `backend/requirements.txt:1-6`.
- **Evidencia:** `fastapi`, `uvicorn[standard]`, `debugpy`, `pytest`, `pytest-cov` y `httpx` no tienen versiones fijadas. No se encontró un lockfile de dependencias Python en la raíz ni en `backend/`.
- **Impacto:** las instalaciones pueden resolver versiones distintas en diferentes momentos; con la información inspeccionada no se puede determinar si alguna versión concreta tiene una vulnerabilidad conocida.
- **Corrección propuesta:** fijar y actualizar dependencias mediante un flujo reproducible, generar un lockfile y ejecutar un escáner de dependencias en CI. Separar dependencias de desarrollo —incluido `debugpy`— de las de producción.

## Revisión de entrada e inyección

### Sin hallazgo confirmado — Validación de parámetros de la API

- **Regla:** `python-fastapi-web-server-security.md`, `FASTAPI-VALID-001` (validación basada en esquemas).
- **Evidencia:** `backend/app/routes.py:11-15` restringe valores con `Literal`; los endpoints tipan y validan filtros mediante `Query` (por ejemplo, `backend/app/routes.py:248-253` y `backend/app/routes.py:288-292`). El parámetro `limit` tiene límites `ge=1, le=20` en `backend/app/routes.py:289-290`.
- **Resultado:** no observé construcción de SQL, ejecución de comandos ni interpolación de entrada del usuario en esos endpoints durante la revisión estática. No se ejecutaron pruebas de seguridad dinámicas.

## Secretos y frontend

- **Sin hallazgo confirmado:** la búsqueda estática no encontró credenciales o secretos hardcodeados. El único archivo `.env*` localizado fue `frontend/.env.example`; declara `VITE_API_BASE_URL`, que configura una URL de API, no un secreto.
- **Nota:** cualquier valor `VITE_*` incluido en el bundle del navegador es público. Regla: `javascript-typescript-react-web-frontend-security.md`, `REACT-CONFIG-001`.
- No se observaron en los archivos inspeccionados usos de `dangerouslySetInnerHTML`, `eval` o `new Function`. Esto no sustituye un análisis dinámico.

## Dependencias JavaScript

- **Resultado no concluyente:** `frontend/package-lock.json` contiene versiones resueltas, pero no se ejecutó un auditor de vulnerabilidades ni se contrastaron los paquetes con una base de avisos. No puedo confirmar ni descartar CVE aplicables a las versiones instaladas. Ejecutar un escaneo de dependencias en un paso separado y revisar los avisos antes de actualizar.