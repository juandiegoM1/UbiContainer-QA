# language: es
@black @automated @web
Característica: Acceso al dashboard administrativo
  Como administrador
  Quiero abrir la pantalla de inicio de sesión
  Para acceder al dashboard

  Escenario: La pantalla de inicio carga y exige correo antes de enviar
    Dado que el dashboard web está disponible
    Cuando abro la pantalla de inicio de sesión
    Entonces se muestra el formulario de acceso
    Cuando intento continuar sin escribir un correo
    Entonces el campo de correo indica que es obligatorio
