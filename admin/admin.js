(function () {
  'use strict';
  var REPO = 'dasanmos/dasanmos.github.io', RAMA = 'main', ARCH = 'datos/contenido.json', API = 'https://api.github.com/repos/' + REPO;
  var $ = function (id) { return document.getElementById(id); }, R = window.Render;
  var clave = '', d = null, publicado = '', shaBase = null, archivos = {}, pila = [], sec = 0, pagina = 'index.html', scrollV = 0, reloj = 0, ocupado = false;
  var RAIZ = new URL('../', location.href).href;

  function el(t, p, h) {
    var e = document.createElement(t);
    Object.keys(p || {}).forEach(function (k) { if (k === 'cls') e.className = p[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), p[k]); else if (k in e && k !== 'list') e[k] = p[k]; else e.setAttribute(k, p[k]); });
    [].concat(h || []).forEach(function (x) { if (x != null) e.append(x); });
    return e;
  }
  function guarda(donde, k, v) { try { v == null ? donde.removeItem(k) : donde.setItem(k, v); return true; } catch (e) { return false; } }
  function lee(donde, k) { try { return donde.getItem(k); } catch (e) { return null; } }
  function decir(t, mal) { $('estado').textContent = t; $('estado').className = mal ? 'mal' : ''; }
  var texto = function (o) { return JSON.stringify(o, null, 2); };
  var hay = function () { return d && (texto(d) !== publicado || Object.keys(archivos).length > 0); };

  /* ---------- GitHub ---------- */
  function gh(ruta, o) {
    o = o || {};
    return fetch(ruta.indexOf('http') === 0 ? ruta : API + ruta, {
      method: o.metodo || 'GET', cache: 'no-store', body: o.cuerpo ? JSON.stringify(o.cuerpo) : undefined,
      headers: { Authorization: 'Bearer ' + clave, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.ok) return j;
        var m = { 401: 'GitHub no reconoce la clave. Puede estar mal copiada o vencida: crea otra y vuelve a entrar.', 403: 'La clave no tiene permiso para cambiar el sitio. Revisa que incluya Contents con «Read and write».', 404: 'La clave no puede ver el repositorio del sitio. Revisa que hayas marcado dasanmos.github.io.', 409: 'Alguien publicó justo ahora. Inténtalo de nuevo.', 422: 'GitHub rechazó el cambio. Inténtalo de nuevo.' }[r.status];
        if (r.status === 403 && /rate limit/i.test(j.message || '')) m = 'GitHub pide esperar unos minutos antes de seguir.';
        var e = new Error(m || 'GitHub respondió con el error ' + r.status + '.'); e.status = r.status; throw e;
      });
    }, function () { throw new Error('No hay conexión con GitHub. Revisa tu internet e inténtalo de nuevo.'); });
  }
  function deB64(b) { return new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), function (c) { return c.charCodeAt(0); })); }
  function traer(ref) { return gh('/contents/' + ARCH + '?ref=' + (ref || RAMA)).then(function (j) { return { sha: j.sha, d: JSON.parse(deB64(j.content)) }; }); }

  /* ---------- Entrada ---------- */
  function entrar(k, recordar) {
    clave = k;
    return traer().then(function (x) {
      guarda(sessionStorage, 'panel-clave', k); guarda(localStorage, 'panel-clave', recordar ? k : null);
      shaBase = x.sha; abrir(x.d);
    });
  }
  function abrir(datos) {
    d = datos; publicado = texto(datos); pila = []; archivos = {};
    var b = null;
    try { b = JSON.parse(lee(localStorage, 'panel-borrador')); } catch (e) {}
    $('entrada').hidden = true; $('panel').hidden = false;
    menu(); editor(); vista();
    decir(clave ? 'Todo está publicado.' : 'Modo de prueba: los cambios no se publican.');
    if (b && b.d && texto(b.d) !== publicado) preguntar('Tienes un borrador sin publicar', ['Es del ' + new Date(b.t).toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' }) + ', hora de este equipo.', b.base && shaBase && b.base !== shaBase ? 'Desde entonces se publicó otra versión. Si usas el borrador, reemplazará esos cambios.' : ''], [
      ['Usar el borrador', function () { d = b.d; archivos = b.a || {}; editor(); marca(); }, 1],
      ['Descartarlo', function () { guarda(localStorage, 'panel-borrador', null); }]
    ]);
  }
  $('f-entrar').addEventListener('submit', function (e) {
    e.preventDefault();
    var k = $('clave').value.trim(), bt = e.submitter || this.querySelector('.principal');
    if (!k) { $('e-entrar').textContent = 'Pega tu clave de GitHub.'; return; }
    bt.disabled = true; $('e-entrar').textContent = '';
    entrar(k, $('recordar').checked).then(function () { $('clave').value = ''; }).catch(function (x) { clave = ''; $('e-entrar').textContent = x.message; }).finally(function () { bt.disabled = false; });
  });
  $('probar').addEventListener('click', function () {
    clave = ''; shaBase = null;
    fetch('../' + ARCH, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(abrir).catch(function () { $('e-entrar').textContent = 'No se pudo cargar el contenido. Recarga la página.'; });
  });
  $('salir').addEventListener('click', function () {
    var ir = function () { guarda(sessionStorage, 'panel-clave', null); guarda(localStorage, 'panel-clave', null); publicado = texto(d); archivos = {}; location.reload(); };
    if (!hay()) return ir();
    preguntar('Tienes cambios sin publicar', ['El borrador queda guardado en este navegador. Salir borra la clave de este equipo.'], [['Salir', ir, 1], ['Seguir editando', function () {}]]);
  });
  addEventListener('beforeunload', function (e) { if (hay()) e.preventDefault(); });

  function preguntar(t, ps, bs) {
    var c = $('dlg-c');
    c.replaceChildren(el('h2', { textContent: t }));
    ps.filter(Boolean).forEach(function (p) { c.append(typeof p === 'string' ? el('p', { textContent: p }) : p); });
    c.append(el('div', { cls: 'acc' }, bs.map(function (b) { return el('button', { cls: 'b' + (b[2] ? ' principal' : ''), type: 'button', textContent: b[0], onclick: function () { $('dlg').close(); b[1](); } }); })));
    if (!$('dlg').open) $('dlg').showModal();
  }

  /* ---------- Qué se puede editar ---------- */
  var par = function (a, b) { return [{ k: 'titulo', n: a }, { k: 'detalle', n: b }]; };
  var FORMATO = 'Deja una línea vacía entre párrafos. Usa «- » para listas, **negrita** y [texto](https://enlace).';
  var COLORES = [['salvia', 'Verde claro'], ['verde', 'Verde oscuro'], ['medio', 'Verde medio'], ['hondo', 'Verde muy oscuro'], ['dorado', 'Dorado'], ['oroclaro', 'Dorado claro'], ['crema', 'Crema']];
  var S = [
    { n: 'Portada', pag: 'index.html', de: 'portada', f: [{ k: 'titulo', n: 'Título' }, { k: 'texto', n: 'Presentación', t: 'area' }, { k: 'foto', n: 'Foto', t: 'img' }, { k: 'transparente', n: 'La foto no tiene fondo', t: 'si', a: 'Márcalo si es un PNG o WebP recortado. Si no, la foto llena todo el círculo.' }] },
    { n: 'Aviso', pag: 'index.html', de: 'aviso', a: 'Una franja en la parte de arriba de todas las páginas.', f: [{ k: 'activo', n: 'Mostrar el aviso', t: 'si' }, { k: 'texto', n: 'Texto' }, { k: 'enlace', n: 'Enlace (opcional)' }] },
    { n: 'Proyectos', pag: 'index.html', a: 'El orden de la lista es el orden de la web.', f: [{ de: 'textos', k: 'proyectos', n: 'Título de la sección' }, { de: 'textos', k: 'proyectosIntro', n: 'Texto de la sección' },
      { k: 'proyectos', n: 'Proyectos', t: 'lista', uno: 'proyecto', tit: 'nombre', ruta: function (x) { return 'proyectos/' + R.slug(x.slug) + '.html'; }, nuevo: { slug: '', nombre: 'Proyecto nuevo', visible: false, destacado: false, ancho: false, color: 'salvia', dibujo: '', resumen: '', descripcion: '', extra: '', tecnologias: [], demo: '', codigo: '', pie: '', imagenes: [], secciones: [] }, f: [
        { k: 'nombre', n: 'Nombre' }, { k: 'visible', n: 'Mostrar en la web', t: 'si' }, { k: 'destacado', n: 'Es el proyecto principal', t: 'si', a: 'Ocupa la sección grande bajo la portada. Si marcas varios, se usa el primero.' },
        { k: 'resumen', n: 'Resumen para la portada', t: 'area' }, { k: 'extra', n: 'Segundo párrafo', t: 'area', a: 'Solo aparece si es el proyecto principal.' }, { k: 'descripcion', n: 'Frase para su página', t: 'area' },
        { k: 'tecnologias', n: 'Tecnologías', t: 'comas', a: 'Sepáralas con comas. El filtro de la portada sale de aquí.' }, { k: 'demo', n: 'Enlace a la demo' }, { k: 'codigo', n: 'Enlace al código' },
        { k: 'color', n: 'Color de fondo', t: 'op', o: COLORES }, { k: 'dibujo', n: 'Dibujo', t: 'op', o: [['', 'Ninguno: usa la primera imagen'], ['horario', 'Horario'], ['citaciones', 'Citaciones'], ['respuestas', 'Hoja de respuestas'], ['billete', 'Billete'], ['capas', 'Capas']] }, { k: 'ancho', n: 'Ocupa el doble de ancho', t: 'si' },
        { k: 'imagenes', n: 'Imágenes', t: 'lista', uno: 'imagen', tit: 'alt', nuevo: { src: '', alt: '' }, f: [{ k: '', n: 'Imagen', t: 'img' }, { k: 'alt', n: 'Qué se ve en la imagen', a: 'Lo escuchan las personas ciegas y lo leen los buscadores.' }] }, { k: 'pie', n: 'Texto bajo las imágenes' },
        { k: 'secciones', n: 'Secciones de su página', t: 'lista', uno: 'sección', tit: 'titulo', nuevo: { titulo: 'Sección nueva', texto: '' }, f: [{ k: 'titulo', n: 'Título' }, { k: 'texto', n: 'Texto', t: 'md', a: FORMATO }] }] }] },
    { n: 'Clases', pag: 'recursos.html', f: [{ de: 'textos', k: 'clases', n: 'Texto en la portada', t: 'area' }, { k: 'clases', n: 'Clases interactivas', t: 'lista', fija: 1, tit: 'titulo', f: [{ k: 'materia', n: 'Materia' }, { k: 'titulo', n: 'Título' }, { k: 'idea', n: 'La idea', t: 'area' }, { k: 'pregunta', n: 'Pregunta' }, { k: 'respuesta', n: 'Respuesta', t: 'area' }] }] },
    { n: 'Cuestionario', pag: 'recursos.html', a: 'Aparece como «Ponte a prueba» al final de las clases.', f: [{ k: 'quiz', n: 'Preguntas', t: 'lista', uno: 'pregunta', tit: 'pregunta', nuevo: { pregunta: 'Pregunta nueva', opciones: ['Opción 1', 'Opción 2'], correcta: 0, explicacion: '' }, f: [{ k: 'pregunta', n: 'Pregunta', t: 'area' }, { k: 'opciones', n: 'Opciones', t: 'lineas', a: 'Una por línea.' }, { k: 'correcta', n: 'Respuesta correcta', t: 'correcta' }, { k: 'explicacion', n: 'Explicación', t: 'area' }] }] },
    { n: 'Guías', pag: 'recursos.html', a: 'Archivos para descargar en la página de clases.', f: [{ k: 'guias', n: 'Guías', t: 'lista', uno: 'guía', tit: 'titulo', nuevo: { titulo: 'Guía nueva', materia: '', descripcion: '', url: '' }, f: [{ k: 'titulo', n: 'Título' }, { k: 'materia', n: 'Materia' }, { k: 'descripcion', n: 'Descripción', t: 'area' }, { k: 'url', n: 'Archivo o enlace', t: 'arch' }] }] },
    { n: 'Notas', pag: 'index.html', a: 'Tu blog. La sección aparece en la web cuando muestras la primera nota.', f: [{ k: 'notas', n: 'Notas', t: 'lista', uno: 'nota', tit: 'titulo', arriba: 1, ruta: function (x) { return 'notas/' + R.slug(x.slug) + '.html'; }, nuevo: { slug: '', titulo: 'Nota nueva', fecha: '', resumen: '', texto: '', visible: false }, f: [{ k: 'titulo', n: 'Título' }, { k: 'visible', n: 'Mostrar en la web', t: 'si' }, { k: 'fecha', n: 'Fecha', t: 'fecha' }, { k: 'resumen', n: 'Resumen', t: 'area' }, { k: 'texto', n: 'Texto', t: 'md', alto: 16, a: FORMATO + ' Un subtítulo empieza con «## ».' }] }] },
    { n: 'Sobre mí', pag: 'index.html', de: 'sobre', f: [{ k: 'titulo', n: 'Título' }, { k: 'frase', n: 'Frase destacada', t: 'area' }, { k: 'texto', n: 'Texto', t: 'md', a: 'También es el perfil de tu hoja de vida. ' + FORMATO }, { k: 'datos', n: 'Datos', t: 'lista', uno: 'dato', tit: 'titulo', nuevo: { titulo: 'Dato', detalle: '' }, f: par('Nombre', 'Dato') }] },
    { n: 'Trayectoria', pag: 'index.html', de: 'trayectoria', f: [{ k: 'titulo', n: 'Título' }, { k: 'pasos', n: 'Pasos, del primero al último', t: 'lista', uno: 'paso', tit: 'titulo', nuevo: { titulo: 'Paso nuevo', detalle: '' }, f: par('Título', 'Detalle') }] },
    { n: 'Hoja de vida', pag: 'hoja-de-vida.html', a: 'Lo que cambies aquí también cambia en la portada.', f: [{ k: 'experiencia', n: 'Experiencia', t: 'lista', uno: 'experiencia', tit: 'titulo', nuevo: { titulo: 'Lugar', detalle: '' }, f: par('Lugar o proyecto', 'Qué hiciste') }, { k: 'formacion', n: 'Formación', t: 'lista', uno: 'estudio', tit: 'titulo', nuevo: { titulo: 'Título', detalle: '' }, f: par('Título', 'Institución y año') }, { k: 'reconocimientos', n: 'Reconocimientos', t: 'lista', uno: 'reconocimiento', tit: 'titulo', nuevo: { titulo: 'Reconocimiento', detalle: '' }, f: par('Reconocimiento', 'Detalle') }, { de: 'herramientas', k: 'diario', n: 'Uso a diario', t: 'area' }, { de: 'herramientas', k: 'manejo', n: 'También manejo', t: 'area' }, { de: 'herramientas', k: 'aprendiendo', n: 'Estoy aprendiendo', t: 'area' }] },
    { n: 'Testimonios', pag: 'index.html', a: 'La sección aparece cuando agregas el primero. Usa frases reales y pide permiso a quien las dijo.', f: [{ k: 'testimonios', n: 'Testimonios', t: 'lista', uno: 'testimonio', tit: 'nombre', nuevo: { nombre: '', cargo: '', texto: '' }, f: [{ k: 'texto', n: 'Lo que dijo', t: 'area' }, { k: 'nombre', n: 'Nombre' }, { k: 'cargo', n: 'Cargo o relación' }] }] },
    { n: 'Contacto', pag: 'index.html', f: [{ de: 'contacto', k: 'titulo', n: 'Título' }, { de: 'contacto', k: 'texto', n: 'Texto', t: 'area' }, { de: 'sitio', k: 'correo', n: 'Correo', a: 'Aquí llegan los mensajes del formulario. Si lo cambias, FormSubmit te pedirá confirmarlo.' }, { de: 'sitio', k: 'whatsapp', n: 'WhatsApp', a: 'Tu usuario, como @david.mosqueram, o tu número con indicativo y sin espacios.' }, { de: 'sitio', k: 'instagram', n: 'Instagram' }, { de: 'sitio', k: 'github', n: 'GitHub' }] },
    { n: 'Colores', pag: 'index.html', de: 'colores', a: 'El verde oscuro y el medio llevan texto blanco encima; el dorado y el crema, texto oscuro.', f: [{ k: 'verde', n: 'Verde oscuro', t: 'color', def: '#0b3f31', con: '#ffffff' }, { k: 'medio', n: 'Verde medio (botones)', t: 'color', def: '#14624c', con: '#ffffff' }, { k: 'dorado', n: 'Dorado', t: 'color', def: '#c9a24b', con: '#14221c' }, { k: 'crema', n: 'Crema', t: 'color', def: '#f8f3e4', con: '#14221c' }] },
    { n: 'Datos del sitio', pag: 'index.html', de: 'sitio', f: [{ k: 'nombre', n: 'Tu nombre' }, { k: 'marca', n: 'Marca' }, { k: 'ciudad', n: 'Ciudad' }, { k: 'descripcion', n: 'Descripción para Google y al compartir', t: 'area' }, { k: 'lema', n: 'Frase del pie de página', t: 'area' }] }
  ];

  /* ---------- Editor ---------- */
  var ultimo = '', ultimoT = 0;
  function antes(id) { // guarda un punto para deshacer; agrupa lo que se escribe seguido
    var t = Date.now();
    if (id && id === ultimo && t - ultimoT < 1500) { ultimoT = t; return; }
    ultimo = id || ''; ultimoT = t;
    pila.push(JSON.stringify(d)); if (pila.length > 60) pila.shift();
    $('deshacer').disabled = false;
  }
  function marca() {
    decir(!hay() ? 'Todo está publicado.' : clave ? 'Cambios sin publicar. Borrador guardado.' : 'Modo de prueba: los cambios no se publican.');
    clearTimeout(reloj);
    reloj = setTimeout(function () {
      vista();
      if (!clave) return;
      var b = { d: d, a: archivos, t: Date.now(), base: shaBase };
      if (!hay()) guarda(localStorage, 'panel-borrador', null);
      else if (!guarda(localStorage, 'panel-borrador', JSON.stringify(b))) { b.a = {}; guarda(localStorage, 'panel-borrador', JSON.stringify(b)); decir('Los archivos pesan mucho para el borrador. Publica antes de cerrar.', true); }
    }, 450);
  }
  $('deshacer').addEventListener('click', function () { if (!pila.length) return; d = JSON.parse(pila.pop()); ultimo = ''; this.disabled = !pila.length; editor(); marca(); });

  function menu() {
    $('secciones').replaceChildren.apply($('secciones'), S.map(function (s, i) {
      var b = el('button', { type: 'button', textContent: s.n, onclick: function () { sec = i; pagina = s.pag; scrollV = 0; menu(); editor(); vista(); $('editor').scrollTop = 0; } });
      if (i === sec) b.setAttribute('aria-current', 'true');
      return b;
    }));
  }
  var n = 0, abiertos = {};
  function editor() {
    var s = S[sec], e = $('editor'), y = e.scrollTop;
    n = 0;
    e.replaceChildren(el('h2', { textContent: s.n }), el('p', { cls: 'ayuda', textContent: s.a || '' }));
    s.f.forEach(function (f) { e.append(campo(f, f.de ? d[f.de] : s.de ? d[s.de] : d, sec + '.' + (f.de || s.de || ''))); });
    e.scrollTop = y;
  }
  function luz(h) { return [1, 3, 5].map(function (i) { var c = parseInt(h.substr(i, 2), 16) / 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }).reduce(function (a, c, i) { return a + c * [.2126, .7152, .0722][i]; }, 0); }
  function contraste(a, b) { a = luz(a); b = luz(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }

  function campo(f, o, via) {
    var id = 'c' + (++n), t = f.t || 'txt', v = f.k ? o[f.k] : o, ruta = via + '.' + f.k;
    var pon = function (x) { antes(ruta); o[f.k] = x; marca(); };
    var ay = f.a ? el('p', { cls: 'ayuda', textContent: f.a }) : null, et = el('label', { htmlFor: id, textContent: f.n }), c;
    if (t === 'lista') return lista(f, o, ruta);
    if (t === 'si') { c = el('input', { type: 'checkbox', id: id, checked: !!v, onchange: function () { pon(c.checked); } }); return el('div', { cls: 'campo fila' }, [c, et, ay]); }
    if (t === 'color') {
      var av = el('p', { cls: 'error' }), rev = function () { av.textContent = contraste(c.value, f.con) < 4.5 ? 'Con este tono el texto se lee mal. Prueba uno ' + (f.con === '#ffffff' ? 'más oscuro.' : 'más claro.') : ''; };
      c = el('input', { type: 'color', id: id, value: v || f.def, oninput: function () { pon(c.value); rev(); } }); rev();
      return el('div', { cls: 'campo fila' }, [c, et, el('button', { type: 'button', cls: 'mini', textContent: 'Original', onclick: function () { c.value = f.def; pon(f.def); rev(); } }), av]);
    }
    if (t === 'op') { c = el('select', { id: id, onchange: function () { pon(c.value); } }, f.o.map(function (x) { return el('option', { value: x[0], textContent: x[1] }); })); c.value = v || ''; }
    else if (t === 'correcta') { c = el('select', { id: id, onchange: function () { pon(+c.value); } }, (o.opciones || []).map(function (x, i) { return el('option', { value: i, textContent: x }); })); c.value = v || 0; }
    else if (t === 'comas') c = el('input', { type: 'text', id: id, value: (v || []).join(', '), oninput: function () { pon(c.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean)); } });
    else if (t === 'lineas') c = el('textarea', { id: id, rows: 4, value: (v || []).join('\n'), oninput: function () { pon(c.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean)); }, onchange: function () { if ((o.correcta || 0) >= o.opciones.length) o.correcta = 0; editor(); } });
    else if (t === 'area' || t === 'md') c = el('textarea', { id: id, rows: f.alto || (t === 'md' ? 8 : 3), value: v || '', oninput: function () { pon(c.value); } });
    else if (t === 'fecha') c = el('input', { type: 'date', id: id, value: v || '', onchange: function () { pon(c.value); } });
    else if (t === 'img') return imagen(f, o, id, et);
    else if (t === 'arch') return archivo(f, o, id, et, pon);
    else c = el('input', { type: 'text', id: id, value: v || '', oninput: function () { pon(c.value); } });
    return el('div', { cls: 'campo' }, [et, c, ay]);
  }

  function lista(f, o, ruta) {
    var a = o[f.k] = o[f.k] || [], caja = el('div', { cls: 'lista' });
    a.forEach(function (x, i) {
      var r = ruta + '.' + i, mover = function (j) { return function (e) { e.preventDefault(); antes(); a.splice(i, 1); a.splice(j, 0, x); var t = abiertos[r]; abiertos[r] = abiertos[ruta + '.' + j]; abiertos[ruta + '.' + j] = t; editor(); marca(); }; };
      var sp = el('span', { textContent: (x[f.tit] || 'Sin título') + (x.visible === false ? ' (oculto)' : '') });
      var de = el('details', { cls: 'elem', open: !!abiertos[r] }), cu = el('div', { cls: 'cuerpo' });
      var llenar = function () { if (cu.childNodes.length) return; f.f.forEach(function (g) { cu.append(campo(g, x, r)); }); };
      de.addEventListener('toggle', function () { abiertos[r] = de.open; if (de.open) { llenar(); if (f.ruta && x.visible !== false && x.slug) { pagina = f.ruta(x); scrollV = 0; vista(); } } });
      cu.addEventListener('input', function () { sp.textContent = (x[f.tit] || 'Sin título') + (x.visible === false ? ' (oculto)' : ''); });
      if (de.open) llenar();
      de.append(el('summary', {}, [sp].concat(f.fija ? [] : [
        el('button', { type: 'button', cls: 'mini', textContent: 'Subir', disabled: !i, onclick: mover(i - 1) }), el('button', { type: 'button', cls: 'mini', textContent: 'Bajar', disabled: i === a.length - 1, onclick: mover(i + 1) }),
        el('button', { type: 'button', cls: 'mini peligro', textContent: 'Borrar', onclick: function (e) { e.preventDefault(); preguntar('¿Borrar «' + (x[f.tit] || 'Sin título') + '»?', ['Puedes recuperarlo con Deshacer mientras no cierres el panel.'], [['Borrar', function () { antes(); a.splice(i, 1); abiertos = {}; editor(); marca(); }, 1], ['Cancelar', function () {}]]); } })])), cu);
      caja.append(de);
    });
    if (!f.fija) caja.append(el('button', { type: 'button', cls: 'b nuevo', textContent: 'Agregar ' + f.uno, onclick: function () {
      antes(); var x = JSON.parse(JSON.stringify(f.nuevo)), j = f.arriba ? 0 : a.length;
      if ('fecha' in x) { var h = new Date(); x.fecha = h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) + '-' + ('0' + h.getDate()).slice(-2); }
      if (f.arriba) { a.unshift(x); abiertos = {}; } else a.push(x);
      abiertos[ruta + '.' + j] = true; editor(); marca();
    } }));
    return el('div', { cls: 'campo' }, [el('h3', { textContent: f.n, style: 'margin-bottom:.6rem' }), caja]);
  }

  function base64(b) { return new Promise(function (si, no) { var r = new FileReader(); r.onload = function () { si(r.result); }; r.onerror = no; r.readAsDataURL(b); }); }
  function nombre(f, ext) { var p = f.name.lastIndexOf('.'); return (R.slug(f.name.slice(0, p > 0 ? p : undefined)) || 'archivo') + '-' + Date.now().toString(36) + '.' + ext; }
  function reducir(f) { // máximo 1600 px y formato liviano
    return createImageBitmap(f, { imageOrientation: 'from-image' }).then(function (m) {
      var k = Math.min(1, 1600 / Math.max(m.width, m.height)), c = document.createElement('canvas');
      c.width = Math.round(m.width * k); c.height = Math.round(m.height * k); c.getContext('2d').drawImage(m, 0, 0, c.width, c.height);
      var u = c.toDataURL('image/webp', .86), ext = 'webp';
      if (u.indexOf('data:image/webp')) { u = c.toDataURL('image/png'); ext = 'png'; }
      return { u: u, ext: ext, w: c.width, h: c.height };
    });
  }
  function ver(src) { return archivos[src] || (src ? new URL(src, RAIZ).href : ''); }
  function imagen(f, o, id, et) {
    var x = f.k ? (o[f.k] = o[f.k] || {}) : o, er = el('p', { cls: 'error', role: 'alert' }), im = el('img', { alt: '', src: ver(x.src) || 'data:,', hidden: !x.src });
    var c = el('input', { type: 'file', id: id, accept: 'image/png,image/jpeg,image/webp', onchange: function () {
      if (!c.files[0]) return; er.textContent = '';
      reducir(c.files[0]).then(function (r) { antes(); var p = 'images/' + nombre(c.files[0], r.ext); archivos[p] = r.u; x.src = p; x.w = r.w; x.h = r.h; im.src = r.u; im.hidden = false; marca(); }).catch(function () { er.textContent = 'No se pudo abrir esa imagen. Usa JPG, PNG o WebP.'; });
    } });
    return el('div', { cls: 'campo' }, [et, el('div', { cls: 'imagen' }, [im, c]), er]);
  }
  function archivo(f, o, id, et, pon) {
    var er = el('p', { cls: 'error', role: 'alert' }), t = el('input', { type: 'text', id: id, value: o[f.k] || '', placeholder: 'https://… o sube un archivo', oninput: function () { pon(t.value.trim()); } });
    var c = el('input', { type: 'file', accept: '.pdf,.docx,.pptx,.xlsx', 'aria-label': 'Subir archivo', style: 'margin-top:.6rem', onchange: function () {
      var a = c.files[0]; if (!a) return; er.textContent = '';
      var ext = a.name.split('.').pop().toLowerCase();
      if (['pdf', 'docx', 'pptx', 'xlsx'].indexOf(ext) < 0) { er.textContent = 'Sube un PDF, Word, PowerPoint o Excel.'; return; }
      if (a.size > 20e6) { er.textContent = 'El archivo pesa más de 20 MB. Súbelo a Drive y pega aquí el enlace.'; return; }
      base64(a).then(function (u) { antes(); var p = 'recursos/' + nombre(a, ext); archivos[p] = u; o[f.k] = p; t.value = p; marca(); });
    } });
    return el('div', { cls: 'campo' }, [et, t, c, er]);
  }

  /* ---------- Vista previa ---------- */
  function poneSlugs() { // la dirección se fija la primera vez que se muestra, y no cambia después
    [['proyectos', 'nombre'], ['notas', 'titulo']].forEach(function (g) {
      var usados = {};
      (d[g[0]] || []).forEach(function (x) { if (x.slug) usados[R.slug(x.slug)] = 1; });
      (d[g[0]] || []).forEach(function (x) { if (!x.slug && x.visible) { var b = R.slug(x[g[1]]) || 'pagina', s = b, i = 2; while (usados[s]) s = b + '-' + i++; x.slug = s; usados[s] = 1; } });
    });
  }
  function vista() {
    if (!d) return;
    poneSlugs();
    var f = R.todo(d), ps = Object.keys(f).filter(function (k) { return /\.html$/.test(k) && k !== '404.html'; });
    if (!f[pagina]) pagina = S[sec].pag;
    $('pag').replaceChildren.apply($('pag'), ps.map(function (k) { return el('option', { value: k, textContent: { 'index.html': 'Portada', 'recursos.html': 'Clases', 'hoja-de-vida.html': 'Hoja de vida', 'notas.html': 'Notas' }[k] || k.replace('.html', '') }); }));
    $('pag').value = pagina;
    var h = f[pagina], arriba = pagina.indexOf('/') > 0 ? '../' : '';
    Object.keys(archivos).forEach(function (p) { h = h.split('"' + arriba + p + '"').join('"' + archivos[p] + '"'); });
    h = h.replace('<head>', '<head>\n<base href="' + new URL(pagina, RAIZ).href + '">').replace('</body>', '<script src="' + arriba + 'js/vista.js"></script></body>').replace(' data-saludo', '');
    $('vista').srcdoc = h;
  }
  $('vista').addEventListener('load', function () { this.contentWindow.postMessage({ y: scrollV }, '*'); });
  $('pag').addEventListener('change', function () { pagina = this.value; scrollV = 0; vista(); });
  $('ancho').addEventListener('click', function () { var c = $('vista').classList.toggle('cel'); this.setAttribute('aria-pressed', c); this.textContent = c ? 'Ancho completo' : 'Celular'; });
  $('alternar').addEventListener('click', function () { this.textContent = $('panel').classList.toggle('viendo') ? 'Volver a editar' : 'Ver vista previa'; });
  addEventListener('message', function (e) {
    if (e.source !== $('vista').contentWindow || !e.data) return;
    if (e.data.vista === 'scroll') scrollV = +e.data.y || 0;
    if (e.data.vista === 'ir') { var u; try { u = new URL(e.data.href, new URL(pagina, RAIZ)); } catch (x) { return; } if (u.href.indexOf(RAIZ) === 0) { var p = u.pathname.slice(new URL(RAIZ).pathname.length) || 'index.html'; if (/\.html$/.test(p)) { pagina = p; scrollV = 0; vista(); } } }
  });

  /* ---------- Publicar ---------- */
  function revisar() {
    var m = [];
    if (!d.sitio.nombre.trim() || !d.portada.titulo.trim()) m.push('Faltan tu nombre o el título de la portada.');
    if (!/^\S+@\S+\.\S+$/.test(d.sitio.correo)) m.push('El correo de contacto no es válido.');
    d.proyectos.forEach(function (x) { if (x.visible && !x.nombre.trim()) m.push('Hay un proyecto visible sin nombre.'); });
    d.notas.forEach(function (x) { if (x.visible && !x.titulo.trim()) m.push('Hay una nota visible sin título.'); });
    d.quiz.forEach(function (x) { if (x.opciones.length < 2) m.push('La pregunta «' + x.pregunta + '» necesita al menos dos opciones.'); });
    return m;
  }
  function publicar(forzar) {
    if (ocupado) return;
    if (!clave) return preguntar('Falta tu clave de GitHub', ['Estás en modo de prueba. Para publicar, vuelve a la entrada y pega tu clave. Los cambios de esta prueba no se conservan.'], [['Ir a la entrada', function () { publicado = texto(d); archivos = {}; location.reload(); }, 1], ['Seguir probando', function () {}]]);
    if (!hay()) return decir('No hay cambios por publicar.');
    poneSlugs();
    var m = revisar();
    if (m.length) return preguntar('Revisa esto antes de publicar', m, [['Entendido', function () {}, 1]]);
    ocupado = true; $('publicar').disabled = true; decir('Publicando…');
    var nuevo = JSON.parse(JSON.stringify(d)), json = texto(nuevo), subir = {}, cabeza, arbol, viejo;
    Object.keys(archivos).forEach(function (p) { if (json.indexOf(p) >= 0) subir[p] = archivos[p]; });
    gh('/git/ref/heads/' + RAMA).then(function (r) { cabeza = r.object.sha; return Promise.all([gh('/git/commits/' + cabeza), traer(cabeza)]); }).then(function (x) {
      arbol = x[0].tree.sha; viejo = x[1];
      if (viejo.sha !== shaBase && !forzar) { var e = new Error('otra'); e.otra = 1; throw e; }
      return Object.keys(subir).reduce(function (p, k) { return p.then(function (l) { return gh('/git/blobs', { metodo: 'POST', cuerpo: { content: subir[k].split(',')[1], encoding: 'base64' } }).then(function (b) { return l.concat({ path: k, mode: '100644', type: 'blob', sha: b.sha }); }); }); }, Promise.resolve([]));
    }).then(function (l) {
      var f = R.todo(nuevo), v = R.todo(viejo.d);
      f[ARCH] = json + '\n';
      Object.keys(f).forEach(function (k) { l.push({ path: k, mode: '100644', type: 'blob', content: f[k] }); });
      Object.keys(v).forEach(function (k) { if (!(k in f)) l.push({ path: k, mode: '100644', type: 'blob', sha: null }); });
      return gh('/git/trees', { metodo: 'POST', cuerpo: { base_tree: arbol, tree: l } });
    }).then(function (t) { return gh('/git/commits', { metodo: 'POST', cuerpo: { message: 'Contenido actualizado desde el panel', tree: t.sha, parents: [cabeza] } }); })
      .then(function (c) { return gh('/git/refs/heads/' + RAMA, { metodo: 'PATCH', cuerpo: { sha: c.sha, force: false } }).then(function () { return traer(c.sha); }); })
      .then(function (x) {
        shaBase = x.sha; publicado = json; Object.keys(subir).forEach(function (k) { delete archivos[k]; });
        if (texto(d) === json) { archivos = {}; guarda(localStorage, 'panel-borrador', null); }
        decir('Guardado. La web se actualiza en uno o dos minutos…'); esperar(json, 0);
      }).catch(function (e) {
        if (e.otra) { decir('Cambios sin publicar.'); return preguntar('Hay una versión más nueva en la web', ['Se publicó desde otro equipo mientras editabas. Si continúas, tu versión reemplaza esos cambios; la otra queda en Versiones.'], [['Publicar la mía', function () { publicar(true); }, 1], ['Cancelar', function () {}]]); }
        decir(e.message + ' Tus cambios siguen aquí.', true);
      }).finally(function () { ocupado = false; $('publicar').disabled = false; });
  }
  function esperar(json, i) { // avisa cuando la web pública ya muestra lo publicado
    if (i > 24 || publicado !== json) return;
    setTimeout(function () {
      fetch('../' + ARCH + '?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
        if (t.trim() === json.trim()) { if (!hay()) decir('Listo: los cambios ya están en la web.'); } else esperar(json, i + 1);
      }).catch(function () { esperar(json, i + 1); });
    }, 8000);
  }
  $('publicar').addEventListener('click', function () { publicar(false); });
  addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 's' && d) { e.preventDefault(); publicar(false); } });

  /* ---------- Versiones ---------- */
  $('historial').addEventListener('click', function () {
    if (!clave) return preguntar('Versiones anteriores', ['Entra con tu clave de GitHub para verlas.'], [['Entendido', function () {}, 1]]);
    decir('Buscando versiones…');
    gh('/commits?path=' + ARCH + '&per_page=20&sha=' + RAMA).then(function (l) {
      marca();
      var ul = el('ul', { cls: 'versiones' }, l.map(function (c, i) {
        return el('li', {}, [el('div', {}, [new Date(c.commit.committer.date).toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' }), el('small', { textContent: c.commit.message.split('\n')[0] })]), i ? el('button', { type: 'button', cls: 'b', textContent: 'Recuperar', onclick: function () {
          var b = this; b.disabled = true;
          traer(c.sha).then(function (x) { $('dlg').close(); antes(); d = x.d; editor(); marca(); decir('Versión recuperada. Revísala y publícala.'); }).catch(function (e) { b.disabled = false; decir(e.message, true); $('dlg').close(); });
        } }) : el('small', { textContent: 'Actual' })]);
      }));
      preguntar('Versiones anteriores', ['Al recuperar una, la revisas aquí antes de publicarla.', ul], [['Cerrar', function () {}]]);
    }).catch(function (e) { decir(e.message, true); });
  });

  var k0 = lee(sessionStorage, 'panel-clave') || lee(localStorage, 'panel-clave');
  if (k0) entrar(k0, !!lee(localStorage, 'panel-clave')).catch(function (e) { clave = ''; $('entrada').hidden = false; $('e-entrar').textContent = e.message; });
  else $('entrada').hidden = false;
})();
