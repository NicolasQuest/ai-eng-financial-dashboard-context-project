# Modularidad de la API

## Alcance

Aplica a cambios estructurales en `backend/app/` y a la incorporación de lógica de negocio o endpoints.

## Justificación

`routes.py` concentra modelos Pydantic, lógica de negocio y handlers. Esa mezcla dificulta modificar una parte sin afectar las demás.

## Guía específica del proyecto

- Al refactorizar `backend/app/routes.py`, separar los schemas Pydantic en `backend/app/models.py`, la lógica de negocio en `backend/app/services.py` y los handlers HTTP en `backend/app/routes.py`.
- Mantener las rutas como adaptadores HTTP: validan parámetros, llaman a servicios y construyen las respuestas.
- No iniciar una separación masiva como parte de un cambio no relacionado. Refactorizar de forma incremental y conservar los contratos existentes.
- Actualizar las pruebas y verificar que los endpoints mantienen sus respuestas y códigos HTTP.
