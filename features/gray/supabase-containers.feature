# language: es
@gray @automated @api
Característica: Consulta de contenedores en Supabase
  Como cliente de UbiContainer
  Quiero consultar los contenedores disponibles
  Para comprobar que la API entrega datos con coordenadas válidas

  Escenario: La lista de contenedores contiene coordenadas válidas
    Dado que están configuradas la URL y la clave publicable del proyecto Supabase
    Cuando consulto la lista de contenedores
    Entonces la API responde correctamente
    Y cada elemento contiene identificador, tipo y coordenadas dentro de rango

  Escenario: Los contenedores usan tipos reconocidos por el dashboard
    Dado que están configuradas la URL y la clave publicable del proyecto Supabase
    Cuando consulto la lista de contenedores
    Entonces la API responde correctamente
    Y cada contenedor tiene un tipo reconocido por el dashboard

  Escenario: Un visitante anónimo no puede consultar mensajes de reportes
    Dado que están configuradas la URL y la clave publicable del proyecto Supabase
    Cuando consulto mensajes sin iniciar sesión
    Entonces Supabase deniega el acceso anónimo a los mensajes
