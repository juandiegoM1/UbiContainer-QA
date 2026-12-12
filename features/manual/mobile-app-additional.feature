# language: es
@black @manual @mobile
Característica: Flujos móviles adicionales de UbiContainer
  Estos casos amplían el ciclo de vida móvil existente y se ejecutan manualmente.

  Antecedentes:
    Dado que se usa la versión vigente de la app en un entorno QA aislado
    Y las cuentas, contenedores, fotografías y ubicaciones son datos de prueba autorizados

  Escenario: MOB-02 Impedir el inicio de sesión con campos vacíos
    Cuando intento iniciar sesión sin correo ni contraseña
    Entonces la aplicación solicita ingresar ambos datos
    Y permanece en la pantalla de inicio de sesión

  Escenario: MOB-03 Rechazar credenciales inválidas
    Dado que estoy en la pantalla de inicio de sesión
    Cuando ingreso credenciales inválidas
    Entonces la aplicación muestra un mensaje de error
    Y no abre el mapa ni crea una sesión

  Escenario: MOB-04 Validar campos obligatorios del registro
    Dado que abro el formulario de registro
    Cuando intento registrarme dejando vacío el nombre o el correo
    Entonces se indican los campos obligatorios
    Y el formulario no se envía

  Escenario: MOB-05 Rechazar una contraseña menor al mínimo permitido
    Dado que completo los campos obligatorios del registro
    Cuando ingreso una contraseña de menos de seis caracteres
    Entonces la aplicación indica que se requieren al menos seis caracteres
    Y no envía el formulario

  Escenario: MOB-06 Rechazar contraseñas de registro diferentes
    Dado que completo el formulario de registro
    Cuando ingreso valores diferentes en contraseña y confirmación
    Entonces la aplicación indica que las contraseñas no coinciden
    Y no crea la cuenta

  @qa-data
  Escenario: MOB-07 Registrar una cuenta de prueba sin número de celular
    Dado que dispongo de un correo único en el entorno QA
    Cuando completo los campos obligatorios y dejo vacío el celular opcional
    Y confirmo el registro
    Entonces la cuenta se registra correctamente
    Y si el registro devuelve una sesión, se abre el mapa principal
    Y si se requiere verificar el correo, la app lo indica y no abre el mapa todavía
    Y la cuenta queda identificada para su limpieza autorizada

  Escenario: MOB-08 Mostrar el estado vacío de Mis Reportes
    Dado que inicié sesión con una cuenta de prueba sin reportes
    Cuando abro Mis Reportes
    Entonces se muestra el mensaje de que todavía no hay reportes
    Y no aparecen reportes de otra cuenta

  Escenario: MOB-09 Buscar un contenedor por identificador o nombre
    Dado que el mapa cargó contenedores conocidos del entorno QA
    Cuando busco un contenedor por identificador o nombre
    Entonces el mapa muestra el contenedor coincidente
    Y al limpiar la búsqueda vuelven los resultados disponibles

  Esquema del escenario: MOB-10 Filtrar contenedores por tipo
    Dado que el mapa cargó contenedores de distintos tipos
    Cuando filtro los contenedores por "<tipo>"
    Entonces solo se muestran contenedores de ese tipo
    Y al seleccionar todos vuelven a mostrarse los tipos disponibles

    Ejemplos:
      | tipo      |
      | verde     |
      | naranja   |
      | soterrado |

  Escenario: MOB-11 Impedir crear un reporte de contenedor sin seleccionarlo
    Dado que hay contenedores disponibles en el mapa
    Cuando abro Crear Reporte sin seleccionar un contenedor
    Y intento crear el reporte
    Entonces la aplicación solicita seleccionar un contenedor
    Y no agrega un reporte a Mis Reportes

  @qa-data
  Esquema del escenario: MOB-12 Crear un reporte para cada tipo de problema del contenedor
    Dado que seleccioné un contenedor de prueba
    Cuando elijo el problema "<tipo>"
    Y agrego un comentario de prueba
    Y creo el reporte
    Entonces la aplicación confirma que el reporte fue creado
    Y Mis Reportes muestra el tipo y el comentario elegidos

    Ejemplos:
      | tipo              |
      | Contenedor Lleno  |
      | Fuera de Servicio |
      | Otro Problema     |

  @qa-data
  Escenario: MOB-13 Cancelar la eliminación de un reporte local
    Dado que existe un reporte local pendiente en Mis Reportes
    Cuando selecciono Eliminar y cancelo la confirmación
    Entonces el reporte continúa en Mis Reportes

  @qa-data
  Escenario: MOB-14 Eliminar un reporte local pendiente
    Dado que existe un reporte local pendiente de prueba en Mis Reportes
    Cuando confirmo su eliminación
    Entonces el reporte desaparece de Mis Reportes
    Y no se elimina información fuera de la app de prueba

  Escenario: MOB-17 Tomar una fotografía y comprobar su vista previa
    Dado que abrí el formulario de reporte de vertedero
    Cuando tomo una fotografía de prueba con la cámara
    Entonces se muestra la vista previa de la fotografía seleccionada
    Y puedo continuar editando el reporte

  Escenario: MOB-18 Seleccionar una fotografía de la galería
    Dado que abrí el formulario de reporte de vertedero
    Cuando selecciono una fotografía de prueba de la galería
    Entonces se muestra la vista previa de la fotografía seleccionada
    Y puedo continuar editando el reporte

  Escenario: MOB-19 Cancelar el selector de fotografías
    Dado que abrí el formulario de reporte de vertedero
    Cuando cancelo la cámara o la selección de la galería
    Entonces el formulario sigue indicando que no hay foto seleccionada
    Y no se adjunta una imagen accidentalmente

  Escenario: MOB-20 Confirmar una ubicación seleccionada en el mapa
    Dado que abrí el selector de ubicación desde el formulario
    Cuando muevo el mapa a una ubicación aprobada para QA
    Y confirmo la ubicación
    Entonces vuelvo al formulario
    Y se muestran las coordenadas seleccionadas

  @qa-data
  Escenario: MOB-22 Mostrar un error cuando el backend no está disponible
    Dado que abrí el formulario con fotografía y ubicación de prueba
    Y el backend del entorno QA no está disponible
    Cuando intento enviar el reporte
    Entonces la aplicación muestra un mensaje de error
    Y no confirma el envío exitoso
    Y mantiene la aplicación operativa
