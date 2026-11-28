# Calidad y lint del backend Python

## Alcance

Aplica al código y las pruebas Python en `backend/`.

## Justificación

El frontend dispone de ESLint, pero el backend no tiene un linter equivalente. Sin una validación automatizable, los problemas de estilo y algunos errores evitables dependen de revisiones manuales.

## Guía específica del proyecto

- Usar `ruff` como linter del backend cuando se incorpore o modifique la configuración de calidad Python.
- Declarar la dependencia y configuración de forma reproducible, preferiblemente en `backend/requirements.txt` y en un archivo de configuración del proyecto.
- Documentar un comando directo para ejecutar el lint del backend.
- Corregir los hallazgos relacionados con el cambio; no aprovechar una tarea funcional para reformatear sin necesidad todo el repositorio.
- Ejecutar `ruff check` sobre el backend y sus pruebas al validar cambios Python, e informar si no pudo ejecutarse.
