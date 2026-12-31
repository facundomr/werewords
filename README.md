# 🐺 Werewords casero

Versión casera de [Werewords](https://werewords.com/) para jugar en familia, con las reglas oficiales: cartas de roles para imprimir y una app web que hace de narrador.

La app calcula cuántos hombres lobo van según la cantidad de jugadores, narra la noche con voz, le propone palabras al alcalde y lleva el reloj del día, la caza del vidente, el debate y el marcador. Se juega desde <https://facundomr.github.io/werewords/> y se puede instalar en el celular para usarla sin internet.

Así se ve en el navegador de un iPhone:

<table>
  <tr>
    <td align="center"><img src="capturas/01-inicio.png" width="220" alt="Inicio: con 8 jugadores van 2 hombres lobo y se usan 9 cartas"><br>Jugadores y lobos</td>
    <td align="center"><img src="capturas/02-reparto.png" width="220" alt="Instrucciones para preparar y repartir las cartas"><br>Repartir las cartas</td>
    <td align="center"><img src="capturas/03-noche.png" width="220" alt="La noche: todos cierran los ojos mientras habla el narrador"><br>Cae la noche</td>
  </tr>
  <tr>
    <td align="center"><img src="capturas/04-alcalde.png" width="220" alt="El alcalde elige la palabra mágica entre dos"><br>El alcalde elige</td>
    <td align="center"><img src="capturas/05-lobos.png" width="220" alt="Los hombres lobo miran la palabra mágica"><br>Los lobos ven la palabra</td>
    <td align="center"><img src="capturas/06-dia.png" width="220" alt="De día: el reloj para adivinar y las fichas del alcalde"><br>De día, ¡a adivinar!</td>
  </tr>
  <tr>
    <td align="center"><img src="capturas/07-caza.png" width="220" alt="Adivinaron la palabra: los lobos tienen 15 segundos para encontrar al vidente"><br>Caza del vidente</td>
    <td align="center"><img src="capturas/08-debate.png" width="220" alt="No adivinaron la palabra: un minuto de debate antes de votar"><br>Debate y votación</td>
    <td align="center"><img src="capturas/09-resultado.png" width="220" alt="Ganó la aldea, con el marcador de la partida"><br>Resultado y marcador</td>
  </tr>
</table>

## Cómo jugar

1. Imprimí las cartas y las fichas (ver abajo).
2. Abrí la app en el celular (ver abajo) o, en la compu, abrí `index.html` con doble clic. También podés servir la carpeta con `python3 -m http.server 8765` y entrar a <http://localhost:8765>.
3. Elegí cuántos jugadores son y seguí las instrucciones para repartir.
4. Dejá el dispositivo al alcance del alcalde, donde todos lo vean y lo escuchen, y seguí al narrador.

## En el celular

La app se instala como una aplicación más y después funciona sin internet:

- **iPhone:** abrí <https://facundomr.github.io/werewords/> en Safari, tocá Compartir y después «Agregar a inicio».
- **Android:** abrila en Chrome, tocá el menú ⋮ y después «Instalar app» o «Agregar a la pantalla principal».

Abrila una vez desde el ícono con internet para que guarde todo, audios incluidos. Cuando hay cambios en el repositorio, el celular baja la versión nueva al abrir la app con conexión y la muestra la vez siguiente.

## Cartas y fichas

- `cartas.pdf` está listo para imprimir en A4 al 100 % y a doble faz: trae un mazo para hasta 12 jugadores, con una hoja de dorso detrás de cada hoja de cartas para que no se transparenten. El dorso no necesita coincidir exacto con el frente.
- `cartas.html` arma el mazo para otra cantidad de jugadores, con o sin dorsos.
- Las fichas de Sí/No tienen ✓ de un lado y ✗ del otro: imprimí esa hoja a doble faz o pegá las dos caras antes de recortar.

## Para cambiar palabras o textos

- `palabras.js`: más de 400 palabras en tres dificultades (fácil, media y difícil).
- `reglas.js`: los roles y cuántos lobos van según la cantidad de jugadores.
- `narracion.js`: lo que dice el narrador. Cada texto tiene su audio en `audio/`, así que si cambiás alguno hay que regenerarlo:

```sh
python3 -m venv .venv && .venv/bin/pip install edge-tts
.venv/bin/python herramientas/generar_audios.py            # todos los audios
.venv/bin/python herramientas/generar_audios.py dia noche  # solo esos dos
```

Los audios usan la voz neuronal argentina `es-AR-TomasNeural` de Microsoft Edge. Si tenés `ffmpeg`, el script además recorta el silencio del final. Después de cambiar audios, subí el número de `CACHE` en `sw.js` para que los celulares que ya tienen la app instalada los vuelvan a bajar enteros.

---

Werewords es un juego de Bezier Games. Esta adaptación casera es solo para uso personal.
