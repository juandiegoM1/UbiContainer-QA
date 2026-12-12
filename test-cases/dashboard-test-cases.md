# Catálogo QA del dashboard

Este catálogo separa los casos automatizados de los casos manuales y de las
pruebas internas. Un caso documentado no se considera aprobado hasta que se
ejecuta y se registra su evidencia.

## Resumen

- **Caja negra automatizada:** 16 escenarios Cucumber de interfaz.
- **Caja negra manual:** 10 flujos administrativos en
  `features/manual/dashboard-admin.feature`.
- **Caja gris automatizada:** 16 escenarios Cucumber para FastAPI y Supabase.
- **Caja blanca documentada:** 10 casos de unidad/integración interna para
  ejecutar junto al código del dashboard.
- **Total del catálogo del dashboard/API:** 52 casos; 32 se ejecutan en el
  pipeline Jenkins actual. Los casos móviles heredados no forman parte de este
  conteo ni del pipeline.

## Caja negra automatizada — login y seguridad visible

Los 16 escenarios están en `features/black/dashboard-login.feature`:

1. Mostrar el formulario de acceso.
2. Exigir correo.
3. Exigir contraseña.
4. Rechazar formato de correo inválido en el navegador.
5. Ocultar visualmente la contraseña.
6. Exigir correo antes de iniciar recuperación.
7. Mostrar recuperación al recibir `?type=recovery`.
8. Mostrar recuperación al recibir `#type=recovery`.
9. Rechazar contraseñas de recuperación menores de seis caracteres.
10. Rechazar contraseñas de recuperación que no coinciden.
11–16. Redirigir al login al abrir sin sesión cada ruta: dashboard,
contenedores, mapa, reportes, alertas y configuración.

## Caja negra manual — administrador autenticado

Los 10 escenarios BBD-01 a BBD-10 están en
`features/manual/dashboard-admin.feature`. Cubren acceso, indicadores,
búsqueda y filtros, mapa, estados de reportes, mensajería, alertas y
preferencias. Los escenarios BBD-07 y BBD-08 modifican datos: requieren
reportes de prueba en un entorno QA aislado y limpieza autorizada.

## Caja gris automatizada — contratos de API

Los 16 escenarios etiquetados `@gray @automated` están en
`features/gray/`:

- **FastAPI (13):** disponibilidad y formato JSON, colección y campos de
  contenedores, rangos de coordenadas, tipos, protección de lecturas/escrituras
  y validación de datos de registro.
- **Supabase REST (3):** forma y coordenadas de contenedores, tipos admitidos
  por el dashboard y denegación de acceso anónimo a mensajes.

Estas pruebas utilizan únicamente consultas de lectura o solicitudes de
escritura sin credenciales que deben ser rechazadas. No crean cuentas ni
modifican datos.

## Caja blanca documentada — código del dashboard

Estos casos necesitan el código fuente y deben implementarse/ejecutarse con
Vitest en `web_dashboard`; el repositorio QA no contiene el código de la
aplicación y Jenkins no los cuenta como ejecutados.

| ID | Unidad / comportamiento | Resultado esperado |
| --- | --- | --- |
| WB-01 | Normalización de capacidad: ausente, no finita, decimal y fuera de rango | Valor finito entero entre 0 y 100 |
| WB-02 | Estado de capacidad en 0, 69, 70, 99 y 100 por ciento | Etiqueta y alerta coherentes con el umbral de 70 |
| WB-03 | Contenedor fuera de servicio con capacidad alta | No genera alerta operativa |
| WB-04 | Construcción y orden de la lista de alertas | Solo alertas activas, descendentes por capacidad, sin mutar entrada |
| WB-05 | Detección de alertas nuevas entre dos lecturas | Solo IDs que no estaban en el conjunto previo |
| WB-06 | Normalización de búsqueda | Recorta espacios, ignora mayúsculas y marcadores `#` iniciales |
| WB-07 | Búsqueda por ID, nombre y tipo, incluido nombre nulo | Coincidencias correctas sin falsos positivos |
| WB-08 | Validación de sesión almacenada | JSON corrupto o rol no permitido se elimina y no autoriza acceso |
| WB-09 | Permisos de navegación por rol y ruta | Solo las rutas autorizadas están disponibles |
| WB-10 | Actualización optimista del estado de reporte | Error remoto restaura el valor previo y muestra error |

## Jenkins y reportes

El pipeline ejecuta los 32 escenarios automatizados. El plugin Jenkins
**Cucumber Reports** convierte
`test-results/cucumber/cucumber-report.json` en el reporte HTML de ejecución.
El informe estático `reports/informe-pruebas.html` resume este catálogo; no es
un resultado de ejecución. Los resultados de caja blanca se mantienen
separados hasta que sus pruebas Vitest estén disponibles y ejecutadas junto al
código del dashboard.
