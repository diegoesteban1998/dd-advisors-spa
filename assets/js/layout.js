/* ==========================================================
   DD Advisors · layout.js
   Header, menú móvil, dock inferior, footer e íconos comunes.
   Cada página solo declara <body data-page="…"> y los
   contenedores #site-header y #site-footer.
   ========================================================== */
(function () {
  'use strict';
  var DD = window.DD;
  var page = document.body.getAttribute('data-page');

  /* Enlaces antiguos de la versión de una sola página (/#planes, etc.) */
  if (page === 'inicio') {
    var antiguos = {
      '#quien-soy': 'sobre-mi.html', '#proceso': 'sobre-mi.html#proceso', '#servicios': 'servicios.html',
      '#planes': 'planes.html', '#renta': 'renta.html', '#preguntas': 'preguntas.html', '#contacto': 'contacto.html'
    };
    if (antiguos[location.hash]) { location.replace(antiguos[location.hash]); return; }
  }

  var paginas = [
    { id: 'inicio', href: 'index.html', texto: 'Inicio', soloMovil: true },
    { id: 'sobre-mi', href: 'sobre-mi.html', texto: 'Quién soy' },
    { id: 'servicios', href: 'servicios.html', texto: 'Servicios' },
    { id: 'planes', href: 'planes.html', texto: 'Planes' },
    { id: 'renta', href: 'renta.html', texto: 'Renta y DDJJ' },
    { id: 'preguntas', href: 'preguntas.html', texto: 'Preguntas' }
  ];

  function actual(id) { return id === page ? ' aria-current="page"' : ''; }
  function enlaces(lista) {
    return lista.map(function (p) { return '<a href="' + p.href + '"' + actual(p.id) + '>' + p.texto + '</a>'; }).join('');
  }
  var logo = '<a class="logo" href="index.html" aria-label="DD Advisors, ir al inicio"><span class="logo-mark" aria-hidden="true">DD</span>DD Advisors</a>';
  var trazo = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

  var sprite =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' +
    '<symbol id="i-check" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></symbol>' +
    '<symbol id="i-shield" viewBox="0 0 24 24"><g ' + trazo + '><path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></g></symbol>' +
    '<symbol id="i-whatsapp" viewBox="0 0 24 24"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.03c-.24.68-1.41 1.3-1.95 1.35-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.92-4.66-4.1-.13-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.27.25-.27.54-.34.72-.34h.52c.17 0 .39-.06.61.47.24.56.79 1.92.86 2.06.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.27.71 1.17 1.52 1.89 1.05.93 1.93 1.22 2.2 1.36.27.14.43.11.59-.07.16-.18.68-.79.86-1.07.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.07.11.07.66-.17 1.33z"/></symbol>' +
    '<symbol id="i-mail" viewBox="0 0 24 24"><g ' + trazo + '><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></g></symbol>' +
    '<symbol id="i-pin" viewBox="0 0 24 24"><g ' + trazo + '><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></g></symbol>' +
    '<symbol id="i-award" viewBox="0 0 24 24"><g ' + trazo + '><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></g></symbol>' +
    '<symbol id="i-search" viewBox="0 0 24 24"><g ' + trazo + '><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></g></symbol>' +
    '<symbol id="i-eye" viewBox="0 0 24 24"><g ' + trazo + '><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></g></symbol>' +
    '<symbol id="i-trend" viewBox="0 0 24 24"><g ' + trazo + '><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></g></symbol>' +
    '</svg>';

  var header =
    sprite +
    '<div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>' +
    '<div class="top-shell" id="top-shell"><header class="top"><nav aria-label="Principal">' + logo +
    '<button type="button" class="burger" id="open-drawer" aria-label="Abrir menú" aria-expanded="false" aria-controls="mobile-drawer">' +
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
    '<div class="menu">' + enlaces(paginas.filter(function (p) { return !p.soloMovil; })) +
    '<a class="btn-sm" href="contacto.html"' + actual('contacto') + '>Diagnóstico gratis</a></div>' +
    '</nav></header></div>' +
    '<div class="mobile-drawer" id="mobile-drawer" role="dialog" aria-modal="true" aria-label="Menú">' +
    '<div class="drawer-panel"><div class="drawer-head">' + logo +
    '<button type="button" class="drawer-close" id="close-drawer" aria-label="Cerrar menú">&times;</button></div>' +
    '<nav class="drawer-links" aria-label="Menú móvil">' + enlaces(paginas) + '</nav>' +
    '<a class="btn" style="width:100%" href="contacto.html"' + actual('contacto') + '>Agendar diagnóstico sin costo</a></div></div>';

  var urlWa = DD.contactoUrl({ canal: 'whatsapp' });
  var urlMail = DD.contactoUrl({ canal: 'email' });

  var footer =
    '<footer><div class="wrap foot">' + logo +
    '<nav aria-label="Pie de página">' + enlaces(paginas) + '<a href="contacto.html"' + actual('contacto') + '>Contacto</a></nav>' +
    '<span>© ' + DD.anios.actual + ' DD Advisors · Diego Durán Vargas · Santiago, Chile</span></div></footer>' +
    (page === 'contacto' ? '' : '<a class="wa-float" href="' + urlWa + '" aria-label="Escríbenos por WhatsApp"><svg aria-hidden="true"><use href="#i-whatsapp"/></svg></a>') +
    '<nav class="mobile-dock" id="mobile-dock" aria-label="Contacto rápido">' +
    '<a class="dock-btn wa" data-canal="whatsapp" href="' + urlWa + '"><svg aria-hidden="true"><use href="#i-whatsapp"/></svg>WhatsApp</a>' +
    '<a class="dock-btn mail" data-canal="email" href="' + urlMail + '"><svg aria-hidden="true"><use href="#i-mail"/></svg>Por Correo</a></nav>';

  var hostHeader = document.getElementById('site-header');
  var hostFooter = document.getElementById('site-footer');
  hostHeader.innerHTML = header;
  hostFooter.innerHTML = footer;

  /* ---------- Scroll: header compacto y barra de progreso ---------- */
  var topShell = document.getElementById('top-shell');
  var progress = document.getElementById('scroll-progress');
  function onScroll() {
    topShell.classList.toggle('scrolled', window.scrollY > 12);
    var alto = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = alto > 0 ? Math.min(100, Math.max(0, window.scrollY / alto * 100)) + '%' : '0';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menú móvil: foco atrapado, Escape y retorno del foco ---------- */
  var drawer = document.getElementById('mobile-drawer');
  var abrir = document.getElementById('open-drawer');
  var cerrar = document.getElementById('close-drawer');
  var fondo = [document.querySelector('main'), hostFooter, topShell];

  function setDrawer(open) {
    if (open === drawer.classList.contains('open')) return;
    drawer.classList.toggle('open', open);
    abrir.setAttribute('aria-expanded', String(open));
    fondo.forEach(function (el) { if (el) el.inert = open; });
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) cerrar.focus(); else abrir.focus();
  }
  abrir.addEventListener('click', function () { setDrawer(true); });
  cerrar.addEventListener('click', function () { setDrawer(false); });
  drawer.addEventListener('click', function (e) { if (e.target === drawer) setDrawer(false); });
  document.addEventListener('keydown', function (e) {
    if (!drawer.classList.contains('open')) return;
    if (e.key === 'Escape') { setDrawer(false); return; }
    if (e.key !== 'Tab') return;
    var f = drawer.querySelectorAll('a[href],button');
    var primero = f[0], ultimo = f[f.length - 1];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  });
  /* Si se pasa a escritorio con el menú abierto, o se vuelve con "Atrás", queda cerrado */
  window.matchMedia('(min-width:861px)').addEventListener('change', function (e) { if (e.matches) setDrawer(false); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) setDrawer(false); });
})();
