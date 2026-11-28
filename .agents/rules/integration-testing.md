# Pruebas de integración frontend-backend

## Alcance

Aplica a funcionalidades cuya operación depende tanto del frontend como del backend, incluyendo la comunicación mediante el proxy de Vite o la configuración de URL de API.

## Justificación

Las pruebas unitarias separadas no verifican que la interfaz pueda comunicarse con la API ni que represente correctamente una respuesta real.

## Guía específica del proyecto

- Al añadir o cambiar una funcionalidad que cruce frontend y backend, evaluar una prueba de integración o E2E que cubra esa interacción.
- Para una prueba E2E, verificar al menos que el dashboard obtiene datos de `/api/metrics` y muestra el estado esperado.
- Usar Playwright u otra herramienta de pruebas compatible con la configuración existente; documentar cómo se ejecuta.
- Mantener la prueba reproducible y evitar depender de servicios externos o datos variables.
- Si una tarea modifica una funcionalidad transversal y no es viable añadir la prueba, dejar constancia del motivo y de la validación alternativa realizada.
