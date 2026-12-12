# language: es
@gray @automated @api @backend
Característica: API del backend UbiContainer
  Como cliente de UbiContainer
  Quiero recibir respuestas correctas de las rutas públicas y protegidas
  Para consultar datos y validar solicitudes sin modificar el entorno QA

  Antecedentes:
    Dado que el backend HTTP de UbiContainer está configurado

  Escenario: El endpoint raíz confirma que el backend está disponible
    Cuando consulto el estado del backend
    Entonces el backend responde HTTP 200
    Y la respuesta JSON del backend contiene un mensaje no vacío
    Y la respuesta del backend declara contenido JSON

  Escenario: La lista de contenedores se entrega como JSON
    Cuando consulto la colección de contenedores del backend
    Entonces el backend responde HTTP 200
    Y la respuesta de contenedores es una lista JSON

  Escenario: Cada contenedor expone sus datos esenciales
    Cuando consulto la colección de contenedores del backend
    Entonces el backend responde HTTP 200
    Y cada contenedor incluye los campos "id", "type", "latitude", "longitude"

  Escenario: Las coordenadas de los contenedores están dentro de rango geográfico
    Cuando consulto la colección de contenedores del backend
    Entonces el backend responde HTTP 200
    Y cada contenedor tiene latitud y longitud dentro de los límites geográficos

  Escenario: Los contenedores usan tipos reconocidos por la aplicación
    Cuando consulto la colección de contenedores del backend
    Entonces el backend responde HTTP 200
    Y todos los contenedores tienen un tipo permitido

  Escenario: No se puede crear un contenedor sin autenticación
    Cuando intento crear un contenedor en el backend sin autenticarme
    Entonces el backend responde HTTP 401

  Escenario: No se puede consultar el perfil sin autenticación
    Cuando consulto una ruta protegida del backend sin credenciales
    Entonces el backend responde HTTP 401

  Escenario: Un token inválido no permite consultar el perfil
    Cuando consulto una ruta protegida del backend con un token inválido
    Entonces el backend responde HTTP 401

  Escenario: No se puede crear un reporte de contenedor sin autenticación
    Cuando intento crear un reporte de contenedor en el backend sin autenticarme
    Entonces el backend responde HTTP 401

  Escenario: No se puede crear un reporte de vertedero sin autenticación
    Cuando intento crear un reporte de vertedero en el backend sin autenticarme
    Entonces el backend responde HTTP 401

  Escenario: El registro rechaza una dirección de correo inválida
    Cuando intento registrar un usuario en el backend con estos datos:
      | nombre_completo | correo          | celular  | contrasena |
      | QA Automatizado | correo-invalido | 70000000 | Prueba1234 |
    Entonces el backend responde HTTP 422

  Escenario: El registro rechaza una contraseña menor a seis caracteres
    Cuando intento registrar un usuario en el backend con estos datos:
      | nombre_completo | correo                  | celular  | contrasena |
      | QA Automatizado | qa-password@example.com | 70000000 | 12345      |
    Entonces el backend responde HTTP 422

  Escenario: El registro rechaza un número de celular con formato inválido
    Cuando intento registrar un usuario en el backend con estos datos:
      | nombre_completo | correo               | celular | contrasena |
      | QA Automatizado | qa-phone@example.com | abc-123 | Prueba1234 |
    Entonces el backend responde HTTP 422
