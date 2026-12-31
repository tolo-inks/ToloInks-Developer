# ToloInks · App Developer

Página única con todos los juegos y apps, y acortador de links. No hay nada que compilar.

## Publicar

El sitio vive en <https://tolo-inks.github.io/ToloInks-Developer/>, publicado con GitHub Pages desde la rama `main`. Cada cambio que se sube a GitHub se publica solo en un par de minutos.

Si el repositorio cambia de nombre, hay que actualizar `sitio` en `datos.json` y las direcciones `og:url` y `og:image` de `index.html`, y luego ejecutar `python3 generar.py`.

## Juegos nuevos

Cuando publiques otro repositorio con GitHub Pages activo, aparece solo al final de la página. El título sale del nombre del repo; la descripción y el logo, de su propia página. Si no tiene logo, se genera uno con sus iniciales.

Para darle texto propio, otro orden o un link más corto, agrégalo en `proyectos` dentro de `datos.json`. El primero de la lista sale destacado. Para esconder un repo, escribe su nombre en `ocultar`: `["Mi-Repo"]`.

## Links cortos y redes

Agrega una línea en `enlaces` dentro de `datos.json` (se puede editar en la web de GitHub, con el lápiz):

```json
{ "nombre": "Instagram", "url": "https://www.instagram.com/tu-usuario", "corto": "ig" }
```

Sale como botón arriba y además funciona `tolo-inks.github.io/ToloInks-Developer/ig`. Con `"oculto": true` funciona el link sin mostrar el botón. Separa cada línea con una coma, menos la última.

## Vista previa en WhatsApp y redes

Las carpetas `turbo/`, `inkmate/`, etc. hacen que cada link corto muestre imagen y texto al compartirlo. Si agregas o cambias un juego en `datos.json`, vuelve a crearlas con:

```bash
python3 generar.py
```

## Archivos

| Archivo | Qué es |
| --- | --- |
| `datos.json` | Todo lo editable: textos, juegos, redes y links cortos |
| `index.html`, `estilo.css` | La página |
| `comun.js` | Detección de repos nuevos y generador de logos |
| `404.html` | El acortador: redirige los links cortos |
| `manifest.webmanifest`, `sw.js` | Permiten instalarla como app y abrirla sin conexión |
| `generar.py` | Crea las páginas de vista previa |

La fuente Nunito tiene licencia OFL (`img/LICENCIA-nunito.txt`).
