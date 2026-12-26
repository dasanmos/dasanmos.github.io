(function () {
  'use strict';
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.anio').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  // Menú en celular
  var abrir = document.querySelector('.abrir'), nav = document.getElementById('menu');
  if (abrir && nav) {
    var poner = function (v) {
      nav.classList.toggle('ver', v);
      abrir.setAttribute('aria-expanded', v);
      abrir.textContent = v ? 'Cerrar' : 'Menú';
    };
    abrir.addEventListener('click', function () { poner(!nav.classList.contains('ver')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) poner(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('ver')) { poner(false); abrir.focus(); }
    });
  }

  // Teorema de Tales: un punto en la semicircunferencia siempre forma 90° con el diámetro
  document.querySelectorAll('[data-tales]').forEach(function (svg) {
    var C = 320, R = 270, t = 146;
    var q = function (s) { return svg.querySelector(s); };
    var punto = q('.punto'), tri = q('.tri'), marca = q('.marca90'), rot = q('.rot');
    var salida = document.getElementById(svg.getAttribute('data-tales'));
    function pintar() {
      var a = t * Math.PI / 180, x = C + R * Math.cos(a), y = C - R * Math.sin(a);
      tri.setAttribute('points', [C - R, C, x, y, C + R, C].join(' '));
      // escuadra: dos vectores unitarios desde M hacia A y B
      var u = [C - R - x, C - y], v = [C + R - x, C - y], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]);
      var k = Math.min(26, lu * .45, lv * .45);
      u = [u[0] / lu * k, u[1] / lu * k]; v = [v[0] / lv * k, v[1] / lv * k];
      marca.setAttribute('points', [x + u[0], y + u[1], x + u[0] + v[0], y + u[1] + v[1], x + v[0], y + v[1]].join(' '));
      punto.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      rot.setAttribute('x', C + (R + 42) * Math.cos(a)); rot.setAttribute('y', C - (R + 34) * Math.sin(a) + 8);
      var A = Math.round(t / 2), B = 90 - A;
      punto.setAttribute('aria-valuenow', Math.round(t));
      punto.setAttribute('aria-valuetext', 'Ángulos de ' + A + ', ' + B + ' y 90 grados');
      if (salida) salida.textContent = A + '° + ' + B + '° + 90° = 180°';
    }
    function ir(v) { t = Math.max(12, Math.min(168, v)); pintar(); }
    function mover(e) {
      var m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
      var a = Math.atan2(C - p.y, p.x - C) * 180 / Math.PI;
      if (a < -90) a = 180;
      ir(a);
    }
    var usado = false;
    punto.addEventListener('pointerdown', function (e) { usado = true; punto.setPointerCapture(e.pointerId); mover(e); });
    punto.addEventListener('pointermove', function (e) { if (punto.hasPointerCapture(e.pointerId)) mover(e); });
    punto.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: 4, ArrowUp: 4, ArrowRight: -4, ArrowDown: -4 }[e.key];
      if (d) { usado = true; e.preventDefault(); ir(t + d); }
    });
    pintar();
    // Un solo gesto al cargar para mostrar que el punto se mueve
    if (!quieto && svg.hasAttribute('data-saludo')) {
      var t0 = null, dur = 1500;
      requestAnimationFrame(function paso(ts) {
        if (usado) return;
        if (t0 === null) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1), s = 1 - Math.pow(1 - p, 3);
        ir(164 - 18 * s);
        if (p < 1) requestAnimationFrame(paso);
      });
    }
  });

  // Formulario: llega por correo con FormSubmit; WhatsApp queda como opción
  var form = document.getElementById('form');
  if (form) {
    var correo = 'dasanmos@gmail.com', wa = 'https://wa.me/david.mosqueram';
    var estado = document.getElementById('estado'), boton = form.querySelector('button');
    var decir = function (texto, enlace, href) {
      estado.textContent = texto;
      if (enlace) {
        var a = document.createElement('a');
        a.href = href; a.textContent = enlace; a.target = '_blank'; a.rel = 'noopener';
        estado.append(' ', a);
      }
    };
    var revisar = function (c) {
      var v = c.value.trim(), m = '';
      if (!v) m = { name: 'Escribe tu nombre.', email: 'Escribe tu correo para poder responderte.', message: 'Escribe tu mensaje.' }[c.name];
      else if (c.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) m = 'Revisa el correo: debe verse como nombre@dominio.com.';
      c.setAttribute('aria-invalid', !!m);
      document.getElementById(c.id + '-e').textContent = m;
      return !m;
    };
    var campos = ['f-nombre', 'f-correo', 'f-msg'].map(function (id) { return document.getElementById(id); });
    campos.forEach(function (c) { c.addEventListener('input', function () { if (c.getAttribute('aria-invalid') === 'true') revisar(c); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (document.getElementById('f-honey').value) return;
      var malos = campos.filter(function (c) { return !revisar(c); });
      if (malos.length) { malos[0].focus(); return; }
      var n = campos[0].value.trim(), m = campos[1].value.trim(), t = campos[2].value.trim();
      var enlace = wa + '?text=' + encodeURIComponent('Hola David, soy ' + n + '. ' + t + ' (Mi correo: ' + m + ')');
      boton.disabled = true; decir('Enviando…');
      fetch('https://formsubmit.co/ajax/' + correo, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: n, email: m, message: t, _subject: 'Mensaje nuevo desde tu sitio web', _template: 'table' })
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (String(d.success) !== 'true') throw new Error();
        form.reset(); decir('Mensaje enviado. Si es urgente, también puedes', 'mandarlo por WhatsApp', enlace);
      }).catch(function () {
        decir('El mensaje no salió. Tu texto sigue aquí: inténtalo de nuevo o', 'envíalo por WhatsApp', enlace);
      }).finally(function () { boton.disabled = false; });
    });
  }
})();
