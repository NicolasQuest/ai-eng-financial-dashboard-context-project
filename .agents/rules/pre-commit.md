# Validaciones antes de commit

## Alcance

Aplica a la configuración de hooks que validan cambios preparados para commit.

## Justificación

Las comprobaciones que solo se ejecutan manualmente pueden omitirse. Los hooks permiten detectar errores frecuentes antes de que los cambios se integren.

## Guía específica del proyecto

- Si se incorpora validación automática previa al commit, centralizarla en `.pre-commit-config.yaml`.
- Configurar los hooks para ejecutar `ruff` en los archivos Python afectados y ESLint en los archivos TypeScript pertinentes.
- Limitar cada hook a los archivos compatibles y evitar ejecutar cambios automáticos que alteren archivos no relacionados.
- Documentar cómo instalar y ejecutar los hooks localmente.
- Los hooks complementan las pruebas y la revisión; no sustituyen la ejecución de las validaciones pertinentes del proyecto.
