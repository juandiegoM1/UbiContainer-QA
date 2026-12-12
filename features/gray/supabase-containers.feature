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
