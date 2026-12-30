// Reglas oficiales de Werewords que comparten la app (index.html) y la página de impresión (cartas.html).
window.REGLAS = (() => {
  const ROLES = {
    alcalde: {
      nombre: "Alcalde",
      plural: "Alcaldes",
      emoji: "🎩",
      color: "#b07d00",
      equipo: "Equipo según tu rol secreto",
      texto:
        "¡Mostrá esta carta! Tomá la carta del centro: ese es tu rol secreto. Elegís la palabra mágica y respondés solo con fichas.",
    },
    vidente: {
      nombre: "Vidente",
      plural: "Videntes",
      emoji: "🔮",
      color: "#7a3fc0",
      equipo: "Equipo aldea",
      texto:
        "Conocés la palabra mágica. Ayudá a la aldea a adivinarla… sin que los hombres lobo descubran que sos vos.",
    },
    lobo: {
      nombre: "Hombre lobo",
      plural: "Hombres lobo",
      emoji: "🐺",
      color: "#b3261e",
      equipo: "Equipo lobos",
      texto:
        "Conocés la palabra mágica. Confundí a la aldea para que no la adivine. Si igual la adivinan, ¡descubrí al vidente!",
    },
    aldeano: {
      nombre: "Aldeano",
      plural: "Aldeanos",
      emoji: "🧑‍🌾",
      color: "#2e7d32",
      equipo: "Equipo aldea",
      texto:
        "Hacé preguntas de sí o no para adivinar la palabra mágica. Si no la adivinan, ¡descubrí al hombre lobo!",
    },
  };

  const MIN_JUGADORES = 3;
  const MAX_JUGADORES = 20;

  function cantidadLobos(jugadores) {
    if (jugadores >= 12) return 3;
    if (jugadores >= 7) return 2;
    return 1;
  }

  // Se usa una carta más que jugadores: la que sobra queda en el centro y es el rol secreto del alcalde.
  function armarMazo(jugadores) {
    const lobo = cantidadLobos(jugadores);
    return { alcalde: 1, vidente: 1, lobo, aldeano: jugadores + 1 - 2 - lobo };
  }

  return { ROLES, MIN_JUGADORES, MAX_JUGADORES, cantidadLobos, armarMazo };
})();
