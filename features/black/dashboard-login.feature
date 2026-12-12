# language: es
@black @automated @web @dashboard
Característica: Acceso público y protección del dashboard
  Como usuario del dashboard
  Quiero que el acceso y la recuperación validen mis datos
  Para que las páginas administrativas no queden expuestas

  Antecedentes:
    Dado que el dashboard web está disponible

  Escenario: La pantalla de inicio muestra el formulario de acceso
    Cuando abro la pantalla de inicio de sesión
    Entonces se muestra el formulario de acceso

  Escenario: El inicio de sesión exige un correo electrónico
    Cuando intento continuar sin escribir un correo
    Entonces el campo de correo indica que es obligatorio

  Escenario: El inicio de sesión exige una contraseña
    Cuando intento continuar con un correo válido y sin contraseña
    Entonces el campo de contraseña indica que es obligatorio

  Escenario: El navegador rechaza un correo con formato inválido
    Cuando ingreso un correo inválido e intento iniciar sesión
    Entonces el navegador bloquea el envío por formato de correo

  Escenario: La contraseña de acceso se muestra como campo protegido
    Cuando abro la pantalla de inicio de sesión
    Entonces el valor de contraseña no se muestra en pantalla

  Escenario: La recuperación solicita un correo antes de continuar
    Cuando solicito recuperar la contraseña sin indicar correo
    Entonces se solicita el correo y se muestra el error de recuperación

  Escenario: El enlace de recuperación por consulta abre el formulario nuevo
    Dado que abro la recuperación mediante el parámetro de consulta
    Entonces se muestra el formulario de cambio de contraseña

  Escenario: El enlace de recuperación por fragmento abre el formulario nuevo
    Dado que abro la recuperación mediante el fragmento de URL
    Entonces se muestra el formulario de cambio de contraseña

  Escenario: La recuperación rechaza una contraseña menor a seis caracteres
    Dado que abro la recuperación mediante el parámetro de consulta
    Cuando envío una contraseña nueva de menos de seis caracteres
    Entonces el navegador bloquea el envío por longitud mínima de contraseña

  Escenario: La recuperación rechaza contraseñas diferentes
    Dado que abro la recuperación mediante el parámetro de consulta
    Cuando envío dos contraseñas nuevas diferentes
    Entonces se indica que las contraseñas no coinciden

  Esquema del escenario: Las rutas administrativas requieren una sesión
    Cuando intento abrir la ruta protegida "<ruta>" sin sesión
    Entonces el dashboard redirige al formulario de acceso

    Ejemplos:
      | ruta             |
      | /dashboard       |
      | /contenedores    |
      | /mapa            |
      | /reportes        |
      | /alertas         |
      | /configuracion   |
