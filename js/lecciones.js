(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var num = function (n) { return String(n).replace('.', ',').replace('-', '−'); };

  // Reto: una pregunta a la vez y puntaje al final
  var caja0 = document.querySelector('.reto');
  if (caja0) {
    var ps = [].slice.call(caja0.children), n0 = 0, bien = 0, sigue = $('reto-sigue'), avance = $('reto-avance');
    var ver = function () {
      ps.forEach(function (p, i) { p.hidden = i !== n0; });
      avance.textContent = 'Pregunta ' + (n0 + 1) + ' de ' + ps.length + '.';
      sigue.hidden = true;
    };
    var reiniciar = function () {
      n0 = 0; bien = 0;
      ps.forEach(function (p) { p.querySelector('.porque').hidden = true; p.querySelectorAll('button').forEach(function (b) { b.disabled = false; b.className = ''; }); });
      ver();
    };
    ps.forEach(function (p) {
      var bs = [].slice.call(p.querySelectorAll('button'));
      bs.forEach(function (b, i) {
        b.addEventListener('click', function () {
          var ok = +p.dataset.ok;
          bs.forEach(function (x) { x.disabled = true; });
          bs[ok].className = 'bien';
          if (i === ok) bien++; else b.className = 'mal';
          var pq = p.querySelector('.porque');
          pq.hidden = false;
          avance.textContent = i === ok ? 'Correcto.' : 'No es esa. La respuesta es ' + bs[ok].textContent + '.';
          sigue.textContent = n0 < ps.length - 1 ? 'Siguiente pregunta' : 'Ver mi resultado';
          sigue.hidden = false; sigue.focus({ preventScroll: true });
        });
      });
    });
    sigue.addEventListener('click', function () {
      if (n0 >= ps.length) return reiniciar();
      n0++;
      if (n0 < ps.length) return ver();
      ps.forEach(function (p) { p.hidden = true; });
      avance.textContent = 'Acertaste ' + bien + ' de ' + ps.length + '. ' + (bien === ps.length ? 'Todas bien.' : 'Las clases de arriba explican cada una.');
      sigue.textContent = 'Intentar de nuevo';
    });
    caja0.classList.add('uno'); ver();
  }

  if (!$('m')) return;

  // Recta y = mx + b
  var m = $('m'), b = $('b');
  function recta() {
    var M = +m.value, B = +b.value, X = function (x) { return 200 + x * 32; }, Y = function (y) { return 160 - y * 25; };
    $('m-v').textContent = num(M); $('b-v').textContent = num(B);
    var l = $('linea');
    l.setAttribute('x1', X(-7)); l.setAttribute('y1', Y(-7 * M + B)); l.setAttribute('x2', X(7)); l.setAttribute('y2', Y(7 * M + B));
    $('corte').setAttribute('cx', X(0)); $('corte').setAttribute('cy', Y(B));
    $('escalon').setAttribute('points', [X(0), Y(B), X(1), Y(B), X(1), Y(B + M)].join(' '));
    var ec = 'y = ' + (M === 0 ? '' : (M === 1 ? '' : M === -1 ? '−' : num(M)) + 'x') + (B === 0 ? (M === 0 ? '0' : '') : (M === 0 ? num(B) : (B > 0 ? ' + ' : ' − ') + num(Math.abs(B))));
    $('recta-d').textContent = ec + '. Si x avanza 1, y ' + (M === 0 ? 'no cambia.' : (M > 0 ? 'sube ' : 'baja ') + num(Math.abs(M)) + '.');
  }
  m.addEventListener('input', recta); b.addEventListener('input', recta); recta();

  // Interés simple y compuesto sobre $1.000.000
  var tasa = $('tasa'), anos = $('anos'), P = 1e6;
  var pesos = function (n) { return '$' + Math.round(n).toLocaleString('es-CO'); };
  function interes() {
    var r = +tasa.value / 100, n = +anos.value, comp = P * Math.pow(1 + r, n), simp = P * (1 + r * n);
    $('tasa-v').textContent = tasa.value + ' % anual'; $('anos-v').textContent = n + (n === 1 ? ' año' : ' años');
    var a = 'M 0 300', s = 'M 0 300', i, y;
    var alto = function (v) { return 300 - (v / comp) * 280; };
    a = 'M 0 300 L 0 ' + alto(P); s = '';
    for (i = 0; i <= 60; i++) {
      var k = n * i / 60, x = 400 * i / 60;
      a += ' L ' + x + ' ' + alto(P * Math.pow(1 + r, k));
      s += (i ? ' L ' : 'M ') + x + ' ' + alto(P * (1 + r * k));
    }
    $('area').setAttribute('d', a + ' L 400 300 Z'); $('simple').setAttribute('d', s);
    $('interes-d').textContent = '$1.000.000 se vuelve ' + pesos(comp) + '. Sin reinvertir los intereses sería ' + pesos(simp) + '.';
  }
  tasa.addEventListener('input', interes); anos.addEventListener('input', interes); interes();

  // Binario
  var bits = [0, 1, 0, 0, 0, 1, 0, 0], caja = $('bits');
  bits.forEach(function (_, i) {
    var v = 128 >> i, bt = document.createElement('button');
    bt.type = 'button';
    bt.addEventListener('click', function () { bits[i] ^= 1; binario(); });
    bt.setAttribute('aria-label', 'Bit que vale ' + v);
    bt.innerHTML = '<span></span><small>' + v + '</small>';
    caja.appendChild(bt);
  });
  function binario() {
    var n = 0, partes = [];
    bits.forEach(function (x, i) {
      var v = 128 >> i, bt = caja.children[i];
      bt.setAttribute('aria-pressed', !!x); bt.firstChild.textContent = x;
      if (x) { n += v; partes.push(v); }
    });
    var letra = n > 32 && n < 127 ? ' En el código ASCII es «' + String.fromCharCode(n) + '».' : '';
    $('bits-d').textContent = (partes.length > 1 ? partes.join(' + ') + ' = ' : '') + n + '.' + letra;
  }
  binario();
})();
