(() => {
  "use strict";

  const { ROLES, MIN_JUGADORES, MAX_JUGADORES, cantidadLobos, armarMazo } = window.REGLAS;

  const SEGUNDOS_VER_PALABRA = 7;
  const SEGUNDOS_PARA_RECONOCERSE = 4;
  const SEGUNDOS_CAZA = 15;
  const SEGUNDOS_DEBATE = 60;
  const PAUSA_ENTRE_TURNOS = 2500;

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  // ------------------------------------------------------------------ guardado

  function leer(clave, porDefecto) {
    try {
      return JSON.parse(localStorage.getItem(`werewords:${clave}`)) ?? porDefecto;
    } catch {
      return porDefecto;
    }
  }

  function guardar(clave, valor) {
    try {
      localStorage.setItem(`werewords:${clave}`, JSON.stringify(valor));
    } catch {
      // Sin almacenamiento (modo privado): se juega igual, solo no se recuerda.
    }
  }

  const ajustes = {
    jugadores: 6,
    minutos: 4,
    opciones: 2,
    dificultad: "facil",
    ambiente: true,
    ...leer("ajustes", {}),
  };
  const marcador = { aldea: 0, lobos: 0, ...leer("marcador", {}) };
  let palabraMagica = "";

  // -------------------------------------------------------------- cancelación
  // Todo lo que se espera (un audio, un tiempo, un toque) queda registrado acá,
  // así un cambio de pantalla corta la secuencia que estaba en curso.

  const CANCELADO = Symbol("cancelado");
  const pendientes = new Set();

  function cancelable(ejecutar) {
    const promesa = new Promise((resolver, rechazar) => {
      let limpiar = () => {};
      const cancelar = () => {
        limpiar();
        rechazar(CANCELADO);
      };
      pendientes.add(cancelar);
      ejecutar(
        (valor) => {
          pendientes.delete(cancelar);
          resolver(valor);
        },
        (fn) => {
          limpiar = fn;
        },
      );
    });
    promesa.catch(() => {});
    return promesa;
  }

  function cancelarTodo() {
    const lista = [...pendientes];
    pendientes.clear();
    lista.forEach((cancelar) => cancelar());
    narrador.callar();
  }

  function secuencia(fn) {
    return async (...args) => {
      try {
        await fn(...args);
      } catch (error) {
        if (error !== CANCELADO) console.error(error);
      }
    };
  }

  const esperar = (ms) =>
    cancelable((listo, alCancelar) => {
      const id = setTimeout(listo, ms);
      alCancelar(() => clearTimeout(id));
    });

  // ----------------------------------------------------------------- narrador

  const narrador = (() => {
    const audio = new Audio();
    const sinArchivo = new Set();
    const hayVozDelNavegador = "speechSynthesis" in window;
    let terminar = null;
    let voz = null;
    let enunciado = null;

    function elegirVoz() {
      const preferencia = ["es-ar", "es-419", "es-us", "es-mx", "es-es"];
      const rango = (v) => {
        const i = preferencia.indexOf(v.lang.toLowerCase().replace("_", "-"));
        return i === -1 ? preferencia.length : i;
      };
      const voces = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("es"));
      voz = voces.sort((a, b) => rango(a) - rango(b))[0] ?? null;
    }

    if (hayVozDelNavegador) {
      elegirVoz();
      speechSynthesis.addEventListener("voiceschanged", elegirVoz);
    }

    function hablar(texto, listo) {
      if (!hayVozDelNavegador) return listo();
      enunciado = new SpeechSynthesisUtterance(texto);
      enunciado.lang = voz?.lang ?? "es-AR";
      if (voz) enunciado.voice = voz;
      enunciado.rate = 0.95;
      // Algunos navegadores no avisan cuando terminan de hablar.
      const respaldo = setTimeout(listo, 3000 + texto.length * 110);
      enunciado.onend = enunciado.onerror = () => {
        clearTimeout(respaldo);
        listo();
      };
      speechSynthesis.speak(enunciado);
    }

    function decir(clave) {
      callar();
      const texto = window.NARRACION[clave] ?? "";
      $("#subtitulo").textContent = texto;
      return cancelable((resolver) => {
        let hecho = false;
        let fallado = false;
        const listo = () => {
          if (hecho) return;
          hecho = true;
          if (terminar === listo) terminar = null;
          resolver();
        };
        terminar = listo;
        if (sinArchivo.has(clave)) return hablar(texto, listo);

        const fallo = () => {
          if (hecho || fallado) return;
          fallado = true;
          sinArchivo.add(clave);
          audio.onended = audio.onerror = null;
          hablar(texto, listo);
        };
        audio.onended = listo;
        audio.onerror = fallo;
        audio.src = `audio/${clave}.mp3`;
        audio.play().catch((error) => {
          if (error.name !== "AbortError") fallo();
        });
      });
    }

    function callar() {
      audio.onended = audio.onerror = null;
      audio.pause();
      if (hayVozDelNavegador) speechSynthesis.cancel();
      const fin = terminar;
      terminar = null;
      fin?.();
    }

    // iOS solo deja hablar al navegador si el primer intento ocurre dentro de un toque.
    function desbloquear() {
      if (hayVozDelNavegador) speechSynthesis.speak(new SpeechSynthesisUtterance(""));
    }

    return { decir, callar, desbloquear };
  })();

  // ------------------------------------------------------------------ sonidos

  // En iPhone, sin esto los pitidos no suenan si el celular está en silencio.
  if (navigator.audioSession) navigator.audioSession.type = "playback";

  const sonidos = (() => {
    let contexto = null;
    let ambiente = null;

    function obtenerContexto() {
      const Contexto = window.AudioContext || window.webkitAudioContext;
      if (!Contexto) return null;
      contexto ??= new Contexto();
      if (contexto.state === "suspended") contexto.resume();
      return contexto;
    }

    function tono(frecuencia, { duracion = 0.15, volumen = 0.3, tipo = "sine", demora = 0 } = {}) {
      const ctx = obtenerContexto();
      if (!ctx) return;
      const inicio = ctx.currentTime + demora;
      const oscilador = ctx.createOscillator();
      const ganancia = ctx.createGain();
      oscilador.type = tipo;
      oscilador.frequency.value = frecuencia;
      ganancia.gain.setValueAtTime(volumen, inicio);
      ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
      oscilador.connect(ganancia).connect(ctx.destination);
      oscilador.start(inicio);
      oscilador.stop(inicio + duracion + 0.05);
    }

    const pip = () => tono(880, { duracion: 0.12, volumen: 0.25 });

    function fin() {
      tono(440, { duracion: 0.3, volumen: 0.22, tipo: "square" });
      tono(330, { duracion: 0.6, volumen: 0.22, tipo: "square", demora: 0.3 });
    }

    function fanfarria(notas) {
      notas.forEach((frecuencia, i) => tono(frecuencia, { duracion: 0.4, volumen: 0.25, tipo: "triangle", demora: i * 0.16 }));
    }

    // Viento suave (ruido marrón filtrado) que tapa los ruidos de la gente moviéndose de noche.
    function iniciarAmbiente() {
      if (ambiente || !ajustes.ambiente) return;
      const ctx = obtenerContexto();
      if (!ctx) return;

      const muestras = ctx.sampleRate * 6;
      const buffer = ctx.createBuffer(1, muestras, ctx.sampleRate);
      const datos = buffer.getChannelData(0);
      let ultimo = 0;
      for (let i = 0; i < muestras; i++) {
        ultimo = (ultimo + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        datos[i] = ultimo * 3.5;
      }
      // Empalma el final con el principio para que el bucle no haga "clic".
      const salto = datos[muestras - 1] - datos[0];
      for (let i = 0; i < muestras; i++) datos[i] -= (salto * i) / (muestras - 1);

      const fuente = ctx.createBufferSource();
      fuente.buffer = buffer;
      fuente.loop = true;
      const filtro = ctx.createBiquadFilter();
      filtro.type = "lowpass";
      filtro.frequency.value = 450;
      const rafagas = ctx.createGain();
      rafagas.gain.value = 0.7;
      const vaiven = ctx.createOscillator();
      vaiven.frequency.value = 0.07;
      const profundidad = ctx.createGain();
      profundidad.gain.value = 0.3;
      vaiven.connect(profundidad).connect(rafagas.gain);
      const volumen = ctx.createGain();
      volumen.gain.setValueAtTime(0, ctx.currentTime);
      volumen.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 3);

      fuente.connect(filtro).connect(rafagas).connect(volumen).connect(ctx.destination);
      fuente.start();
      vaiven.start();
      ambiente = { fuente, vaiven, volumen };
    }

    function detenerAmbiente() {
      if (!ambiente) return;
      const { fuente, vaiven, volumen } = ambiente;
      ambiente = null;
      const ahora = contexto.currentTime;
      volumen.gain.cancelScheduledValues(ahora);
      volumen.gain.setValueAtTime(volumen.gain.value, ahora);
      volumen.gain.linearRampToValueAtTime(0, ahora + 1.5);
      fuente.stop(ahora + 1.6);
      vaiven.stop(ahora + 1.6);
    }

    return { desbloquear: obtenerContexto, pip, fin, fanfarria, iniciarAmbiente, detenerAmbiente };
  })();

  // ----------------------------------------------------- pantalla encendida

  let bloqueoPantalla = null;

  async function mantenerPantallaEncendida() {
    try {
      bloqueoPantalla = await navigator.wakeLock?.request("screen");
    } catch {
      // No disponible (por ejemplo, sin HTTPS): el juego funciona igual.
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && bloqueoPantalla?.released) mantenerPantallaEncendida();
  });

  // ---------------------------------------------------------------- palabras

  function mezclar(lista) {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }

  function palabrasDisponibles() {
    const { facil, media, dificil } = window.PALABRAS;
    const lista = ajustes.dificultad === "todas" ? [...facil, ...media, ...dificil] : window.PALABRAS[ajustes.dificultad];
    return [...new Set(lista)];
  }

  // Evita repetir palabras entre rondas; cuando se agotan, la lista vuelve a empezar.
  function sortearPalabras(cantidad, excluir = []) {
    const todas = palabrasDisponibles();
    const usadas = new Set(leer("usadas", []));
    let candidatas = todas.filter((p) => !usadas.has(p) && !excluir.includes(p));
    if (candidatas.length < cantidad) {
      todas.forEach((p) => usadas.delete(p));
      guardar("usadas", [...usadas]);
      candidatas = todas.filter((p) => !excluir.includes(p));
    }
    return mezclar(candidatas).slice(0, cantidad);
  }

  function marcarUsada(palabra) {
    guardar("usadas", [...new Set([...leer("usadas", []), palabra])]);
  }

  // ---------------------------------------------------------------- pantallas

  function mostrar(pantalla) {
    for (const seccion of $$(".pantalla")) seccion.hidden = seccion.id !== `pantalla-${pantalla}`;
    document.body.dataset.pantalla = pantalla;
    $("#subtitulo").textContent = "";
    window.scrollTo(0, 0);
  }

  function mostrarVista(pantalla, vista) {
    for (const elemento of $$(`#pantalla-${pantalla} [data-vista]`)) elemento.hidden = elemento.dataset.vista !== vista;
  }

  function formatear(segundos) {
    return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
  }

  function itemsDelMazo(jugadores) {
    return Object.entries(armarMazo(jugadores))
      .map(([rol, cantidad]) => {
        const { nombre, plural, emoji, color } = ROLES[rol];
        return `<li style="--color: ${color}">
          <span class="mazo-emoji">${emoji}</span>
          <span class="mazo-cantidad">${cantidad}</span>
          <span>${cantidad === 1 ? nombre : plural}</span>
        </li>`;
      })
      .join("");
  }

  function pintarInicio() {
    const jugadores = ajustes.jugadores;
    const lobos = cantidadLobos(jugadores);
    $("#jugadores").textContent = jugadores;
    $("#menos").disabled = jugadores <= MIN_JUGADORES;
    $("#mas").disabled = jugadores >= MAX_JUGADORES;
    $("#resumen-lobos").textContent = `🐺 ${lobos} ${lobos === 1 ? "hombre lobo" : "hombres lobo"}`;
    $("#mazo-inicio").innerHTML = itemsDelMazo(jugadores);
    $("#total-cartas").textContent = jugadores + 1;
    $("#op-minutos").value = ajustes.minutos;
    $("#op-opciones").value = ajustes.opciones;
    $("#op-dificultad").value = ajustes.dificultad;
    $("#op-ambiente").checked = ajustes.ambiente;
  }

  function irAlReparto() {
    $("#reparto-total").textContent = ajustes.jugadores + 1;
    $("#mazo-reparto").innerHTML = itemsDelMazo(ajustes.jugadores);
    mostrar("reparto");
  }

  function irAlInicio() {
    cancelarTodo();
    sonidos.detenerAmbiente();
    pintarInicio();
    mostrar("inicio");
  }

  function abandonar() {
    if (confirm("¿Terminar esta partida?")) irAlInicio();
  }

  // -------------------------------------------------------- cuenta regresiva

  function cuentaRegresiva(segundosTotales, alCambiarSegundo) {
    let restante = segundosTotales * 1000;
    let finEn = performance.now() + restante;
    let pausado = false;
    let ultimo = null;
    let intervalo = null;
    let terminar = () => {};

    const terminado = cancelable((listo, alCancelar) => {
      terminar = () => {
        clearInterval(intervalo);
        listo();
      };
      alCancelar(() => clearInterval(intervalo));
    });

    function tic() {
      const ms = pausado ? restante : Math.max(0, finEn - performance.now());
      const segundos = Math.ceil(ms / 1000);
      if (segundos !== ultimo) {
        ultimo = segundos;
        alCambiarSegundo(segundos);
      }
      if (ms <= 0) terminar();
    }

    intervalo = setInterval(tic, 100);
    tic();

    return {
      terminado,
      terminarYa: () => terminar(),
      alternarPausa() {
        if (pausado) finEn = performance.now() + restante;
        else restante = Math.max(0, finEn - performance.now());
        pausado = !pausado;
        return pausado;
      },
    };
  }

  // -------------------------------------------------------------------- noche

  function dormir() {
    $("#palabra-mostrar").textContent = "";
    mostrarVista("noche", "dormidos");
  }

  function elegirPalabra() {
    return cancelable((elegida) => {
      let opciones = sortearPalabras(ajustes.opciones);

      const confirmar = (palabra) => {
        $("#palabra-confirmar").textContent = palabra;
        $("#usar-palabra").onclick = () => {
          marcarUsada(palabra);
          elegida(palabra);
        };
        mostrarVista("noche", "confirmacion");
      };

      const pintarOpciones = () => {
        $("#opciones-palabra").replaceChildren(
          ...opciones.map((palabra) => {
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "opcion-palabra";
            boton.textContent = palabra;
            boton.onclick = () => confirmar(palabra);
            return boton;
          }),
        );
        mostrarVista("noche", "eleccion");
      };

      $("#cambiar-palabra").onclick = pintarOpciones;
      $("#otras-palabras").onclick = () => {
        opciones = sortearPalabras(ajustes.opciones, opciones);
        pintarOpciones();
      };
      pintarOpciones();
    });
  }

  async function mostrarPalabra(etiqueta, color, clave, segundos) {
    const pill = $("#palabra-para");
    pill.textContent = etiqueta;
    pill.style.setProperty("--color", color);
    $("#palabra-mostrar").textContent = palabraMagica;
    const barra = $("#palabra-barra");
    barra.style.transition = "none";
    barra.style.transform = "scaleX(1)";
    mostrarVista("noche", "palabra");

    await narrador.decir(clave);
    barra.getBoundingClientRect();
    barra.style.transition = `transform ${segundos}s linear`;
    barra.style.transform = "scaleX(0)";
    await esperar(segundos * 1000);
    dormir();
  }

  const jugarNoche = secuencia(async () => {
    cancelarTodo();
    narrador.desbloquear();
    sonidos.desbloquear();
    mantenerPantallaEncendida();
    palabraMagica = "";
    const variosLobos = cantidadLobos(ajustes.jugadores) > 1;
    const { vidente, lobo } = ROLES;

    mostrar("noche");
    dormir();
    sonidos.iniciarAmbiente();
    await narrador.decir("noche");
    await esperar(3000);

    const [palabra] = await Promise.all([elegirPalabra(), narrador.decir("alcalde-abre")]);
    palabraMagica = palabra;
    dormir();
    await narrador.decir("alcalde-cierra");
    await esperar(PAUSA_ENTRE_TURNOS);

    await mostrarPalabra(`${vidente.emoji} ${vidente.nombre}`, vidente.color, "vidente-abre", SEGUNDOS_VER_PALABRA);
    await narrador.decir("vidente-cierra");
    await esperar(PAUSA_ENTRE_TURNOS);

    await mostrarPalabra(
      `${lobo.emoji} ${variosLobos ? lobo.plural : lobo.nombre}`,
      lobo.color,
      variosLobos ? "lobos-abren" : "lobo-abre",
      SEGUNDOS_VER_PALABRA + (variosLobos ? SEGUNDOS_PARA_RECONOCERSE : 0),
    );
    await narrador.decir(variosLobos ? "lobos-cierran" : "lobo-cierra");
    await esperar(PAUSA_ENTRE_TURNOS);

    jugarDia();
  });

  // ---------------------------------------------------------------------- día

  let relojDia = null;

  const jugarDia = secuencia(async () => {
    sonidos.detenerAmbiente();
    const total = ajustes.minutos * 60;
    const pantalla = $("#pantalla-dia");
    mostrar("dia");
    pantalla.classList.remove("pausado", "apurado", "ultimos");
    $("#aviso-pausa").hidden = true;
    $("#reloj-dia").textContent = formatear(total);
    $("#pausa").textContent = "⏸ Pausa";
    $("#pausa").disabled = true;

    await narrador.decir("dia");
    relojDia = cuentaRegresiva(total, (segundos) => {
      $("#reloj-dia").textContent = formatear(segundos);
      pantalla.classList.toggle("apurado", segundos <= 60);
      pantalla.classList.toggle("ultimos", segundos <= 10);
      if (segundos === 60 && total > 60) narrador.decir("queda-un-minuto");
      if (segundos === 30 && total > 30) narrador.decir("quedan-30");
      if (segundos > 0 && segundos <= 10) sonidos.pip();
    });
    $("#pausa").disabled = false;
    await relojDia.terminado;
    relojDia = null;
    sonidos.fin();
    debatir("tiempo");
  });

  function alternarPausa() {
    if (!relojDia) return;
    const pausado = relojDia.alternarPausa();
    $("#pantalla-dia").classList.toggle("pausado", pausado);
    $("#aviso-pausa").hidden = !pausado;
    $("#pausa").textContent = pausado ? "▶ Seguir" : "⏸ Pausa";
  }

  function terminarDia(motivo) {
    cancelarTodo();
    relojDia = null;
    if (motivo === "adivinada") cazarVidente();
    else debatir(motivo);
  }

  // ---------------------------------------------- final: adivinaron la palabra

  const cazarVidente = secuencia(async () => {
    cancelarTodo();
    const variosLobos = cantidadLobos(ajustes.jugadores) > 1;
    mostrar("caza");
    $("#caza-palabra").textContent = palabraMagica;
    $("#caza-titulo").textContent = variosLobos
      ? "🐺 Los hombres lobo muestran su carta y buscan al vidente"
      : "🐺 El hombre lobo muestra su carta y busca al vidente";
    $("#caza-pregunta").textContent = variosLobos
      ? "Cada lobo señala a alguien (pueden ser distintos) y los señalados dan vuelta su carta. ¿Alguno es el vidente?"
      : "El señalado da vuelta su carta. ¿Es el vidente?";
    $("#caza-reloj").textContent = SEGUNDOS_CAZA;
    mostrarVista("caza", "cuenta");

    await narrador.decir(variosLobos ? "adivinaron-lobos" : "adivinaron-lobo");
    const reloj = cuentaRegresiva(SEGUNDOS_CAZA, (segundos) => {
      $("#caza-reloj").textContent = segundos;
      if (segundos > 0 && segundos <= 5) sonidos.pip();
    });
    await reloj.terminado;
    sonidos.fin();
    await narrador.decir(variosLobos ? "senalar-lobos" : "senalar-lobo");
    mostrarVista("caza", "decision");
    await esperar(1500);
    await narrador.decir("revelar-senalados");
  });

  // ------------------------------------------- final: no adivinaron la palabra

  const debatir = secuencia(async (motivo) => {
    cancelarTodo();
    const titulos = {
      tiempo: "⏰ ¡Se acabó el tiempo!",
      fichas: "Se terminaron las fichas de Sí/No",
      ups: "No adivinaron la palabra",
    };
    mostrar("debate");
    $("#debate-titulo").textContent = titulos[motivo];
    $("#debate-palabra").textContent = palabraMagica;
    $("#debate-reloj").textContent = formatear(SEGUNDOS_DEBATE);
    $("#votar-ya").disabled = true;
    mostrarVista("debate", "cuenta");

    if (motivo === "tiempo") await narrador.decir("tiempo-agotado");
    if (motivo === "fichas") await narrador.decir("sin-fichas");
    await narrador.decir("debate");

    const reloj = cuentaRegresiva(SEGUNDOS_DEBATE, (segundos) => {
      $("#debate-reloj").textContent = formatear(segundos);
      if (segundos > 0 && segundos <= 10) sonidos.pip();
    });
    $("#votar-ya").onclick = reloj.terminarYa;
    $("#votar-ya").disabled = false;
    await reloj.terminado;
    sonidos.fin();

    $("#cuenta-voto").textContent = "🤫";
    mostrarVista("debate", "votacion");
    await narrador.decir("votar");
    await esperar(500);
    for (const [clave, numero] of [["uno", "1"], ["dos", "2"], ["tres", "3"]]) {
      $("#cuenta-voto").textContent = numero;
      await narrador.decir(clave);
      await esperar(400);
    }
    $("#cuenta-voto").textContent = "👉";
    await esperar(1500);
    mostrarVista("debate", "decision");
    await narrador.decir("revelar-votados");
  });

  // ---------------------------------------------------------------- resultado

  function pintarMarcador() {
    $("#marcador-aldea").textContent = marcador.aldea;
    $("#marcador-lobos").textContent = marcador.lobos;
  }

  const anunciar = secuencia(async (clave) => {
    await esperar(900);
    await narrador.decir(clave);
  });

  function declararGanador(ganador) {
    cancelarTodo();
    const ganaAldea = ganador === "aldea";
    marcador[ganador] += 1;
    guardar("marcador", marcador);
    document.body.dataset.ganador = ganador;
    mostrar("resultado");
    $("#resultado-icono").textContent = ganaAldea ? "🏡" : "🐺";
    $("#resultado-titulo").textContent = ganaAldea ? "¡Ganó la aldea!" : "¡Ganaron los hombres lobo!";
    $("#resultado-palabra").textContent = palabraMagica;
    pintarMarcador();
    sonidos.fanfarria(ganaAldea ? [523, 659, 784, 1047] : [392, 370, 311, 262]);
    anunciar(ganaAldea ? "gana-aldea" : "ganan-lobos");
  }

  // ------------------------------------------------------------------ eventos

  function cambiarJugadores(diferencia) {
    ajustes.jugadores = Math.min(MAX_JUGADORES, Math.max(MIN_JUGADORES, ajustes.jugadores + diferencia));
    guardar("ajustes", ajustes);
    pintarInicio();
  }

  function enlazarAjuste(selector, clave, convertir) {
    $(selector).addEventListener("change", (evento) => {
      ajustes[clave] = convertir(evento.target);
      guardar("ajustes", ajustes);
    });
  }

  $("#menos").onclick = () => cambiarJugadores(-1);
  $("#mas").onclick = () => cambiarJugadores(+1);
  enlazarAjuste("#op-minutos", "minutos", (el) => Number(el.value));
  enlazarAjuste("#op-opciones", "opciones", (el) => Number(el.value));
  enlazarAjuste("#op-dificultad", "dificultad", (el) => el.value);
  enlazarAjuste("#op-ambiente", "ambiente", (el) => el.checked);
  $("#probar-sonido").onclick = () => {
    narrador.desbloquear();
    narrador.decir("prueba");
  };

  $("#ir-reparto").onclick = irAlReparto;
  $("#volver-inicio").onclick = irAlInicio;
  $("#empezar-noche").onclick = jugarNoche;

  $("#adivinaron").onclick = () => terminarDia("adivinada");
  $("#sin-fichas").onclick = () => {
    if (confirm("¿Se entregó la última ficha de Sí/No?")) terminarDia("fichas");
  };
  $("#pausa").onclick = alternarPausa;

  $("#ups-no-adivinaron").onclick = () => debatir("ups");
  $("#ups-adivinaron").onclick = () => cazarVidente();
  for (const boton of $$("[data-ganador]")) boton.onclick = () => declararGanador(boton.dataset.ganador);
  for (const boton of $$("[data-salir]")) boton.onclick = abandonar;

  $("#otra-ronda").onclick = irAlReparto;
  $("#cambiar-jugadores").onclick = irAlInicio;
  $("#reiniciar-marcador").onclick = () => {
    marcador.aldea = marcador.lobos = 0;
    guardar("marcador", marcador);
    pintarMarcador();
  };

  const reglas = $("#reglas");
  for (const boton of $$("[data-abrir-reglas]")) boton.onclick = () => reglas.showModal();
  $("#cerrar-reglas").onclick = () => reglas.close();
  reglas.addEventListener("click", (evento) => {
    if (evento.target === reglas) reglas.close();
  });

  pintarInicio();
  mostrar("inicio");
  navigator.serviceWorker?.register("sw.js").catch(() => {});
})();
