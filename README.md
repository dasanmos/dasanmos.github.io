# Sitio personal de David Santiago Mosquera (DASANMOS)

https://dasanmos.github.io, publicado con GitHub Pages. Sin dependencias.

## Editar el contenido

Entra a https://dasanmos.github.io/admin/ con una clave de GitHub (fine-grained token) limitada a este repositorio, con el permiso **Contents: Read and write**. El panel guarda `datos/contenido.json` y vuelve a generar las páginas en un solo commit.

La clave nunca se guarda en el repositorio. Si se filtra, bórrala en GitHub: Settings, Developer settings, Personal access tokens.

## Cómo está hecho

- `datos/contenido.json`: todo el contenido.
- `js/render.js`: convierte ese contenido en páginas HTML.
- `admin/`: el panel.
- `css/styles.css`, `js/main.js`, `js/lecciones.js`: diseño, funciones generales y clases.
- `herramientas/generar.js`: genera las páginas sin el panel, con `node herramientas/generar.js`.

**No edites a mano** `index.html`, `recursos.html`, `hoja-de-vida.html`, `notas*`, `proyectos/`, `404.html`, `sitemap.xml` ni `datos/buscar.json`: se reemplazan al publicar. Cambia el contenido en el panel o el diseño en `js/render.js` y `css/`.

Si cambias CSS o JavaScript, sube el número de `VER` en `js/render.js` y genera de nuevo.

## Formulario

Los mensajes llegan por FormSubmit. La primera vez envía un correo de activación que hay que confirmar.

## Créditos

Tipografía Archivo, de Omnibus-Type, con licencia SIL Open Font (`fonts/LICENSE-Archivo.txt`).
