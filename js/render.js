/* Convierte datos/contenido.json en las páginas del sitio.
   Lo usan el panel (/admin) al publicar y herramientas/generar.js. */
(function (raiz, crear) {
  if (typeof module === 'object' && module.exports) module.exports = crear();
  else raiz.Render = crear();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var VER = '?v=4'; // súbelo si cambias css o js, para que nadie vea archivos viejos
  var URL_SITIO = 'https://dasanmos.github.io/';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Solo enlaces web, correo, teléfono, anclas o rutas del propio sitio
  function url(u, p) {
    u = String(u || '').trim();
    if (/^(https?:\/\/|mailto:|tel:|#)/i.test(u)) return esc(u);
    if (!u || /^[a-z][a-z0-9+.-]*:/i.test(u) || /^\/\//.test(u)) return '#';
    return esc((p || '') + u.replace(/^\/+/, ''));
  }
  function slug(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  }
  function fuera(u) { return /^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : ''; }
  function linea(s, p) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, t, u) {
        u = u.replace(/&amp;/g, '&');
        return '<a href="' + url(u, p) + '"' + fuera(u) + '>' + t + '</a>';
      });
  }
  // Texto con formato: párrafos, listas con "- ", tablas con "|", ## subtítulos e imágenes ![texto](ruta)
  function texto(s, p) {
    return String(s || '').replace(/\r/g, '').split(/\n\s*\n/).map(function (b) {
      b = b.trim();
      if (!b) return '';
      var l = b.split('\n'), m;
      if (l.every(function (x) { return /^- /.test(x); })) return '<ul class="puntos">' + l.map(function (x) { return '<li>' + linea(x.slice(2), p) + '</li>'; }).join('') + '</ul>';
      if (l.length > 1 && l.every(function (x) { return /^\|.*\|$/.test(x.trim()); })) {
        var f = l.filter(function (x) { return !/^\|[\s|:-]+\|$/.test(x.trim()); }).map(function (x) { return x.trim().slice(1, -1).split('|').map(function (c) { return linea(c.trim(), p); }); });
        return '<div class="tabla"><table><thead><tr><th>' + f[0].join('</th><th>') + '</th></tr></thead><tbody>' + f.slice(1).map(function (r) { return '<tr><td>' + r.join('</td><td>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
      }
      if ((m = /^## (.+)$/.exec(b))) return '<h2>' + linea(m[1], p) + '</h2>';
      if ((m = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(b))) return '<img src="' + url(m[2], p) + '" alt="' + esc(m[1]) + '" loading="lazy">';
      return '<p>' + l.map(function (x) { return linea(x, p); }).join('<br>') + '</p>';
    }).join('');
  }
  function lista(a) { return Array.isArray(a) ? a : []; }
  function fecha(f) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(f || '');
    return m ? +m[3] + ' de ' + ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][+m[2] - 1] + ' de ' + m[1] : '';
  }
  function img(i, p, extra) {
    if (!i || !i.src) return '';
    return '<img src="' + url(i.src, p) + '" alt="' + esc(i.alt) + '"' + (i.w ? ' width="' + (+i.w) + '" height="' + (+i.h) + '"' : '') + (extra || ' loading="lazy"') + '>';
  }

  /* ---------- Dibujos ---------- */
  var MARCA = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="var(--dorado,#c9a24b)"/><path d="M2 16 9 3.9 30 16Z" fill="var(--crema,#f8f3e4)"/></svg>';
  var V = { verde: 'var(--verde)', medio: 'var(--medio)', oro: 'var(--dorado)', claro: 'var(--oroclaro)', salvia: 'var(--salvia)', blanco: '#fffdf8', tinta: 'var(--fija)' };
  var DIBUJOS = {
    horario: function (pag) {
      var c = { a: V.medio, b: V.oro, c: V.verde, d: V.blanco, e: V.claro }, o = '';
      'LMXJV'.split('').forEach(function (d, i) { o += '<text x="' + (i * 130 + 60) + '" y="20" text-anchor="middle" font-size="20" fill="' + V.tinta + '">' + d + '</text>'; });
      ['aabcc', 'ddbea', 'eccda', 'baadd', 'cebba'].forEach(function (r, y) { r.split('').forEach(function (k, x) { o += '<rect x="' + x * 130 + '" y="' + (36 + y * 50) + '" width="120" height="42" fill="' + c[k] + '"/>'; }); });
      return '<svg viewBox="0 0 640 ' + (pag ? 278 : 250) + '" preserveAspectRatio="xMidYMin ' + (pag ? 'meet' : 'slice') + '" aria-hidden="true" font-weight="700">' + o + '</svg>';
    },
    citaciones: function () {
      var o = '';
      for (var n = 0; n < 138; n++) o += '<rect x="' + (n % 12) * 26 + '" y="' + Math.floor(n / 12) * 21 + '" width="19" height="15"/>';
      return '<svg viewBox="0 0 306 250" preserveAspectRatio="xMidYMax meet" aria-hidden="true" fill="' + V.oro + '">' + o + '</svg>';
    },
    respuestas: function () {
      var o = '';
      'BDACB'.split('').forEach(function (k, r) {
        var y = 22 + r * 44;
        o += '<text x="22" y="' + (y + 7) + '" font-size="19" fill="' + V.tinta + '">' + (r + 1) + '</text>';
        'ABCD'.split('').forEach(function (l, i) {
          var x = 88 + i * 58;
          o += '<circle cx="' + x + '" cy="' + y + '" r="17" fill="' + (l === k ? V.verde : 'none') + '" stroke="' + V.verde + '" stroke-width="2"/>' + (l === k ? '' : '<text x="' + x + '" y="' + (y + 6) + '" font-size="16" fill="' + V.tinta + '">' + l + '</text>');
        });
      });
      return '<svg viewBox="0 0 300 222" aria-hidden="true" font-weight="700" text-anchor="middle">' + o + '</svg>';
    },
    billete: function (pag) {
      var o = '';
      [[108, 12], [96, 16], [80, 20], [62, 12], [42, 8]].forEach(function (q) {
        var d = [];
        for (var i = 0; i <= 360; i++) { var t = i / 180 * Math.PI, r = q[0] * (.74 + .26 * Math.cos(q[1] * t)); d.push((470 + r * Math.cos(t)).toFixed(1) + ' ' + (140 + r * Math.sin(t)).toFixed(1)); }
        o += '<path d="M' + d.join('L') + 'Z"/>';
      });
      return '<svg viewBox="0 0 640 ' + (pag ? 302 : 262) + '" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><rect x="1" y="1" width="638" height="300" fill="' + V.blanco + '"/><g fill="none" stroke="' + V.medio + '" stroke-width="1.6"><rect x="16" y="16" width="608" height="270"/>' + o + '</g><g fill="' + V.verde + '" font-weight="800"><text x="44" y="78" font-size="30">Banco Escolar</text><text x="42" y="196" font-size="92" letter-spacing="-4">100</text><text x="46" y="232" font-size="20" font-weight="600">Solo vale en clase</text></g></svg>';
    },
    capas: function () {
      var o = '';
      [['Datos', V.verde, '#fff'], ['Lógica', V.oro, V.tinta], ['Interfaz', V.blanco, V.tinta]].forEach(function (c, i) {
        var y = 184 - i * 66;
        o += '<path d="M150 ' + (y - 46) + ' 290 ' + (y + 4) + ' 150 ' + (y + 54) + ' 10 ' + (y + 4) + 'Z" fill="' + c[1] + '"/><text x="150" y="' + (y + 11) + '" fill="' + c[2] + '">' + c[0] + '</text>';
      });
      return '<svg viewBox="0 0 300 250" preserveAspectRatio="xMidYMin meet" aria-hidden="true" font-weight="700" font-size="19" text-anchor="middle">' + o + '</svg>';
    }
  };
  function arte(x, pag, p) {
    if (DIBUJOS[x.dibujo]) return pag ? DIBUJOS[x.dibujo](true) : '<div class="dibujo">' + DIBUJOS[x.dibujo]() + '</div>';
    var i = lista(x.imagenes)[0];
    if (i && i.src) return pag ? img(i, p, ' ') : '<div class="dibujo foto">' + img({ src: i.src, alt: '', w: i.w, h: i.h }, p) + '</div>';
    var s = '<span class="inicial" aria-hidden="true">' + esc(String(x.nombre || '?').slice(0, 2)) + '</span>';
    return pag ? s : '<div class="dibujo">' + s + '</div>';
  }
  function tales(foto, id, transparente, desc) {
    var lin = foto ? '#fffdf8' : 'var(--tinta)', im = '';
    var caja = transparente ? 'x="82" y="115" width="476" height="476"' : 'x="50" y="50" width="540" height="540" preserveAspectRatio="xMidYMid slice"';
    if (foto) im = '<g clip-path="url(#recorte)"><image href="' + url(foto) + '" ' + caja + '><title>' + esc(desc) + '</title></image></g>';
    var tri = '<polygon class="tri" points="50 320 96 169 590 320" fill="' + (foto ? 'var(--crema)' : 'var(--dorado)') + '" fill-opacity="' + (foto ? '.42' : '.5') + '" stroke="' + lin + '" stroke-width="3" stroke-linejoin="round"/>';
    return '<svg viewBox="' + (foto ? '14 22 612 582' : '0 0 640 372') + '" data-tales="' + id + '"' + (foto ? ' data-saludo' : '') + '>' +
      (foto ? '<defs><clipPath id="recorte"><circle cx="320" cy="320" r="270"/></clipPath></defs><circle cx="320" cy="320" r="270" fill="var(--dorado)"/>' : '<path d="M50 320a270 270 0 0 1 540 0Z" fill="var(--papel)" stroke="var(--tinta)" stroke-width="2"/>') +
      (transparente ? tri + im : im + tri) +
      '<polyline class="marca90" fill="none" stroke="' + lin + '" stroke-width="3"/><text class="rot" text-anchor="middle" font-size="26" font-weight="800" fill="' + lin + '">90°</text>' +
      '<g class="punto" tabindex="0" role="slider" aria-label="Punto sobre el círculo" aria-valuemin="12" aria-valuemax="168" aria-valuenow="146"><circle r="40" fill="transparent"/><circle class="aro" r="15" fill="var(--crema)" stroke="var(--verde)" stroke-width="4"/></g></svg>';
  }

  /* ---------- Página base ---------- */
  function color(c, def) { return /^#[0-9a-f]{6}$/i.test(c || '') ? c : def; }
  function notasVisibles(d) { return lista(d.notas).filter(function (n) { return n.visible && n.titulo; }).sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); }); }
  function pagina(d, ruta, titulo, desc, cuerpo, o) {
    o = o || {};
    var s = d.sitio, c = d.colores || {}, p = ruta.indexOf('/') > 0 ? '../' : '', canon = URL_SITIO + (ruta === 'index.html' ? '' : ruta);
    var ini = ruta === 'index.html' ? '' : p + 'index.html';
    if (ruta === '404.html') { p = '/'; ini = '/'; }
    var act = function (k) { return o.activa === k ? ' aria-current="page"' : ''; };
    var a = d.aviso || {};
    return '<!DOCTYPE html>\n<html lang="es-CO">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(titulo) + '</title>\n<meta name="description" content="' + esc(desc) + '">' +
      (o.noindex ? '\n<meta name="robots" content="noindex">' : '') +
      '\n<link rel="canonical" href="' + canon + '">\n<meta property="og:type" content="website">\n<meta property="og:locale" content="es_CO">\n<meta property="og:url" content="' + canon + '">\n<meta property="og:title" content="' + esc(titulo) + '">\n<meta property="og:description" content="' + esc(desc) + '">\n<meta property="og:image" content="' + URL_SITIO + 'images/compartir.jpg">\n<meta name="twitter:card" content="summary_large_image">' +
      '\n<meta name="theme-color" content="' + color(c.verde, '#0b3f31') + '">\n<link rel="icon" href="' + p + 'images/favicon.svg" type="image/svg+xml">\n<link rel="preload" href="' + p + 'fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="' + p + 'css/styles.css' + VER + '">' +
      '\n<style>:root{--verde:' + color(c.verde, '#0b3f31') + ';--medio:' + color(c.medio, '#14624c') + ';--dorado:' + color(c.dorado, '#c9a24b') + ';--crema:' + color(c.crema, '#f8f3e4') + '}</style>\n<script src="' + p + 'js/tema.js' + VER + '"></script>' + (o.extra || '') +
      '\n</head>\n<body data-raiz="' + p + '">\n<a class="saltar" href="#contenido">Saltar al contenido</a>\n' +
      (a.activo && a.texto ? '<p class="aviso">' + (a.enlace ? '<a href="' + url(a.enlace, p) + '"' + fuera(a.enlace) + '>' + esc(a.texto) + '</a>' : esc(a.texto)) + '</p>\n' : '') +
      '<header class="barra oscuro">\n  <div class="wrap">\n    <a class="marca" href="' + (ini || '#contenido') + '">' + MARCA + esc(s.marca) + '</a>\n    <div class="derecha">\n    <nav id="menu" aria-label="Principal">\n' +
      '      <a href="' + ini + '#proyectos"' + act('p') + '>Proyectos</a>\n      <a href="' + p + 'recursos.html"' + act('r') + '>Clases</a>\n' +
      (notasVisibles(d).length ? '      <a href="' + p + 'notas.html"' + act('n') + '>Notas</a>\n' : '') +
      (d.servicios ? '      <a href="' + ini + '#servicios">Servicios</a>\n' : '') +
      '      <a href="' + ini + '#sobre-mi">Sobre mí</a>\n      <a href="' + p + 'hoja-de-vida.html"' + act('h') + '>Hoja de vida</a>\n      <a href="' + ini + '#contacto">Contacto</a>\n    </nav>\n' +
      '    <button class="icono" type="button" data-buscar aria-label="Buscar en el sitio"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button>\n' +
      '    <button class="icono" type="button" data-tema aria-label="Cambiar entre modo claro y oscuro"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor"/></svg></button>\n' +
      '    <button class="abrir" type="button" aria-expanded="false" aria-controls="menu">Menú</button>\n    </div>\n  </div>\n</header>\n<main id="contenido">\n' + cuerpo + '\n</main>\n' +
      '<footer class="final">\n  <div class="wrap">\n    <p>' + esc(s.lema) + '</p>\n    <p>© <span class="anio">2026</span> ' + esc(s.nombre) + ', ' + esc(s.ciudad) + '. <a href="' + p + 'admin/" rel="nofollow">Administrar</a></p>\n  </div>\n</footer>\n' +
      '<dialog id="buscador" aria-label="Buscar en el sitio"><form method="dialog"><label for="q">Buscar</label><button class="cerrar">Cerrar</button></form><input type="search" id="q" autocomplete="off" placeholder="Un proyecto, una clase, una tecnología"><ul id="hallazgos" aria-live="polite"></ul></dialog>\n' +
      ['main'].concat(o.scripts || []).map(function (j) { return '<script src="' + p + 'js/' + j + '.js' + VER + '"></script>\n'; }).join('') + '</body>\n</html>\n';
  }

  /* ---------- Páginas ---------- */
  var OSCUROS = { verde: 1, medio: 1, hondo: 1 };
  function fondo(x) { return /^(verde|medio|hondo|salvia|dorado|oroclaro|crema)$/.test(x.color) ? x.color : 'salvia'; }
  function visibles(d) { return lista(d.proyectos).filter(function (x) { return x.visible !== false && x.nombre && slug(x.slug); }); }
  function wa(s) { return 'https://wa.me/' + encodeURIComponent(String(s.whatsapp || '').replace(/^@/, '')); }
  function y(a) { a = lista(a); return a.length > 1 ? a.slice(0, -1).join(', ') + (/^h?i(?!e)/i.test(a[a.length - 1]) ? ' e ' : ' y ') + a[a.length - 1] : a.join(''); }
  function items(a) { return '<ul class="lista">' + lista(a).map(function (x) { return '<li><b>' + esc(x.titulo) + '</b>' + (x.detalle ? '<span>' + esc(x.detalle) + '</span>' : '') + '</li>'; }).join('') + '</ul>'; }

  function pieza(x) {
    var f = fondo(x);
    return '<a class="pieza f-' + f + (x.ancho ? ' doble' : '') + (OSCUROS[f] ? ' blanca' : '') + '" data-tec="' + esc(lista(x.tecnologias).join('|')) + '" href="proyectos/' + slug(x.slug) + '.html">' + arte(x, false, '') + '<div class="txt"><h3>' + esc(x.nombre) + '</h3><p>' + esc(x.resumen) + '</p><p class="con">' + esc(y(x.tecnologias)) + '</p></div></a>';
  }
  function inicio(d) {
    var s = d.sitio, P = visibles(d), est = P.filter(function (x) { return x.destacado; })[0], otros = P.filter(function (x) { return x !== est; }), h = '';
    var cuenta = {};
    otros.forEach(function (x) { lista(x.tecnologias).forEach(function (t) { cuenta[t] = (cuenta[t] || 0) + 1; }); });
    var tec = Object.keys(cuenta).filter(function (t) { return cuenta[t] > 1; });
    h += '<section class="portada oscuro">\n  <div class="wrap">\n    <div>\n      <h1>' + esc(d.portada.titulo) + '</h1>\n      <p class="intro">' + esc(d.portada.texto) + '</p>\n      <div class="botones"><a class="btn claro" href="#proyectos">Ver proyectos</a><a class="btn linea" href="hoja-de-vida.html">Hoja de vida</a></div>\n    </div>\n    <figure class="clase">' + tales(d.portada.foto.src, 'suma', d.portada.transparente !== false, 'Retrato de ' + s.nombre) + '<figcaption>Mueve el punto: el ángulo siempre mide 90°.<br><span id="suma">73° + 17° + 90° = 180°</span></figcaption></figure>\n  </div>\n</section>\n';
    if (est) {
      var im = lista(est.imagenes);
      h += '<section class="banda suave" id="' + slug(est.slug) + '">\n  <div class="wrap">\n    <div class="par"><h2 class="titulo-estrella">' + esc(est.nombre) + '</h2><div><p class="intro">' + esc(est.resumen) + '</p>' + texto(est.extra, '') + '<div class="botones"><a class="btn" href="proyectos/' + slug(est.slug) + '.html">Conocer ' + esc(est.nombre) + '</a>' + (est.demo ? '<a class="btn linea" href="' + url(est.demo) + '" target="_blank" rel="noopener">Abrir la demo</a>' : '') + '</div></div></div>\n' +
        (im.length ? '    <div class="pantallas' + (im.length < 3 ? ' sola' : '') + '">' + img(im[0], '') + (im.length > 2 ? '<div>' + img(im[1], '') + img(im[2], '') + '</div>' : '') + '</div>' + (est.pie ? '<p class="pie">' + esc(est.pie) + '</p>' : '') : '') + '\n  </div>\n</section>\n';
    }
    h += '<section class="banda" id="proyectos">\n  <div class="wrap">\n    <h2>' + esc(d.textos.proyectos) + '</h2>\n    <p class="intro">' + esc(d.textos.proyectosIntro) + '</p>\n' +
      (tec.length > 1 ? '    <div class="filtros" role="group" aria-label="Filtrar por tecnología"><button type="button" aria-pressed="true" data-f="">Todos</button>' + tec.map(function (t) { return '<button type="button" aria-pressed="false" data-f="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>\n' : '') +
      '    <div class="mosaico">' + otros.map(pieza).join('') + '</div>\n  </div>\n</section>\n';
    h += '<section class="banda oscuro" id="clases">\n  <div class="wrap">\n    <h2>Clases de un minuto</h2>\n    <p class="intro">' + esc(d.textos.clases) + '</p>\n    <div class="indice">' + lista(d.clases).map(function (c) { return '<a href="recursos.html#' + esc(c.id) + '"><b>' + esc(c.titulo) + '</b><span>' + esc(c.materia) + '</span></a>'; }).join('') +
      (lista(d.quiz).length ? '<a href="recursos.html#reto"><b>Ponte a prueba</b><span>' + d.quiz.length + (d.quiz.length === 1 ? ' pregunta' : ' preguntas') + '</span></a>' : '') + '</div>\n  </div>\n</section>\n';
    var N = notasVisibles(d).slice(0, 3);
    if (N.length) h += '<section class="banda suave" id="notas"><div class="wrap"><h2>Notas</h2>' + tarjetasNotas(N, '') + '<div class="botones"><a class="btn linea" href="notas.html">Ver todas las notas</a></div></div></section>\n';
    var S = d.servicios;
    if (S && lista(S.lista).length) h += '<section class="banda suave" id="servicios"><div class="wrap"><h2>' + esc(S.titulo) + '</h2><p class="intro">' + esc(S.intro) + '</p>' + items(S.lista) + '<div class="botones"><a class="btn" href="#contacto">Cuéntame qué necesitas</a></div></div></section>\n';
    h += '<section class="banda" id="sobre-mi">\n  <div class="wrap sobre">\n    <div><h2>' + esc(d.sobre.titulo) + '</h2><p class="grande">' + esc(d.sobre.frase) + '</p><div class="n">' + texto(d.sobre.texto, '') + '</div></div>\n    <dl class="datos">' + lista(d.sobre.datos).map(function (x) { return '<div><dt>' + esc(x.titulo) + '</dt><dd>' + esc(x.detalle) + '</dd></div>'; }).join('') + '</dl>\n  </div>\n</section>\n';
    var pasos = lista(d.trayectoria.pasos);
    if (pasos.length) h += '<section class="banda suave" id="trayectoria">\n  <div class="wrap">\n    <h2>' + esc(d.trayectoria.titulo) + '</h2>\n    <ol class="escalera" style="--n:' + pasos.length + '">' + pasos.map(function (x, i) {
      var k = pasos.length > 1 ? i / (pasos.length - 1) : 1;
      return '<li class="' + (k > .55 ? 'alto' : '') + '" style="--i:' + i + ';--k:' + Math.round(k * 100) + '%"><b>' + esc(x.titulo) + '</b>' + esc(x.detalle) + '</li>';
    }).join('') + '</ol>\n  </div>\n</section>\n';
    var t = d.herramientas;
    h += '<section class="banda" id="formacion">\n  <div class="wrap">\n    <h2>Formación, experiencia y herramientas</h2>\n    <div class="tres"><div><h3>Formación</h3>' + items(d.formacion) + '</div><div><h3>Experiencia</h3>' + items(d.experiencia) + '</div><div><h3>Reconocimientos</h3>' + items(d.reconocimientos) + '</div></div>\n    <div class="tres"><div><h3>Uso a diario</h3><p class="usa">' + esc(t.diario) + '</p></div><div><h3>También manejo</h3><p class="usa">' + esc(t.manejo) + '</p></div><div><h3>Estoy aprendiendo</h3><p class="usa">' + esc(t.aprendiendo) + '</p></div></div>\n  </div>\n</section>\n';
    if (lista(d.testimonios).length) h += '<section class="banda suave" id="testimonios"><div class="wrap"><h2>Lo que dicen de mi trabajo</h2><div class="citas">' + d.testimonios.map(function (x) { return '<figure><blockquote>' + esc(x.texto) + '</blockquote><figcaption><b>' + esc(x.nombre) + '</b>' + (x.cargo ? '<br>' + esc(x.cargo) : '') + '</figcaption></figure>'; }).join('') + '</div></div></section>\n';
    var via = function (v, href, nom) { return v ? '<li><a href="' + href + '"' + fuera(href) + '>' + esc(v) + '</a><span>' + nom + '</span></li>' : ''; };
    var ig = String(s.instagram || '').replace(/^@/, ''), gh = String(s.github || '');
    h += '<section class="banda oscuro" id="contacto">\n  <div class="wrap contacto">\n    <div><h2>' + esc(d.contacto.titulo) + '</h2><p class="intro">' + esc(d.contacto.texto) + '</p><ul class="vias">' +
      via(s.correo, 'mailto:' + esc(s.correo), 'Correo') + via(s.whatsapp, wa(s), 'WhatsApp') + via(ig && '@' + ig, 'https://www.instagram.com/' + encodeURIComponent(ig) + '/', 'Instagram') + via(gh && 'github.com/' + gh, 'https://github.com/' + encodeURIComponent(gh), 'GitHub') +
      '</ul></div>\n    <form id="form" action="https://formsubmit.co/' + esc(s.correo) + '" method="POST" novalidate data-correo="' + esc(s.correo) + '" data-wa="' + wa(s) + '">\n' +
      '      <label for="f-nombre">Nombre<input type="text" id="f-nombre" name="name" autocomplete="name" required aria-describedby="f-nombre-e"><span class="falta" id="f-nombre-e"></span></label>\n      <label for="f-correo">Tu correo<input type="email" id="f-correo" name="email" autocomplete="email" required aria-describedby="f-correo-e"><span class="falta" id="f-correo-e"></span></label>\n      <label for="f-msg">Mensaje<textarea id="f-msg" name="message" rows="6" required aria-describedby="f-msg-e"></textarea><span class="falta" id="f-msg-e"></span></label>\n      <input class="trampa" type="text" id="f-honey" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">\n      <div><button class="btn claro" type="submit">Enviar mensaje</button></div>\n      <p class="estado" id="estado" role="status"></p>\n    </form>\n  </div>\n</section>';
    var ld = { '@context': 'https://schema.org', '@type': 'Person', name: s.nombre, alternateName: s.marca, url: URL_SITIO, image: URL_SITIO + 'images/santi.jpg', jobTitle: 'Desarrollador full stack y futuro docente', address: { '@type': 'PostalAddress', addressLocality: s.ciudad, addressCountry: 'CO' }, email: 'mailto:' + s.correo, sameAs: ['https://github.com/' + gh, 'https://www.instagram.com/' + ig + '/'] };
    return pagina(d, 'index.html', s.nombre + ', docente y desarrollador', s.descripcion, h, { extra: '\n<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>' });
  }

  var COMPARTIR = '<button class="btn linea" type="button" data-compartir>Compartir</button>';
  function proyecto(d, x, sig) {
    var f = fondo(x), osc = OSCUROS[f], im = lista(x.imagenes), s = slug(x.slug);
    var bloque = function (t, c) { return '<section class="bloque"><h2>' + esc(t) + '</h2><div>' + c + '</div></section>'; };
    var gal = im.slice(DIBUJOS[x.dibujo] ? 0 : 1).filter(function (i) { return i.src; });
    var c = lista(x.secciones).map(function (b) { return bloque(b.titulo, texto(b.texto, '../')); });
    if (gal.length) c.splice(Math.min(2, c.length), 0, bloque('Cómo se ve', '<div class="galeria">' + gal.map(function (i) { return img(i, '../'); }).join('') + '</div>' + (x.pie ? '<p class="pie">' + esc(x.pie) + '</p>' : '')));
    if (lista(x.tecnologias).length) c.push(bloque('Hecho con', '<p>' + esc(y(x.tecnologias)) + '.</p>'));
    return pagina(d, 'proyectos/' + s + '.html', x.nombre + ', un proyecto de ' + d.sitio.nombre, x.descripcion || x.resumen,
      '<section class="cab f-' + f + (osc ? ' blanca oscuro' : '') + '">\n  <div class="wrap">\n    <div><a class="volver" href="../index.html#proyectos">Todos los proyectos</a><h1>' + esc(x.nombre) + '</h1><p class="intro">' + esc(x.descripcion || x.resumen) + '</p><div class="botones">' +
      (x.demo ? '<a class="btn' + (osc ? ' claro' : '') + '" href="' + url(x.demo) + '" target="_blank" rel="noopener">Abrir la demo</a>' : '') + (x.codigo ? '<a class="btn' + (x.demo ? ' linea' : osc ? ' claro' : '') + '" href="' + url(x.codigo) + '" target="_blank" rel="noopener">Ver el código</a>' : '') + COMPARTIR + '</div></div>\n    <div class="arte">' + arte(x, true, '../') + '</div>\n  </div>\n</section>\n<div class="banda"><div class="wrap texto">' + c.join('\n') + '</div></div>' +
      (sig && sig !== x ? '\n<a class="sigue" href="' + slug(sig.slug) + '.html"><div class="wrap">Siguiente proyecto<b>' + esc(sig.nombre) + '</b></div></a>' : ''), { activa: 'p' });
  }

  function mesa(id) {
    var g = '', i;
    for (i = -6; i < 7; i++) g += '<path d="M' + (200 + i * 32) + ' 0V320M0 ' + (160 + i * 25) + 'H400"/>';
    return {
      tales: '<p class="dicho corto" id="suma"></p>' + tales('', 'suma') + '<p>Arrastra el punto, o usa las flechas del teclado.</p>',
      recta: '<p class="dicho corto" id="recta-d" aria-live="polite"></p><svg viewBox="0 0 400 320" aria-hidden="true"><rect width="400" height="320" fill="var(--papel)"/><g stroke="var(--linea)">' + g + '</g><path d="M0 160H400M200 0V320" stroke="var(--tinta)" stroke-width="2"/><polyline id="escalon" fill="var(--dorado)" fill-opacity=".6" stroke="var(--tinta)" stroke-width="2"/><line id="linea" stroke="var(--accion)" stroke-width="4"/><circle id="corte" r="7" fill="var(--tinta)"/></svg><div class="mandos"><label for="m">Pendiente, m<output id="m-v" for="m"></output><input type="range" id="m" min="-3" max="3" step="0.5" value="1.5"></label><label for="b">Corte, b<output id="b-v" for="b"></output><input type="range" id="b" min="-4" max="4" step="1" value="-1"></label></div>',
      interes: '<p class="dicho" id="interes-d" aria-live="polite"></p><svg viewBox="0 0 400 300" preserveAspectRatio="none" class="curva" aria-hidden="true"><rect width="400" height="300" fill="var(--papel)"/><path id="area" fill="var(--medio)"/><path id="simple" fill="none" stroke="var(--dorado)" stroke-width="4" vector-effect="non-scaling-stroke"/></svg><p>Verde: compuesto. Línea dorada: simple.</p><div class="mandos"><label for="tasa">Tasa<output id="tasa-v" for="tasa"></output><input type="range" id="tasa" min="1" max="20" value="8"></label><label for="anos">Tiempo<output id="anos-v" for="anos"></output><input type="range" id="anos" min="1" max="40" value="25"></label></div>',
      binario: '<p class="dicho" id="bits-d" aria-live="polite"></p><div class="bits" id="bits"></div><p>Toca cada bit para encenderlo o apagarlo.</p>'
    }[id] || '';
  }
  function recursos(d) {
    var h = '<section class="oscuro cabeza"><div class="wrap"><h1>Clases de un minuto</h1><p class="intro">Una idea por clase. Mueve algo, mira qué pasa y responde la pregunta antes de abrir la respuesta.</p></div></section>\n';
    lista(d.clases).forEach(function (c) {
      h += '<section class="leccion" id="' + esc(c.id) + '"><div class="wrap"><div><p class="materia">' + esc(c.materia) + '</p><h2>' + esc(c.titulo) + '</h2><p class="idea">' + esc(c.idea) + '</p><details><summary>' + esc(c.pregunta) + '</summary><p>' + esc(c.respuesta) + '</p></details></div><div class="mesa">' + mesa(c.id) + '</div></div></section>\n';
    });
    var Q = lista(d.quiz).filter(function (q) { return q.pregunta && lista(q.opciones).length > 1; });
    if (Q.length) h += '<section class="banda oscuro" id="reto"><div class="wrap"><h2>Ponte a prueba</h2><p class="intro" id="reto-avance">Elige una respuesta en cada pregunta.</p><div class="reto">' + Q.map(function (q) {
      return '<div class="pregunta" data-ok="' + (+q.correcta || 0) + '"><h3>' + esc(q.pregunta) + '</h3><div class="opciones">' + q.opciones.map(function (o) { return '<button type="button">' + esc(o) + '</button>'; }).join('') + '</div><p class="porque" hidden>' + esc(q.explicacion) + '</p></div>';
    }).join('') + '</div><div class="botones"><button class="btn claro" type="button" id="reto-sigue" hidden>Siguiente pregunta</button></div></div></section>\n';
    var G = lista(d.guias).filter(function (g) { return g.titulo && g.url; });
    h += '<section class="banda" id="guias"><div class="wrap"><h2>Guías para descargar</h2>' + (G.length ? '<ul class="guias">' + G.map(function (g) { return '<li><a href="' + url(g.url) + '" target="_blank" rel="noopener">' + esc(g.titulo) + '</a><p>' + esc([g.materia, g.descripcion].filter(Boolean).join('. ')) + '</p></li>'; }).join('') + '</ul>' : '<p class="intro">Todavía no hay guías publicadas. <a href="index.html#contacto">Dime qué tema quieres</a> y empiezo por ese.</p>') + '</div></section>';
    return pagina(d, 'recursos.html', 'Clases de un minuto, por ' + d.sitio.nombre, 'Clases interactivas de geometría, matemáticas, economía y tecnología. Mueve algo, mira qué pasa y responde la pregunta.', h, { activa: 'r', scripts: ['lecciones'] });
  }

  function tarjetasNotas(N, p) {
    return '<ul class="notas">' + N.map(function (n) { return '<li><a href="' + p + 'notas/' + slug(n.slug) + '.html"><b>' + esc(n.titulo) + '</b></a><p>' + esc(n.resumen) + '</p><time datetime="' + esc(n.fecha) + '">' + fecha(n.fecha) + '</time></li>'; }).join('') + '</ul>';
  }
  function hojaDeVida(d) {
    var s = d.sitio, t = d.herramientas, P = visibles(d);
    return pagina(d, 'hoja-de-vida.html', 'Hoja de vida de ' + s.nombre, s.descripcion, '<div class="wrap cv"><header><div><h1>' + esc(s.nombre) + '</h1><p>' + esc(s.ciudad) + ', Colombia</p><p><a href="mailto:' + esc(s.correo) + '">' + esc(s.correo) + '</a><br>WhatsApp ' + esc(s.whatsapp) + '<br><a href="' + URL_SITIO + '">dasanmos.github.io</a></p></div><button class="btn" type="button" data-imprimir>Guardar como PDF</button></header>' +
      '<section><h2>Perfil</h2><div>' + texto(d.sobre.texto, '') + '</div></section><section><h2>Experiencia</h2>' + items(d.experiencia) + '</section><section><h2>Formación</h2>' + items(d.formacion) + '</section>' +
      '<section><h2>Proyectos</h2><ul class="lista">' + P.map(function (x) { return '<li><b>' + esc(x.nombre) + '</b><span>' + esc(x.descripcion || x.resumen) + ' ' + esc(y(x.tecnologias)) + '.</span></li>'; }).join('') + '</ul></section>' +
      '<section><h2>Herramientas</h2><div><p><b>A diario:</b> ' + esc(t.diario) + '</p><p><b>También:</b> ' + esc(t.manejo) + '</p><p><b>Aprendiendo:</b> ' + esc(t.aprendiendo) + '</p></div></section><section><h2>Reconocimientos</h2>' + items(d.reconocimientos) + '</section></div>', { activa: 'h' });
  }

  /* Devuelve { ruta: contenido } con todo el sitio */
  function todo(d) {
    var f = {}, P = visibles(d), N = notasVisibles(d), B = [];
    f['index.html'] = inicio(d);
    f['recursos.html'] = recursos(d);
    f['hoja-de-vida.html'] = hojaDeVida(d);
    P.forEach(function (x, i) { f['proyectos/' + slug(x.slug) + '.html'] = proyecto(d, x, P[(i + 1) % P.length]); B.push({ t: x.nombre, d: x.resumen, k: 'Proyecto', u: 'proyectos/' + slug(x.slug) + '.html', x: lista(x.tecnologias).join(' ') + ' ' + lista(x.secciones).map(function (s) { return s.titulo + ' ' + s.texto; }).join(' ') }); });
    lista(d.clases).forEach(function (c) { B.push({ t: c.titulo, d: c.idea, k: 'Clase de ' + c.materia, u: 'recursos.html#' + c.id, x: '' }); });
    lista(d.guias).forEach(function (g) { if (g.titulo && g.url) B.push({ t: g.titulo, d: g.descripcion, k: 'Guía', u: 'recursos.html#guias', x: g.materia }); });
    if (N.length) {
      f['notas.html'] = pagina(d, 'notas.html', 'Notas de ' + d.sitio.nombre, 'Notas sobre educación, programación y proyectos.', '<section class="oscuro cabeza"><div class="wrap"><h1>Notas</h1></div></section><div class="banda"><div class="wrap">' + tarjetasNotas(N, '') + '</div></div>', { activa: 'n' });
      N.forEach(function (n) {
        f['notas/' + slug(n.slug) + '.html'] = pagina(d, 'notas/' + slug(n.slug) + '.html', n.titulo, n.resumen, '<article class="wrap nota"><a class="volver" href="../notas.html">Todas las notas</a><h1>' + esc(n.titulo) + '</h1><time datetime="' + esc(n.fecha) + '">' + fecha(n.fecha) + '</time>' + texto(n.texto, '../') + '<div class="botones">' + COMPARTIR + '</div></article>', { activa: 'n' });
        B.push({ t: n.titulo, d: n.resumen, k: 'Nota', u: 'notas/' + slug(n.slug) + '.html', x: n.texto });
      });
    }
    f['404.html'] = pagina(d, '404.html', 'Página no encontrada', 'Esta página no existe.', '<section class="banda"><div class="wrap"><h1 class="t404">Esta página no existe</h1><p class="intro">Puede que el enlace haya cambiado.</p><div class="botones"><a class="btn" href="/">Ir al inicio</a><a class="btn linea" href="/#proyectos">Ver proyectos</a></div></div></section>', { noindex: true });
    f['datos/buscar.json'] = JSON.stringify(B);
    f['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + Object.keys(f).filter(function (k) { return /\.html$/.test(k) && k !== '404.html'; }).map(function (k) { return '<url><loc>' + URL_SITIO + (k === 'index.html' ? '' : k) + '</loc></url>\n'; }).join('') + '</urlset>\n';
    return f;
  }
  return { todo: todo, slug: slug, dibujos: Object.keys(DIBUJOS) };
});
