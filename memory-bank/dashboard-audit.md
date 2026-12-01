## frontend/src/App.tsx

App.tsx:46 - falta un enlace para saltar al contenido principal
App.tsx:49 - periodo fijo “2024 - Full Year” no corresponde necesariamente a los datos mostrados
App.tsx:52 - el error asíncrono no se anuncia a tecnologías de asistencia; añadir `role="alert"` o `aria-live="polite"`
App.tsx:37 - el mensaje de error no indica el siguiente paso para resolverlo
App.tsx:16 - `fetch` y manejo de respuesta están dentro del componente; migrar a `frontend/src/lib/api.ts` según la regla del proyecto y añadir pruebas
App.tsx:61 - los gráficos no tienen alternativa textual o tabular accesible

## frontend/src/components/dashboard/dashboard-header.tsx

dashboard-header.tsx:12 - icono decorativo sin `aria-hidden="true"`
dashboard-header.tsx:15 - título sin `text-wrap: balance` o `text-pretty`
dashboard-header.tsx:15 - contenido en inglés mientras el error está en español; unificar idioma
dashboard-header.tsx:7 - periodo predeterminado fijo y no localizado

## frontend/src/components/dashboard/kpi-row.tsx

kpi-row.tsx:18 - iconos KPI decorativos; ocultarlos en el render de `kpi-card.tsx:60`

## frontend/src/components/dashboard/kpi-card.tsx

kpi-card.tsx:60 - icono decorativo sin `aria-hidden="true"`
kpi-card.tsx:63 - valor KPI sin números tabulares
kpi-card.tsx:63 - valor KPI sin manejo explícito de contenido largo en anchos pequeños
kpi-card.tsx:44 - skeleton animado sin variante para `prefers-reduced-motion`

## frontend/src/components/dashboard/income-outcome-chart.tsx

income-outcome-chart.tsx:75 - estado vacío en inglés y sin orientación sobre qué hacer
income-outcome-chart.tsx:80 - gráfico sin alternativa tabular o resumen accesible
income-outcome-chart.tsx:91 - eje Y usa símbolo de moneda y formato de miles hardcodeados; usar `Intl.NumberFormat`
income-outcome-chart.tsx:42 - tooltip muestra etiquetas de serie sin localizar
income-outcome-chart.tsx:80 - verificar acceso por teclado y lector de pantalla; añadir alternativa accesible si Recharts no expone los datos

## frontend/src/components/dashboard/profit-percent-chart.tsx

profit-percent-chart.tsx:76 - estado vacío en inglés y sin orientación sobre qué hacer
profit-percent-chart.tsx:81 - gráfico sin alternativa tabular o resumen accesible
profit-percent-chart.tsx:44 - tooltip formatea el porcentaje con `toFixed` y texto fijo
profit-percent-chart.tsx:92 - eje Y formatea porcentaje sin atender al locale
profit-percent-chart.tsx:81 - verificar acceso por teclado y lector de pantalla; añadir alternativa accesible si Recharts no expone los datos

## frontend/src/components/ui/card.tsx

card.tsx:34 - `CardTitle` renderiza un `div`; usar un encabezado semántico con nivel apropiado
card.tsx:44 - asociar programáticamente `CardDescription` con el título cuando corresponda

## frontend/src/components/ui/skeleton.tsx

skeleton.tsx:7 - `animate-pulse` no respeta movimiento reducido

## frontend/src/lib/financial-utils.ts

financial-utils.ts:15 - mes formateado con locale fijo `en-US`; usar el locale de la interfaz
financial-utils.ts:72 - moneda fijada en USD; confirmar moneda del producto o parametrizarla
financial-utils.ts:79 - porcentaje concatenado manualmente; usar `Intl.NumberFormat`
financial-utils.ts:8 - agrupación mensual depende de la zona horaria local; confirmar que coincide con la zona horaria de los datos

## frontend/index.html

index.html:2 - `lang="en"` no coincide con los mensajes en español; definir idioma de interfaz
index.html:7 - título de pestaña genérico; sustituir por el nombre del dashboard
index.html:6 - falta `meta theme-color` acorde al fondo oscuro

## frontend/src/main.tsx

✓ pass