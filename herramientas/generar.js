// Regenera las páginas a partir de datos/contenido.json:  node herramientas/generar.js
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), R = require('../js/render.js');
const d = JSON.parse(fs.readFileSync(path.join(raiz, 'datos/contenido.json'), 'utf8'));
for (const [f, t] of Object.entries(R.todo(d))) {
  fs.mkdirSync(path.dirname(path.join(raiz, f)), { recursive: true });
  fs.writeFileSync(path.join(raiz, f), t);
  console.log(f);
}
