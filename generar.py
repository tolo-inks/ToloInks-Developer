#!/usr/bin/env python3
"""Crea una carpeta por cada juego de datos.json (por ejemplo turbo/index.html).

Así el link corto muestra imagen y descripción al pegarlo en WhatsApp o redes.
Es opcional: sin esto, los links cortos igual funcionan gracias a 404.html.
"""
import json
import re
from html import escape
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
RESERVADOS = {"img"}

PAGINA = """<!DOCTYPE html>
<html lang="es-CL">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{nombre}</title>
<meta name="description" content="{descripcion}">
<meta property="og:type" content="website">
<meta property="og:url" content="{corto}">
<meta property="og:title" content="{nombre}">
<meta property="og:description" content="{descripcion}">
<meta property="og:image" content="{imagen}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{destino}">
<meta http-equiv="refresh" content="0;url={destino}">
</head>
<body><a href="{destino}">Abrir {nombre}</a></body>
</html>
"""

datos = json.loads((RAIZ / "datos.json").read_text(encoding="utf-8"))
vistos = set()
for p in datos["proyectos"]:
    corto = p["corto"]
    if not re.fullmatch(r"[a-z0-9-]+", corto) or corto in RESERVADOS or corto in vistos:
        raise SystemExit(f'Link corto inválido o repetido: "{corto}". Usa minúsculas, números y guiones.')
    vistos.add(corto)
    imagen = p.get("portada") or p.get("logo") or "img/compartir.jpg"
    valores = {
        "nombre": p["nombre"],
        "descripcion": p["descripcion"],
        "corto": datos["sitio"] + corto,
        "imagen": datos["sitio"] + imagen,
        "destino": f'https://{datos["usuario"]}.github.io/{p["repo"]}/',
    }
    carpeta = RAIZ / corto
    carpeta.mkdir(exist_ok=True)
    (carpeta / "index.html").write_text(
        PAGINA.format(**{k: escape(v) for k, v in valores.items()}), encoding="utf-8")
    print(f'{valores["corto"]} -> {valores["destino"]}')
