// Base de palabras mágicas. Separá las palabras con comas o saltos de línea.
// "Todas" mezcla las tres listas.
(() => {
  const lista = (texto) => [...new Set(texto.split(/[,\n]/).map((p) => p.trim()).filter(Boolean))];

  window.PALABRAS = {
    facil: lista(`
      perro, gato, caballo, vaca, chancho, oveja, gallina, pollito, pato, conejo,
      ratón, pez, pájaro, mariposa, abeja, hormiga, araña, caracol, rana, tortuga,
      serpiente, león, tigre, elefante, jirafa, mono, oso, cebra, cocodrilo, delfín,
      ballena, tiburón, pulpo, pingüino, loro, búho, burro, camello, canguro, hipopótamo,
      foca, gusano, mosquito, dinosaurio,

      manzana, banana, naranja, frutilla, uva, sandía, pera, limón, durazno, cereza,
      ananá, zanahoria, tomate, papa, choclo, lechuga, pan, queso, leche, huevo,
      manteca, helado, chocolate, torta, galletita, caramelo, chupetín, pizza, hamburguesa, empanada,
      milanesa, fideos, arroz, sopa, pochoclo, medialuna, alfajor, sándwich, jugo, pollo,
      salchicha, ensalada,

      casa, cama, silla, mesa, puerta, ventana, escalera, lámpara, espejo, almohada,
      reloj, teléfono, televisor, heladera, cuchara, tenedor, cuchillo, plato, vaso, taza,
      olla, llave, tijera, lápiz, cuaderno, libro, mochila, paraguas, anteojos, sombrero,
      gorra, zapato, zapatilla, medias, remera, pantalón, campera, bufanda, guantes, pijama,
      cepillo de dientes, jabón, toalla, peine, globo, pelota, muñeca, robot, barrilete, dado,
      vela, linterna, escoba, balde, pala,

      auto, colectivo, tren, avión, barco, bicicleta, moto, camión, helicóptero, cohete,
      sol, luna, estrella, nube, lluvia, nieve, árbol, flor, montaña, playa,
      mar, río, isla, arena, piedra, fuego, hielo, arcoíris, plaza, escuela,
      parque, hamaca, tobogán, calesita, pileta, castillo, granja,

      bebé, payaso, bombero, policía, doctor, maestra, pirata, princesa, rey, bruja,
      fantasma, mago, Papá Noel,

      mano, pie, nariz, boca, ojo, oreja, diente, pelo, panza
    `),

    media: lista(`
      cumpleaños, Navidad, vacaciones, carnaval, picnic, campamento, disfraz, piñata, casamiento, cuento,

      aeropuerto, biblioteca, museo, zoológico, supermercado, cine, circo, teatro, estadio, farmacia,
      panadería, kiosco, peluquería, hospital, puerto, faro, puente, túnel, cueva, volcán,
      desierto, selva, bosque, lago, cascada, glaciar,

      astronauta, extraterrestre, planeta, cometa, telescopio,
      vampiro, sirena, unicornio, dragón, gigante, duende, momia, zombi, hada, superhéroe,
      Ratón Pérez, Reyes Magos,

      cocinero, peluquero, cartero, carpintero, jardinero, piloto, dentista, veterinario, bailarina, cantante,
      científico, detective, árbitro, arquero,

      fútbol, básquet, tenis, natación, ajedrez, karate, patinaje, surf,

      semáforo, ambulancia, submarino, tractor, patineta, monopatín, ascensor, globo aerostático, paracaídas, trineo,

      mapa, brújula, microscopio, imán, termómetro, calculadora, auriculares, control remoto, cámara de fotos, parlante,
      enchufe, ventilador, microondas, lavarropas, aspiradora, plancha, tostadora, licuadora, sartén, mantel,
      alfombra, sillón, cortina, inodoro, ducha, bañadera, chimenea, buzón, timbre, candado,
      martillo, destornillador, regadera, maceta, rompecabezas,

      mate, termo, dulce de leche, asado,

      guitarra, piano, violín, trompeta, flauta, tambor, micrófono,

      corona, varita mágica, capa, espada, escudo, tesoro,
      telaraña, nido, colmena, pluma,
      tormenta, rayo, viento, niebla,
      bandera, medalla, trofeo,
      reposera, sombrilla, ojotas, malla, antiparras
    `),

    dificil: lista(`
      sombra, eco, sueño, pesadilla, secreto, cosquillas, hipo, bostezo, estornudo, recuerdo,
      suerte, sorpresa, miedo, vergüenza, aburrimiento,

      reflejo, laberinto, horizonte, madrugada, mediodía, feriado, propina, vuelto, contraseña, wifi,
      gravedad, electricidad, oxígeno,

      iceberg, eclipse, huracán, oasis, fósil, esqueleto, meteorito, agujero negro, constelación, terremoto,

      jeroglífico, pirámide, espantapájaros, molino, rascacielos, castillo de arena,

      calendario, cronómetro, alcancía, billetera, pasaporte, valija,

      apagón, mudanza, siesta, sobremesa, merienda, picada,

      gaucho, tango, Obelisco, Mafalda, Mundial, hinchada,

      videojuego, selfie, emoji, dibujitos,

      tatuaje, cicatriz, ombligo, codo, ceja, pestaña,

      dominó, truco, escondidas, rayuela,

      semilla, raíz, cosecha, frontera
    `),
  };
})();
