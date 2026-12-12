# language: es
@black @manual
Característica: Ciclo de vida del reporte móvil
  Estos casos se ejecutan manualmente en la app móvil y el dashboard
  administrativo. El pipeline automático no los marca como aprobados.

  Escenario: BB-01 Acceso de los roles de prueba
    Dado que hay una cuenta ciudadana y una cuenta administradora habilitadas
    Cuando inicio sesión en la app con la cuenta ciudadana
    Y abro el flujo de creación de reportes
    Y inicio sesión en el dashboard con la cuenta administradora
    Entonces ambas interfaces muestran sus funciones correspondientes

  Escenario: BB-02 Impedir el envío sin fotografía
    Dado que inicié sesión como ciudadano y abrí el formulario de reporte
    Cuando completo la descripción y selecciono una ubicación sin adjuntar foto
    Y intento enviar el reporte
    Entonces la app indica que la fotografía es obligatoria
    Y el reporte no se envía y el formulario permanece abierto

  Escenario: BB-03 Impedir el envío sin ubicación
    Dado que inicié sesión como ciudadano y abrí el formulario de reporte
    Cuando completo la descripción y adjunto una foto sin seleccionar ubicación
    Y intento enviar el reporte
    Entonces la app indica que debo seleccionar la ubicación en el mapa
    Y el reporte no se envía y el formulario permanece abierto

  Escenario: BB-04 Crear un reporte y verificarlo en el dashboard
    Dado que la app está abierta como ciudadano y el dashboard como administrador
    Cuando creo y envío un reporte con foto, ubicación y una marca única
    Entonces la app confirma el envío
    Y el dashboard muestra un único reporte con los datos enviados y estado Pendiente

  Escenario: BB-05 Respuesta del administrador visible para el usuario
    Dado que existe un reporte del ciudadano visible en ambas interfaces
    Cuando el administrador responde desde la conversación del dashboard
    Entonces el ciudadano recibe la notificación de respuesta
    Y puede abrir la conversación y ver el mensaje del equipo

  Escenario: BB-06 Respuesta del usuario y persistencia del historial
    Dado que la conversación del reporte está abierta en la app y el dashboard
    Cuando el ciudadano envía un mensaje de seguimiento
    Entonces el dashboard recibe el mensaje sin duplicarlo
    Y ambos mensajes permanecen en orden y con el remitente correcto al reabrir

  Escenario: BB-07 El estado del reporte persiste en ambas interfaces
    Dado que existe un reporte visible en el dashboard y en la app
    Cuando el administrador cambia el estado a En Proceso y recarga el dashboard
    Entonces el dashboard conserva el nuevo estado
    Y Mis Reportes muestra En Proceso al volver a cargar la lista

  @propuesto
  Escenario: BB-08 Registrar un ciudadano nuevo e iniciar sesión
    Dado que tengo un correo de prueba único y acceso a su buzón
    Cuando registro una cuenta ciudadana con datos válidos
    Entonces la app confirma el registro o indica que debo verificar el correo
    Cuando verifico el correo si es necesario e inicio sesión con esa cuenta
    Entonces la app abre el mapa con la sesión del nuevo ciudadano
