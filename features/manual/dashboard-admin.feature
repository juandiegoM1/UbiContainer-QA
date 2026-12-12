# language: es
@black @manual @web-dashboard
Característica: Flujos administrativos visibles del dashboard
  Estos casos se ejecutan manualmente con una cuenta autorizada y datos de QA.
  Los cambios de estado y mensajes deben usar reportes de prueba, nunca datos productivos.

  Escenario: BBD-01 Iniciar sesión y abrir el panel de control
    Dado que existe una cuenta administradora autorizada para QA
    Cuando ingreso al dashboard con credenciales válidas
    Entonces se muestra el panel de control y la navegación administrativa

  Escenario: BBD-02 Rechazar credenciales administrativas inválidas
    Dado que estoy en la pantalla de inicio de sesión del dashboard
    Cuando ingreso una contraseña incorrecta para la cuenta de prueba
    Entonces se muestra un error de acceso
    Y no se abre ninguna sección administrativa

  Escenario: BBD-03 Comparar el resumen con los datos del entorno QA
    Dado que inicié sesión como administradora de QA
    Cuando abro el panel de control
    Entonces los contadores de contenedores coinciden con la colección visible
    Y los reportes de hoy y pendientes coinciden con los reportes de prueba

  Escenario: BBD-04 Buscar y filtrar contenedores
    Dado que inicié sesión y existen contenedores conocidos en QA
    Cuando busco por identificador y nombre
    Y combino los filtros de tipo, estado y capacidad
    Entonces solo se muestran los contenedores que cumplen todos los filtros
    Cuando limpio los filtros
    Entonces vuelve a mostrarse la colección completa

  Escenario: BBD-05 Comparar los puntos del mapa con la lista de contenedores
    Dado que inicié sesión y hay contenedores con coordenadas conocidas en QA
    Cuando abro el mapa del dashboard
    Entonces los puntos corresponden a las coordenadas de la colección
    Y puedo regresar a la lista sin perder los datos consultados

  Escenario: BBD-06 Filtrar reportes por cada estado
    Dado que inicié sesión y existen reportes de prueba en varios estados
    Cuando selecciono Pendiente, En Proceso y Atendido por separado
    Entonces cada filtro muestra únicamente reportes del estado seleccionado

  Escenario: BBD-07 Cambiar el estado de un reporte de prueba
    Dado que inicié sesión y existe un reporte pendiente identificado como QA
    Cuando cambio el estado del reporte a En Proceso
    Entonces el dashboard confirma el estado actualizado
    Y el nuevo estado permanece después de recargar la página

  Escenario: BBD-08 Responder al usuario desde la conversación del reporte
    Dado que inicié sesión y existe una conversación de reporte de prueba
    Cuando envío una respuesta desde el detalle del reporte
    Entonces el mensaje aparece una sola vez en la conversación
    Y se muestra el remitente y el orden correcto

  Escenario: BBD-09 Mostrar alertas según capacidad y estado operativo
    Dado que inicié sesión y existen contenedores de prueba bajo y sobre el umbral
    Cuando abro la sección de alertas
    Entonces los contenedores al 70 por ciento o más aparecen como alerta
    Y los contenedores fuera de servicio no aparecen como alerta activa

  Escenario: BBD-10 Guardar y restaurar preferencias del dashboard
    Dado que inicié sesión y abrí la configuración
    Cuando cambio el tema y el idioma
    Entonces las preferencias se conservan después de recargar la página
    Cuando restauro los valores predeterminados
    Entonces se recuperan el tema claro y el idioma español
