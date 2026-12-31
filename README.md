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
2. Abrí la app: instalada en el celular ([ver abajo](#instalarla-en-el-celular)) o en <https://facundomr.github.io/werewords/> desde cualquier navegador. Si tenés la carpeta en la compu, también anda abriendo `index.html` con doble clic, o sirviéndola con `python3 -m http.server 8765` y entrando a <http://localhost:8765>.
3. Elegí cuántos jugadores son y seguí las instrucciones para repartir.
4. Dejá el dispositivo al alcance del alcalde, donde todos lo vean y lo escuchen, y seguí al narrador.

## Instalarla en el celular

La app se instala como cualquier otra aplicación (es una PWA): queda con su ícono en la pantalla de inicio, se abre a pantalla completa y, después de abrirla una vez con internet, funciona sin conexión, con todos los audios del narrador. Ocupa alrededor de 1 MB.

<img src="capturas/qr.png" width="150" alt="Código QR con el enlace a la app">

Para abrirla en el celular, escaneá este código con la cámara o entrá a <https://facundomr.github.io/werewords/>.

### iPhone o iPad

1. Abrí el enlace en **Safari**.
2. Tocá el botón **Compartir** (el cuadrado con una flecha hacia arriba). En las versiones nuevas de iOS está dentro del botón **···** de la barra de direcciones.
3. Elegí **«Agregar a inicio»**, que puede estar más abajo en la lista. Si aparece **«Abrir como app web»**, dejalo activado, y tocá **Agregar**.
4. Abrí la app **desde el ícono nuevo**, con internet, y esperá unos segundos: ahí guarda todo en el teléfono.

El último paso tiene que ser desde el ícono porque en el iPhone la app instalada guarda sus cosas aparte de Safari: lo que se bajó en Safari no le sirve. Por lo mismo, el marcador y las palabras ya usadas de Safari no pasan a la app instalada.

Desde iOS 16.4 también se puede instalar desde Chrome o Edge, con el botón Compartir de esos navegadores.

### Android

1. Abrí el enlace en **Chrome**.
2. Tocá el menú **⋮** y elegí **«Instalar app»** o **«Agregar a la pantalla principal»**. A veces Chrome ofrece instalarla solo, con un aviso en la parte de abajo.
3. Confirmá con **Instalar**: la app aparece junto a las demás aplicaciones.
4. Abrila una vez con internet para asegurarte de que guardó todo.

En Samsung Internet, Firefox y otros navegadores la opción también está en el menú, con un nombre parecido: «Agregar a pantalla de inicio» o «Instalar».

### En la compu

No hace falta instalarla: alcanza con abrir el enlace. Si la querés como aplicación, Chrome y Edge muestran un ícono para instalarla en la barra de direcciones, y Safari en la Mac permite agregarla al Dock desde el menú Archivo.

### Actualizaciones

Cuando hay cambios en el repositorio, la app baja la versión nueva sola la próxima vez que la abrís con internet, y la muestra a partir de la vez siguiente. Para verla enseguida, cerrala del todo (deslizándola hacia arriba en el selector de apps) y volvé a abrirla.

### Si algo no anda

- **No abre sin internet:** abrila desde el ícono con conexión, esperá unos segundos y volvé a probar en modo avión.
- **No se escucha:** subí el volumen. Si el celular está en silencio y no suenan los pitidos, sacalo del modo silencio.
- **Se apaga la pantalla en medio de la partida:** la app pide que quede encendida, pero no todos los celulares lo respetan. Subí el tiempo de bloqueo automático en los ajustes del celular.
- **Para desinstalarla:** mantené apretado el ícono y eliminala como cualquier otra app.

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
