// Se carga antes de pintar para que el modo oscuro no parpadee
(function () {
  var t = null;
  try { t = localStorage.getItem('tema'); } catch (e) {}
  document.documentElement.dataset.tema = t === 'oscuro' ? 'oscuro' : 'claro';
})();
