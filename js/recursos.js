// Muestra las guías descargables que agregues en recursos-data.js
(function () {
  'use strict';
  var data = window.RECURSOS || [], caja = document.getElementById('guias');
  if (!data.length || !caja) return;
  var ul = document.createElement('ul');
  ul.className = 'guias';
  data.forEach(function (r) {
    if (!/^(https?:\/\/|recursos\/)/.test(r.url || '')) return;
    var li = document.createElement('li'), a = document.createElement('a'), p = document.createElement('p');
    a.href = r.url; a.textContent = r.titulo;
    p.textContent = [r.materia, r.tipo].filter(Boolean).join(', ') + '. ' + (r.descripcion || '');
    li.append(a, p); ul.appendChild(li);
  });
  caja.replaceChildren(ul);
})();
