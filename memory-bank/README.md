# Banco de memoria del proyecto

Documentación modular mantenida a partir del código, configuración y pruebas del repositorio. Si hay discrepancias, el código y las pruebas actuales son la fuente de verdad; registra aquí el desajuste como gap en vez de asumir que la documentación antigua es correcta.

## Documentos

- [Producto y alcance](./product.md): propósito, capacidades y límites observables.
- [Arquitectura y stack](./architecture.md): servicios, tecnologías, dependencias y flujo de datos.
- [Estado actual y prioridades](./status.md): funcionalidad verificada, gaps y próximos pasos.
- [Convenciones y decisiones](./conventions.md): prácticas de trabajo y reglas vigentes.
- [Especificación SSD](./specification.md): contrato API y desajustes de filtros por fecha, alertas y comparativa B2B/B2C.

## Cómo mantenerlo

Al cambiar funcionalidades, configuración, dependencias o convenciones, actualiza el documento correspondiente en el mismo cambio. Distingue hechos comprobados de inferencias y enlaza archivos o pruebas que los respalden. No presentes datos simulados como datos reales ni supongas que una funcionalidad existe solo porque aparece en `verification.md` o en una regla propuesta.
