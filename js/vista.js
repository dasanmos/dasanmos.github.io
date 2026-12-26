// Solo dentro de la vista previa del panel: recuerda el scroll y no sigue enlaces
(function () {
  addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    var h = a.getAttribute('href') || '', d = h.charAt(0) === '#' && document.getElementById(h.slice(1));
    if (d) d.scrollIntoView(); else parent.postMessage({ vista: 'ir', href: h }, '*');
  }, true);
  addEventListener('submit', function (e) { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  addEventListener('scroll', function () { parent.postMessage({ vista: 'scroll', y: scrollY }, '*'); }, { passive: true });
  addEventListener('message', function (e) { if (e.source === parent && e.data && typeof e.data.y === 'number') { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, e.data.y); } });
})();
