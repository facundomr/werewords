#!/usr/bin/env python3
"""Genera audio/<clave>.mp3 para cada texto de narracion.js con una voz neuronal de Microsoft Edge.

Uso (desde la carpeta del proyecto):
  .venv/bin/python herramientas/generar_audios.py                          # todos los audios
  .venv/bin/python herramientas/generar_audios.py dia noche                # solo algunos
  .venv/bin/python herramientas/generar_audios.py --voz es-AR-ElenaNeural  # otra voz

Voces en español disponibles: .venv/bin/edge-tts --list-voices | grep ^es-
"""

import argparse
import asyncio
import json
import shutil
import subprocess
from pathlib import Path

import edge_tts

RAIZ = Path(__file__).resolve().parent.parent


def leer_narracion():
    contenido = (RAIZ / "narracion.js").read_text(encoding="utf-8")
    return json.loads(contenido[contenido.index("{") : contenido.rindex("}") + 1])


def recortar_silencio_final(archivo):
    """Edge deja más de un segundo de silencio al final de cada audio; lo reduce a un respiro corto."""
    temporal = archivo.with_suffix(".tmp.mp3")
    filtro = "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.3,areverse"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(archivo), "-af", filtro, "-b:a", "48k", str(temporal)],
        check=True,
    )
    temporal.replace(archivo)


async def generar(textos, voz, velocidad, tono):
    carpeta = RAIZ / "audio"
    carpeta.mkdir(exist_ok=True)
    hay_ffmpeg = shutil.which("ffmpeg") is not None
    if not hay_ffmpeg:
        print("(sin ffmpeg: los audios quedan con el silencio final que agrega Edge)")
    for clave, texto in textos.items():
        destino = carpeta / f"{clave}.mp3"
        await edge_tts.Communicate(texto, voz, rate=velocidad, pitch=tono).save(str(destino))
        if hay_ffmpeg:
            recortar_silencio_final(destino)
        print(f"✓ {destino.relative_to(RAIZ)}  {texto}")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("claves", nargs="*", help="claves de narracion.js a generar (por defecto, todas)")
    parser.add_argument("--voz", default="es-AR-TomasNeural")
    parser.add_argument("--velocidad", default="-5%", help="por ejemplo -10%% o +5%%")
    parser.add_argument("--tono", default="-2Hz", help="por ejemplo -5Hz o +3Hz")
    args = parser.parse_args()

    textos = leer_narracion()
    desconocidas = sorted(set(args.claves) - set(textos))
    if desconocidas:
        parser.error(f"no existen en narracion.js: {', '.join(desconocidas)}")
    if args.claves:
        textos = {clave: textos[clave] for clave in args.claves}

    asyncio.run(generar(textos, args.voz, args.velocidad, args.tono))


if __name__ == "__main__":
    main()
