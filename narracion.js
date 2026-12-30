// Lo que dice el narrador. Si existe audio/<clave>.mp3 se reproduce ese archivo;
// si no, el navegador lee el texto con su propia voz.
// herramientas/generar_audios.py lee este objeto como JSON: comillas dobles y sin coma al final.
window.NARRACION = {
  "prueba": "¡Hola! Soy el narrador de Werewords. Si me escuchan bien, están listos para jugar.",
  "noche": "Cae la noche en el pueblo. Todos los jugadores deben cerrar los ojos.",
  "alcalde-abre": "Ahora, el alcalde debe abrir los ojos y elegir la palabra mágica.",
  "alcalde-cierra": "El alcalde debe cerrar los ojos.",
  "vidente-abre": "Ahora, el vidente debe abrir los ojos y mirar la palabra mágica.",
  "vidente-cierra": "El vidente debe cerrar los ojos.",
  "lobo-abre": "Ahora, el hombre lobo debe abrir los ojos y mirar la palabra mágica.",
  "lobos-abren": "Ahora, los hombres lobo deben abrir los ojos, reconocerse entre ellos y mirar la palabra mágica.",
  "lobo-cierra": "El hombre lobo debe cerrar los ojos.",
  "lobos-cierran": "Los hombres lobo deben cerrar los ojos.",
  "dia": "Amanece en el pueblo. Todos pueden abrir los ojos. ¡A jugar!",
  "queda-un-minuto": "¡Queda un minuto!",
  "quedan-30": "¡Quedan treinta segundos!",
  "tiempo-agotado": "¡Se acabó el tiempo! No adivinaron la palabra mágica.",
  "sin-fichas": "¡Se terminaron las fichas de sí y no! No adivinaron la palabra mágica.",
  "debate": "Tienen un minuto para descubrir al hombre lobo. El alcalde ya puede hablar. Pueden decir qué rol tienen, o mentir, pero nadie puede mostrar su carta.",
  "votar": "¡Se acabó el debate! Cuando cuente hasta tres, todos señalen a quien crean que es hombre lobo.",
  "uno": "Uno.",
  "dos": "Dos.",
  "tres": "¡Tres!",
  "revelar-votados": "El más votado da vuelta su carta. Si hay empate, todos los empatados la dan vuelta.",
  "adivinaron-lobo": "¡Adivinaron la palabra mágica! El hombre lobo debe mostrar su carta. Tiene quince segundos para descubrir quién es el vidente.",
  "adivinaron-lobos": "¡Adivinaron la palabra mágica! Los hombres lobo deben mostrar sus cartas. Tienen quince segundos para descubrir quién es el vidente.",
  "senalar-lobo": "¡Tiempo! El hombre lobo debe señalar a quien crea que es el vidente.",
  "senalar-lobos": "¡Tiempo! Cada hombre lobo debe señalar a quien crea que es el vidente.",
  "revelar-senalados": "Los jugadores señalados dan vuelta su carta.",
  "gana-aldea": "¡Ganó la aldea!",
  "ganan-lobos": "¡Ganaron los hombres lobo!"
};
