/* ==========================================================
   DD Advisors · app.js
   Interactividad por página. Cada bloque se activa solo si
   encuentra su contenedor en el HTML.
   ========================================================== */
(function () {
  'use strict';
  var DD = window.DD;
  var C = DD.condiciones;

  /* ---------- Utilidades ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function icono(id) { return '<svg aria-hidden="true"><use href="#i-' + id + '"/></svg>'; }
  function lista(items, clase) {
    return '<ul class="' + clase + '">' + items.map(function (t) { return '<li>' + icono('check') + '<span>' + t + '</span></li>'; }).join('') + '</ul>';
  }
  function entero(v, min, max) {
    var n = parseInt(v, 10);
    return isNaN(n) ? min : Math.min(max, Math.max(min, n));
  }
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  var params = new URLSearchParams(location.search);
  var movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Pestañas accesibles: ←/→, Inicio/Fin, tabindex móvil y aria-controls.
     El contenedor usa role="tablist" y cada botón role="tab" + data-id. */
  function initTabs(tablist, alElegir) {
    var tabs = $$('[role="tab"]', tablist);
    function elegir(id, enfocar) {
      tabs.forEach(function (t) {
        var activo = t.getAttribute('data-id') === id;
        t.setAttribute('aria-selected', String(activo));
        t.tabIndex = activo ? 0 : -1;
        if (activo) {
          if (enfocar) t.focus();
          var panel = document.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.setAttribute('aria-labelledby', t.id);
        }
      });
      alElegir(id);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { elegir(t.getAttribute('data-id')); });
      t.addEventListener('keydown', function (e) {
        var destino = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (destino === undefined) return;
        e.preventDefault();
        elegir(tabs[(destino + tabs.length) % tabs.length].getAttribute('data-id'), true);
      });
    });
    return elegir;
  }

  /* Botones de contacto de un plan: principal (WhatsApp) + alternativa por correo */
  function urlsPlan(p) {
    return {
      wa: DD.contactoUrl({ plan: p.id, trabajadores: p.trabajadores, canal: 'whatsapp' }),
      mail: DD.contactoUrl({ plan: p.id, trabajadores: p.trabajadores, canal: 'email' })
    };
  }
  function accionesTarjeta(p) {
    var u = urlsPlan(p);
    return '<a class="btn plan-btn" href="' + u.wa + '">' + p.boton + '<span class="sr-only">: ' + p.nombre + '</span></a>' +
      '<a class="alt-cta" href="' + u.mail + '">Consultar por correo<span class="sr-only"> sobre ' + p.nombre + '</span></a>';
  }

  /* ---------- Cotización (lógica pura) ---------- */
  function cotizar(o) {
    var r = DD.rango(o.trabajadores);
    var p = DD.plan(r.plan);
    var docs = entero(o.docs, 0, 9999);
    var extras = r.id === '0' ? 0 : entero(o.adicionales, 0, C.maxAdicionales);
    var renta = DD.plan('renta-persona-f22');
    return {
      rango: r, plan: p, docs: docs, extras: extras,
      costoExtras: extras * C.trabajadorAdicional,
      mensual: p.precio + extras * C.trabajadorAdicional,
      excedeDocs: docs > C.documentosIncluidos,
      aConfirmar: docs > C.documentosIncluidos || r.id === '9-mas',
      renta: o.renta ? DD.conDescuento(renta.precio) : 0
    };
  }
  DD.cotizar = cotizar;

  /* ---------- DDJJ aplicables (lógica pura) ---------- */
  function resolverDdjj(r) {
    var dj = [];
    if (r.trabajadores) dj.push('1887');
    if (r.honorarios) dj.push('1879');
    if (r.tipo === 'empresa') {
      if (r.regimen === '14d8') dj.push('1947');
      else if (r.regimen === '14d3') dj.push('1948');
      else dj.push('1947', '1948');
    }
    if (r.arriendo) dj.push('1835');
    return { dj: dj, pack: r.tipo === 'empresa' ? 'pack-renta-pyme-ddjj' : 'renta-persona-f22' };
  }
  DD.resolverDdjj = resolverDdjj;

  /* ==========================================================
     INICIO · buscador rápido de plan
     ========================================================== */
  function initFinder(host) {
    host.innerHTML =
      '<div class="plan-finder-label" id="finder-label">¿Cuántas personas trabajan contigo?<small>Te mostramos el plan que corresponde</small></div>' +
      '<div class="finder-pills" role="group" aria-labelledby="finder-label">' +
      DD.trabajadores.map(function (t) { return '<button type="button" class="f-pill" data-id="' + t.id + '">' + t.corto + '</button>'; }).join('') +
      '</div><div class="finder-result" aria-live="polite"></div>';
    var salida = $('.finder-result', host);
    function mostrar(id) {
      var q = cotizar({ trabajadores: id, docs: 0, adicionales: 0 });
      $$('.f-pill', host).forEach(function (b) {
        var on = b.getAttribute('data-id') === id;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      salida.innerHTML = '<div><strong>' + q.plan.nombre + ' · ' + (q.aConfirmar ? 'desde ' : '') + DD.clp(q.plan.precio) + '/mes</strong><p>' +
        (q.aConfirmar ? 'Con 9 o más trabajadores ajustamos el valor en tu diagnóstico.' : q.plan.descripcion) + '</p></div>' +
        '<div class="btn-row"><a class="btn small" href="' + DD.contactoUrl({ plan: q.plan.id, trabajadores: id, canal: 'whatsapp' }) + '">Elegir este plan</a>' +
        '<a class="btn small line" href="planes.html?trabajadores=' + id + '">Calcular mi total</a></div>';
    }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('.f-pill');
      if (b) mostrar(b.getAttribute('data-id'));
    });
    mostrar('1-3');
  }

  /* ==========================================================
     LÍNEA DE TIEMPO · sobre-mi.html y renta.html
     ========================================================== */
  function initTimeline(host) {
    host.innerHTML =
      '<div class="tl-tabs" role="tablist" aria-label="Fechas clave">' +
      DD.calendario.map(function (h) {
        return '<button type="button" class="tl-tab" role="tab" id="tl-' + h.id + '" data-id="' + h.id + '" aria-controls="tl-panel"><strong>' + h.cuando + '</strong><span>' + h.que + '</span></button>';
      }).join('') +
      '</div><div class="tl-panel" id="tl-panel" role="tabpanel" tabindex="0"></div>';
    var panel = $('#tl-panel', host);
    var elegir = initTabs($('.tl-tabs', host), function (id) {
      var h = DD.calendario.filter(function (x) { return x.id === id; })[0];
      panel.innerHTML = '<h3>' + h.titulo + '</h3><p>' + h.resumen + '</p><div class="tl-cols">' +
        '<div class="tl-col"><h4>Lo que tú entregas</h4>' + lista(h.entregas, 'mini-list') + '</div>' +
        '<div class="tl-col recibe"><h4>Lo que recibes de DD Advisors</h4>' + lista(h.recibes, 'mini-list') + '</div></div>';
    });
    elegir(host.getAttribute('data-inicial') || DD.calendario[0].id);
  }

  /* ==========================================================
     SERVICIOS · filtros y tarjetas expandibles
     ========================================================== */
  function initServicios(host) {
    var cats = DD.categoriasServicio;
    function nombreCat(id) { return cats.filter(function (c) { return c.id === id; })[0].nombre; }
    function cuenta(id) { return DD.servicios.filter(function (s) { return id === 'todos' || s.categorias.indexOf(id) > -1; }).length; }

    host.innerHTML =
      '<div class="tabs" role="tablist" aria-label="Filtrar servicios por área">' +
      cats.map(function (c) {
        return '<button type="button" class="tab" role="tab" id="srv-tab-' + c.id + '" data-id="' + c.id + '" aria-controls="srv-panel">' + c.nombre + ' <small>' + cuenta(c.id) + '</small></button>';
      }).join('') + '</div>' +
      '<div class="srv-toolbar"><span id="srv-count" aria-live="polite"></span><button type="button" class="link-btn" id="srv-toggle">Desplegar todos</button></div>' +
      '<div class="srv-grid" id="srv-panel" role="tabpanel">' +
      DD.servicios.map(function (s) {
        return '<details class="srv" data-cats="' + s.categorias.join(' ') + '"><summary><span class="srv-cat">' + s.categorias.map(nombreCat).join(' · ') + '</span><h3>' + s.nombre + '</h3><p>' + s.descripcion + '</p></summary>' +
          '<div class="srv-body"><h4>Qué incluye</h4>' + lista(s.incluye, 'mini-list') +
          '<h4>Documentos que necesitamos</h4>' + lista(s.documentos, 'mini-list') +
          '<p class="srv-time"><strong>Plazo estimado:</strong> ' + s.plazo + '.</p>' +
          '<div class="btn-row"><a class="btn small" href="' + DD.contactoUrl({ plan: s.contacto, canal: 'whatsapp' }) + '">' + icono('whatsapp') + 'WhatsApp</a>' +
          '<a class="btn small line" href="' + DD.contactoUrl({ plan: s.contacto, canal: 'email' }) + '">' + icono('mail') + 'Por Correo</a></div></div></details>';
      }).join('') + '</div>';

    var tarjetas = $$('.srv', host);
    var boton = $('#srv-toggle', host);
    function visibles() { return tarjetas.filter(function (t) { return !t.hidden; }); }
    function sincronizar() {
      boton.textContent = visibles().every(function (t) { return t.open; }) ? 'Contraer todos' : 'Desplegar todos';
    }
    var elegir = initTabs($('.tabs', host), function (id) {
      tarjetas.forEach(function (t) { t.hidden = id !== 'todos' && t.getAttribute('data-cats').split(' ').indexOf(id) === -1; });
      $('#srv-count', host).textContent = plural(visibles().length, 'servicio', 'servicios');
      sincronizar();
    });
    boton.addEventListener('click', function () {
      var abrir = !visibles().every(function (t) { return t.open; });
      visibles().forEach(function (t) { t.open = abrir; });
      sincronizar();
    });
    tarjetas.forEach(function (t) { t.addEventListener('toggle', sincronizar); });

    var inicial = params.get('filtro');
    elegir(cats.some(function (c) { return c.id === inicial; }) ? inicial : 'todos');
  }

  /* ==========================================================
     PLANES · tarjetas, calculadora, comparador y ofertas
     ========================================================== */
  function initPlanes(host) {
    host.innerHTML = DD.planes.filter(function (p) { return p.tipo === 'mensual'; }).map(function (p) {
      return '<article class="plan-card" id="plan-' + p.id + '"><span class="plan-ribbon" hidden></span><span class="plan-tag">' + p.etiqueta + '</span><h3>' + p.nombre + '</h3>' +
        '<p class="plan-desc">' + p.descripcion + '</p><div class="plan-price"><div class="plan-amount">' + DD.clp(p.precio) + '</div><div class="plan-period">mensual</div></div>' +
        lista(p.incluye, 'plan-list') + accionesTarjeta(p) + '</article>';
    }).join('');
    destacarPlan(DD.planes.filter(function (p) { return p.masElegido; })[0].id, 'Más elegido');
  }
  function destacarPlan(id, cinta) {
    $$('.plans-grid .plan-card').forEach(function (card) {
      var on = card.id === 'plan-' + id;
      card.classList.toggle('featured', on);
      var r = $('.plan-ribbon', card);
      r.hidden = !on;
      r.textContent = on ? cinta : '';
    });
  }

  function initOfertas(host) {
    host.innerHTML = DD.planes.filter(function (p) { return p.tipo === 'entrada'; }).map(function (p) {
      var u = urlsPlan(p);
      return '<article class="hook-card"><div><div class="hook-top"><span class="hook-badge">' + p.etiqueta + '</span><div class="hook-price">' + DD.clp(p.precio) + '<small>pago único</small></div></div>' +
        '<h3>' + p.nombre + '</h3><p>' + p.descripcion + '</p></div><div class="hook-perk">' + p.beneficio + '</div>' +
        '<div class="btn-row"><a class="btn small" href="' + u.wa + '">' + p.boton + '</a><a class="btn small line" href="' + u.mail + '">Por Correo<span class="sr-only">: ' + p.nombre + '</span></a></div></article>';
    }).join('');
  }

  function initCalculadora(host) {
    var MAX_DOCS = 200;
    var f22 = DD.plan('renta-persona-f22');
    host.innerHTML =
      '<form class="calc-form" novalidate>' +
      '<fieldset><legend>¿Cuántos trabajadores tienes?</legend><div class="radio-pills">' +
      DD.trabajadores.map(function (t) { return '<label><input type="radio" name="calc-trab" value="' + t.id + '"><span>' + t.corto + '</span></label>'; }).join('') +
      '</div></fieldset>' +
      '<div class="calc-block"><div class="range-head"><label class="calc-label" for="calc-docs">Documentos al mes (compras y ventas)</label><output id="calc-docs-out" for="calc-docs"></output></div>' +
      '<input type="range" id="calc-docs" min="0" max="' + MAX_DOCS + '" step="5" value="40"><div class="range-scale" aria-hidden="true"><span>0</span><span>' + MAX_DOCS + ' o más</span></div></div>' +
      '<div class="calc-label">Opcionales</div>' +
      '<label class="toggle"><span><b>Trabajadores adicionales</b><small id="calc-extra-help"></small></span><input type="checkbox" role="switch" id="calc-extra" aria-describedby="calc-extra-help"></label>' +
      '<div class="stepper" id="calc-stepper" role="group" aria-label="Cantidad de trabajadores adicionales" hidden><button type="button" data-paso="-1" aria-label="Quitar un trabajador adicional">−</button><output id="calc-n" aria-live="polite"></output><button type="button" data-paso="1" aria-label="Sumar un trabajador adicional">+</button><span>sobre los que incluye tu plan</span></div>' +
      '<label class="toggle"><span><b>Renta F22 con 20% OFF</b><small>Pago único de ' + DD.clp(DD.conDescuento(f22.precio)) + ' en vez de ' + DD.clp(f22.precio) + ', con plan activo</small></span><input type="checkbox" role="switch" id="calc-renta"></label>' +
      '</form><aside class="quote" aria-label="Tu estimación"></aside>';

    var form = $('form', host), quote = $('.quote', host);
    var docs = $('#calc-docs', host), extra = $('#calc-extra', host), renta = $('#calc-renta', host), stepper = $('#calc-stepper', host);
    var n = 1;

    // Estructura fija del resumen: solo cambian los textos, para no perder el foco
    quote.innerHTML = '<p class="quote-label">Plan recomendado</p><h3 id="q-plan"></h3><div class="quote-total"><span id="q-total"></span><small> /mes</small></div>' +
      '<ul class="quote-lines" id="q-lines"></ul><ul class="quote-notes" id="q-notes"></ul><a class="btn" id="q-cta">Llevar resumen a contacto</a><p class="sr-only" id="q-live" aria-live="polite"></p>';

    function rangoActual() { return form.elements['calc-trab'].value; }
    function render(interaccion) {
      var id = rangoActual();
      var sinEquipo = id === '0';
      extra.disabled = sinEquipo;
      if (sinEquipo) extra.checked = false;
      stepper.hidden = !extra.checked;
      $('[data-paso="-1"]', stepper).disabled = n <= 1;
      $('[data-paso="1"]', stepper).disabled = n >= C.maxAdicionales;
      $('#calc-n', host).textContent = n;
      $('#calc-extra-help', host).textContent = sinEquipo ? 'No aplica si trabajas solo' : DD.clp(C.trabajadorAdicional) + ' al mes por cada uno';

      var q = cotizar({ trabajadores: id, docs: docs.value, adicionales: extra.checked ? n : 0, renta: renta.checked });
      var textoDocs = q.docs >= MAX_DOCS ? MAX_DOCS + ' o más' : String(q.docs);
      $('#calc-docs-out', host).textContent = textoDocs;
      docs.setAttribute('aria-valuetext', textoDocs + ' documentos');

      $('#q-plan', quote).textContent = q.plan.nombre;
      $('#q-total', quote).textContent = (q.aConfirmar ? 'Desde ' : '') + DD.clp(q.mensual);
      var filas = [['Plan ' + q.plan.nombre, DD.clp(q.plan.precio)]];
      if (q.extras) filas.push([plural(q.extras, 'trabajador adicional', 'trabajadores adicionales'), '+ ' + DD.clp(q.costoExtras)]);
      if (q.renta) filas.push(['Renta F22 (una vez, no se suma al mes)', DD.clp(q.renta)]);
      $('#q-lines', quote).innerHTML = filas.map(function (x) { return '<li><span>' + x[0] + '</span><b>' + x[1] + '</b></li>'; }).join('');

      var notas = [];
      if (q.excedeDocs) notas.push('Superas los ' + C.documentosIncluidos + ' documentos incluidos. El valor por el volumen extra se define en tu diagnóstico.');
      if (id === '4-8') notas.push('Incluye hasta ' + q.plan.liquidaciones + ' liquidaciones. Si son 7 u 8 personas, suma 1 o 2 trabajadores adicionales.');
      if (id === '9-mas') notas.push('Partimos de Gestión Total 360° (hasta ' + q.plan.liquidaciones + ' liquidaciones) más adicionales. Confirmamos el valor final contigo.');
      if (id === '1-3' && q.extras) notas.push('Con 4 o más trabajadores, compara también con Gestión Total 360°: suma contratos, licencias y finiquitos.');
      if (!q.excedeDocs) notas.push('Incluye hasta ' + C.documentosIncluidos + ' documentos tributarios al mes.');
      $('#q-notes', quote).innerHTML = notas.map(function (t) { return '<li>' + t + '</li>'; }).join('');

      $('#q-cta', quote).href = DD.contactoUrl({
        plan: q.plan.id, trabajadores: id, canal: 'whatsapp', docs: q.docs,
        adicionales: q.extras || '', renta: q.renta ? 1 : ''
      });
      if (interaccion) {
        destacarPlan(q.plan.id, 'Recomendado');
        $('#q-live', quote).textContent = q.plan.nombre + ', ' + (q.aConfirmar ? 'desde ' : '') + DD.clp(q.mensual) + ' al mes';
      }
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); });
    form.addEventListener('input', function (e) {
      if (e.target.name === 'calc-trab') {
        // 9 personas = 6 liquidaciones incluidas + 3 adicionales
        var grande = e.target.value === '9-mas';
        extra.checked = grande;
        n = grande ? 9 - DD.plan('gestion-total-360').liquidaciones : 1;
      }
      render(true);
    });
    stepper.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      n = entero(n + Number(b.getAttribute('data-paso')), 1, C.maxAdicionales);
      render(true);
    });

    var pedido = DD.rango(params.get('trabajadores'));
    var inicial = pedido ? pedido.id : '1-3';
    $('input[value="' + inicial + '"]', form).checked = true;
    if (inicial === '9-mas') { extra.checked = true; n = 3; }
    render(Boolean(pedido));
  }

  function initComparador(host) {
    var planes = DD.planes.filter(function (p) { return p.tipo === 'mensual'; });
    function celda(v) {
      if (v === true) return '<span class="yes">' + icono('check') + '<span class="sr-only">Incluido</span></span>';
      if (v === false) return '<span class="no"><span aria-hidden="true">—</span><span class="sr-only">No incluido</span></span>';
      return v;
    }
    function conSiglas(t) {
      return t.replace(/\{(\w+)\}/g, function (_, s) { return '<button type="button" class="tip" data-sigla="' + s + '">' + s + '</button>'; });
    }
    host.innerHTML =
      '<div class="cmp-head"><label class="toggle"><span>Ver solo diferencias</span><input type="checkbox" role="switch" id="cmp-dif"></label><span class="sr-only" id="cmp-live" aria-live="polite"></span></div>' +
      '<div class="cmp-wrap" tabindex="0" role="region" aria-label="Tabla comparativa de planes"><table class="cmp"><thead><tr><th scope="col">Qué incluye</th>' +
      planes.map(function (p) { return '<th scope="col">' + p.nombre + '<small>' + DD.clp(p.precio) + '/mes</small></th>'; }).join('') + '</tr></thead><tbody>' +
      DD.comparador.map(function (f) {
        var igual = f.valores.every(function (v) { return v === f.valores[0]; });
        return '<tr data-igual="' + igual + '"><th scope="row">' + conSiglas(f.fila) + '</th>' + f.valores.map(function (v) { return '<td>' + celda(v) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody><tfoot><tr><th scope="row"><span class="sr-only">Elegir plan</span></th>' +
      planes.map(function (p) { return '<td><a class="btn small line" href="' + urlsPlan(p).wa + '">Elegir<span class="sr-only"> ' + p.nombre + '</span></a></td>'; }).join('') + '</tr></tfoot></table></div>';

    $('#cmp-dif', host).addEventListener('change', function (e) {
      $$('tr[data-igual="true"]', host).forEach(function (tr) { tr.hidden = e.target.checked; });
      $('#cmp-live', host).textContent = e.target.checked ? 'Mostrando solo las filas con diferencias' : 'Mostrando todas las filas';
    });
    initTooltips(host);
  }

  /* Tooltip único y fijo: así no lo recorta el scroll horizontal de la tabla */
  function initTooltips(host) {
    var tip = document.createElement('div');
    tip.className = 'tooltip';
    tip.id = 'tooltip';
    tip.setAttribute('role', 'tooltip');
    tip.hidden = true;
    document.body.appendChild(tip);
    var dueno = null;
    function ocultar() {
      if (dueno) dueno.removeAttribute('aria-describedby');
      dueno = null;
      tip.hidden = true;
    }
    function mostrar(b) {
      if (dueno && dueno !== b) ocultar();
      dueno = b;
      tip.textContent = DD.siglas[b.getAttribute('data-sigla')];
      tip.hidden = false;
      b.setAttribute('aria-describedby', 'tooltip');
      ubicar();
    }
    function ubicar() {
      var r = dueno.getBoundingClientRect();
      var arriba = r.top - tip.offsetHeight - 10;
      tip.style.top = (arriba > 80 ? arriba : r.bottom + 10) + 'px';
      tip.style.left = Math.max(12, Math.min(r.left, window.innerWidth - tip.offsetWidth - 12)) + 'px';
    }
    $$('.tip', host).forEach(function (b) {
      b.addEventListener('mouseenter', function () { mostrar(b); });
      b.addEventListener('mouseleave', function () { if (document.activeElement !== b) ocultar(); });
      b.addEventListener('focus', function () { mostrar(b); });
      b.addEventListener('blur', ocultar);
      b.addEventListener('click', function () { mostrar(b); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') ocultar(); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.tip')) ocultar(); });
    // Al desplazarse sigue a su sigla (enfocar con Tab también provoca scroll)
    window.addEventListener('scroll', function () { if (dueno) ubicar(); }, { passive: true, capture: true });
  }

  /* ==========================================================
     RENTA · packs y asistente de DDJJ
     ========================================================== */
  function initPacksRenta(host) {
    host.innerHTML = DD.planes.filter(function (p) { return p.tipo === 'renta'; }).map(function (p) {
      return '<article class="renta-card' + (p.destacado ? ' highlight' : '') + '"><span class="renta-pill">' + p.etiqueta + '</span><h3>' + p.nombre + '</h3><p>' + p.descripcion + '</p>' +
        '<div class="renta-price"><strong>' + DD.clp(p.precio) + '</strong><span>' + p.detallePrecio + '</span></div>' + lista(p.incluye, 'renta-list') + accionesTarjeta(p) + '</article>';
    }).join('');
  }

  function initAsistente(host) {
    var r = {};
    var paso = 1;
    var titulos = ['Persona o empresa', 'Régimen', 'Trabajadores y pagos'];

    function opcion(valor, titulo, ayuda) {
      return '<button type="button" class="wiz-opt" data-valor="' + valor + '"><strong>' + titulo + '</strong><small>' + ayuda + '</small></button>';
    }
    function casilla(nombre, titulo, ayuda) {
      return '<label class="wiz-opt"><input type="checkbox" name="' + nombre + '"' + (r[nombre] ? ' checked' : '') + '><span><strong>' + titulo + '</strong><small>' + ayuda + '</small></span></label>';
    }
    function cabecera() {
      return '<ol class="wiz-steps" aria-label="Avance">' + titulos.map(function (t, i) {
        var k = i + 1;
        var omitido = k === 2 && r.tipo === 'persona';
        return '<li' + (k < paso ? ' class="done"' : '') + (k === paso ? ' aria-current="step"' : '') + '>' + k + '. ' + t + (omitido ? ' (no aplica)' : '') + '</li>';
      }).join('') + '</ol>';
    }
    var atras = '<button type="button" class="btn small line" data-accion="atras">Volver</button>';

    function resultado() {
      var res = resolverDdjj(r);
      var pack = DD.plan(res.pack);
      var url = function (canal) {
        return DD.contactoUrl({ plan: pack.id, trabajadores: r.tipo === 'persona' && !r.trabajadores ? '0' : '', canal: canal, dj: res.dj.join('-') });
      };
      var dudoso = r.tipo === 'empresa' && r.regimen === 'nose';
      var intro = !res.dj.length
        ? 'Con lo que indicas no aparece ninguna DDJJ de esta lista. Tu trámite principal es el Formulario 22 de abril.'
        : (dudoso ? 'Según tu régimen corresponde la 1947 o la 1948, no ambas. Lo revisamos en tu carpeta tributaria.' : 'Se presentan en marzo, antes del Formulario 22 de abril.');
      var textoPack = r.tipo === 'empresa'
        ? 'Incluye las DDJJ 1887, 1879 y 1947 / 1948, el F22 de la empresa y 1 F22 del socio. Con plan mensual activo queda en ' + DD.clp(DD.conDescuento(pack.precio)) + '.'
        : 'Incluye la revisión de la propuesta del SII y el envío de tu F22.' + (res.dj.length ? ' Las DDJJ se suman desde ' + DD.clp(DD.plan('ddjj-rectificatoria-f22').precio) + ' por declaración.' : '');
      var extra1835 = r.tipo === 'empresa' && r.arriendo ? '<p class="fine">La DJ 1835 no forma parte del listado base del pack. Te confirmamos su valor en el diagnóstico.</p>' : '';

      return '<h3 tabindex="-1">' + (res.dj.length ? (dudoso ? 'DDJJ que podrían aplicarte' : plural(res.dj.length, 'DDJJ que te aplica', 'DDJJ que te aplican')) : 'No necesitas DDJJ de esta lista') + '</h3><p class="wiz-help">' + intro + '</p>' +
        (res.dj.length ? '<ul class="dj-list">' + res.dj.map(function (c) {
          return '<li><span class="dj-code">' + c + '</span><div><strong>' + DD.ddjj[c].nombre + '</strong><p>' + DD.ddjj[c].detalle + '</p></div></li>';
        }).join('') + '</ul>' : '') +
        '<div class="wiz-pack"><h4>' + pack.nombre + ' · ' + DD.clp(pack.precio) + '</h4><p>' + textoPack + '</p>' +
        '<div class="btn-row"><a class="btn small" href="' + url('whatsapp') + '">' + icono('whatsapp') + pack.boton + '</a><a class="btn small ghost" href="' + url('email') + '">' + icono('mail') + 'Por Correo</a></div></div>' + extra1835 +
        '<p class="fine">Orientación referencial. Tu caso puede requerir otras DDJJ (por ejemplo, 1926, 1943 o 1946); lo confirmamos al revisar tu información en el SII.</p>' +
        '<div class="wiz-nav">' + atras + '<button type="button" class="btn small line" data-accion="reiniciar">Empezar de nuevo</button></div>';
    }

    function render(enfocar) {
      var cuerpo;
      if (paso === 1) {
        cuerpo = '<h3 tabindex="-1">¿Para quién es la declaración?</h3><p class="wiz-help">Elige una opción para continuar.</p><div class="wiz-opts">' +
          opcion('persona', 'Persona', 'Trabajador, independiente a honorarios o socio que declara su renta personal.') +
          opcion('empresa', 'Empresa', 'SpA, EIRL, Ltda. o empresario individual con inicio de actividades.') + '</div>';
      } else if (paso === 2) {
        cuerpo = '<h3 tabindex="-1">¿En qué régimen está la empresa?</h3><p class="wiz-help">Lo encuentras en sii.cl, en “Mi SII”, dentro de los datos de tu empresa.</p><div class="wiz-opts">' +
          opcion('14d3', '14 D3 · Pro Pyme General', 'La empresa paga su impuesto y los dueños tributan al retirar.') +
          opcion('14d8', '14 D8 · Pro Pyme Transparente', 'La empresa no paga Primera Categoría: tributan directamente los dueños.') +
          opcion('nose', 'No estoy seguro', 'Te mostramos ambas alternativas y lo confirmamos contigo.') + '</div><div class="wiz-nav">' + atras + '</div>';
      } else if (paso === 3) {
        var emp = r.tipo === 'empresa';
        cuerpo = '<h3 tabindex="-1">¿Tuviste trabajadores u honorarios durante el año?</h3><p class="wiz-help">Marca todo lo que corresponda. Si nada aplica, continúa sin marcar.</p><div class="wiz-opts">' +
          casilla('trabajadores', 'Trabajadores con contrato', emp ? 'Pagaste al menos una liquidación de sueldo.' : 'Contrataste personal para tu actividad.') +
          casilla('honorarios', 'Pagaste honorarios', 'Recibiste boletas de honorarios y retuviste el impuesto.') +
          casilla('arriendo', 'Arrendaste un inmueble', 'Pagaste arriendo de oficina, local o bodega para tu actividad.') +
          '</div><div class="wiz-nav">' + atras + '<button type="button" class="btn small" data-accion="ver">Ver mis DDJJ</button></div>';
      } else {
        cuerpo = resultado();
      }
      host.innerHTML = cabecera() + cuerpo;
      if (enfocar) $('h3', host).focus({ preventScroll: true });
      if (enfocar && host.getBoundingClientRect().top < 0) host.scrollIntoView({ behavior: movimientoReducido ? 'auto' : 'smooth' });
    }

    host.addEventListener('change', function (e) { if (e.target.type === 'checkbox') r[e.target.name] = e.target.checked; });
    host.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var v = b.getAttribute('data-valor'), a = b.getAttribute('data-accion');
      if (v && paso === 1) {
        if (r.tipo !== v) r = { tipo: v };
        paso = v === 'persona' ? 3 : 2;
      } else if (v) { r.regimen = v; paso = 3; }
      else if (a === 'ver') paso = 4;
      else if (a === 'reiniciar') { r = {}; paso = 1; }
      else if (a === 'atras') paso = paso === 3 && r.tipo === 'persona' ? 1 : paso - 1;
      render(true);
    });
    render(false);
  }

  /* ==========================================================
     PREGUNTAS · buscador en vivo y categorías
     ========================================================== */
  function normalizar(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  function initFaq(host) {
    var cat = 'todas';
    function nombreCat(id) { return DD.categoriasFaq.filter(function (c) { return c.id === id; })[0].nombre; }
    host.innerHTML =
      '<div class="search">' + icono('search') + '<label class="sr-only" for="faq-q">Buscar en las preguntas</label><input type="search" id="faq-q" placeholder="Busca por tema: F29, finiquito, descuento…" autocomplete="off"></div>' +
      '<div class="tabs" role="group" aria-label="Filtrar por categoría">' +
      DD.categoriasFaq.map(function (c) { return '<button type="button" class="chip-btn" data-id="' + c.id + '" aria-pressed="' + (c.id === cat) + '">' + c.nombre + '</button>'; }).join('') + '</div>' +
      '<p class="faq-count" aria-live="polite"></p><div class="faq">' +
      DD.faq.map(function (f) { return '<details data-cat="' + f.cat + '"><summary><span><span class="faq-cat">' + nombreCat(f.cat) + '</span>' + f.p + '</span></summary><p>' + f.r + '</p></details>'; }).join('') + '</div>' +
      '<div class="faq-empty" hidden><p>No encontramos esa pregunta. Escríbenos y te respondemos directamente.</p><div class="btn-row" style="justify-content:center"><a class="btn small" href="' + DD.contactoUrl({ plan: 'orientacion', canal: 'whatsapp' }) + '">Preguntar por WhatsApp</a><button type="button" class="btn small line" id="faq-reset">Ver todas las preguntas</button></div></div>';

    var q = $('#faq-q', host);
    var items = $$('details', host);
    var textos = DD.faq.map(function (f) { return normalizar(f.p + ' ' + f.r + ' ' + nombreCat(f.cat)); });

    function filtrar() {
      var palabras = normalizar(q.value).split(/\s+/).filter(Boolean);
      var visibles = items.filter(function (el, i) {
        var ok = (cat === 'todas' || el.getAttribute('data-cat') === cat) && palabras.every(function (p) { return textos[i].indexOf(p) > -1; });
        el.hidden = !ok;
        return ok;
      });
      // Con pocos resultados de búsqueda, se abren para leer la respuesta de inmediato
      items.forEach(function (el) { el.open = palabras.length > 0 && visibles.length <= 2 && !el.hidden; });
      $('.faq-count', host).textContent = plural(visibles.length, 'pregunta', 'preguntas');
      $('.faq-empty', host).hidden = visibles.length > 0;
      $$('.chip-btn', host).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-id') === cat)); });
    }
    q.addEventListener('input', filtrar);
    $$('.chip-btn', host).forEach(function (b) { b.addEventListener('click', function () { cat = b.getAttribute('data-id'); filtrar(); }); });
    $('#faq-reset', host).addEventListener('click', function () { q.value = ''; cat = 'todas'; filtrar(); q.focus(); });

    q.value = params.get('q') || '';
    filtrar();
  }

  /* ==========================================================
     CONTACTO · formulario dual
     ========================================================== */
  function initContacto(form) {
    form.noValidate = true; // validación propia; sin JS actúa la del navegador
    var el = form.elements;
    var canal = 'whatsapp';
    var enviando = false;
    var estado = $('#form-status'), boton = $('#btn-submit'), seleccion = $('#seleccion');
    var esLocal = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].indexOf(location.hostname) > -1;

    /* --- 1. Lectura de la URL --- */
    var planUrl = params.get('plan') || '';
    // "9+" llega como "9 " porque + significa espacio en una URL
    var trabUrl = (params.get('trabajadores') || '').replace(/^9[+ ]?$/, '9-mas');
    var servicioOk = Boolean(planUrl && DD.etiquetaServicio(planUrl));
    if (servicioOk) el.servicio.value = planUrl;
    if (DD.rango(trabUrl)) el.trabajadores.value = trabUrl;

    /* Detalle que viene de la calculadora o del asistente. Se recalcula con
       data.js a partir de números y códigos: nunca se copia texto de la URL. */
    function detalleDesdeUrl() {
      var partes = [];
      if (params.has('docs') && DD.rango(trabUrl) && DD.rango(trabUrl).plan === planUrl) {
        var q = cotizar({ trabajadores: trabUrl, docs: params.get('docs'), adicionales: params.get('adicionales'), renta: params.get('renta') === '1' });
        partes.push('Estimado mensual: ' + (q.aConfirmar ? 'desde ' : '') + DD.clp(q.mensual));
        partes.push('Documentos al mes: ' + (q.docs >= 200 ? '200 o más' : q.docs));
        if (q.extras) partes.push('Trabajadores adicionales: ' + q.extras);
        if (q.renta) partes.push('Renta F22 con 20% OFF: ' + DD.clp(q.renta) + ' (pago único)');
      }
      var dj = (params.get('dj') || '').split('-').filter(function (c, i, a) { return Object.prototype.hasOwnProperty.call(DD.ddjj, c) && a.indexOf(c) === i; });
      if (dj.length) partes.push('DDJJ a revisar: ' + dj.join(', '));
      return partes;
    }
    var detalle = detalleDesdeUrl();

    function mostrarSeleccion() {
      seleccion.hidden = !servicioOk;
      if (!servicioOk) return;
      seleccion.textContent = '';
      var s = document.createElement('strong');
      s.textContent = DD.etiquetaServicio(el.servicio.value);
      seleccion.appendChild(s);
      seleccion.appendChild(document.createTextNode(detalle.length ? detalle.join(' · ') : 'Ya dejamos tu selección lista. Puedes cambiarla más abajo.'));
    }

    /* --- 2. Mensaje y vista previa (el mismo texto que se envía) --- */
    function valor(n) { return el[n].value.trim(); }
    function mensaje(paraVista) {
      var l = ['Hola Diego, vengo desde la web de DD Advisors y quiero agendar mi diagnóstico sin costo.', '', 'Nombre: ' + (valor('nombre') || (paraVista ? '…' : ''))];
      if (valor('email')) l.push('Correo: ' + valor('email'));
      if (valor('empresa')) l.push('Empresa / Rubro: ' + valor('empresa'));
      l.push('Plan / Servicio: ' + DD.etiquetaServicio(el.servicio.value));
      var r = DD.rango(el.trabajadores.value);
      if (r) l.push('Dotación: ' + r.texto);
      detalle.forEach(function (d) { l.push(d); });
      if (valor('mensaje')) l.push('Consulta: ' + valor('mensaje'));
      return l.join('\n');
    }
    function asunto() { return 'Diagnóstico DD Advisors · ' + DD.etiquetaServicio(el.servicio.value); }
    function urlWhatsapp() { return 'https://wa.me/' + DD.contacto.whatsapp + '?text=' + encodeURIComponent(mensaje()); }
    function urlCorreo() { return 'mailto:' + DD.contacto.email + '?subject=' + encodeURIComponent(asunto()) + '&body=' + encodeURIComponent(mensaje().replace(/\n/g, '\r\n')); }
    function actualizar() {
      $('#preview-body').textContent = (canal === 'email' ? 'Asunto: ' + asunto() + '\n\n' : '') + mensaje(true);
      el.servicio_detalle.value = DD.etiquetaServicio(el.servicio.value);
      el.cotizacion.value = detalle.join(' | ');
    }

    /* --- 3. Canal --- */
    var elegirCanal = initTabs($('.channel-switch', form), function (id) {
      canal = id;
      var wa = id === 'whatsapp';
      el.canal_preferido.value = wa ? 'WhatsApp' : 'Correo electrónico';
      $$('.ch-btn', form).forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-id') === id); });
      boton.classList.toggle('mode-wa', wa);
      boton.classList.toggle('mode-email', !wa);
      $('use', boton).setAttribute('href', wa ? '#i-whatsapp' : '#i-mail');
      $('#submit-text').textContent = wa ? 'Enviar consulta por WhatsApp' : 'Enviar consulta por Correo';
      $('#email-req').textContent = wa ? '(opcional)' : '*';
      $('#email-req').className = wa ? 'optional' : '';
      el.email.required = !wa;
      $('#preview-title').textContent = wa ? 'Así se verá tu mensaje de WhatsApp' : 'Así llegará tu correo';
      $('.preview', form).classList.toggle('email', !wa);
      error(el.email, '');
      if (!enviando) ocultarEstado();
      actualizar();
    });

    /* --- 4. Validación inline --- */
    function error(campo, texto) {
      var p = document.getElementById(campo.id + '-error');
      p.textContent = texto;
      p.hidden = !texto;
      if (texto) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid');
      return !texto;
    }
    function validar(campo) {
      var v = campo.value.trim();
      if (campo === el.nombre) return error(campo, v.length < 2 ? 'Escribe tu nombre para saber cómo llamarte.' : '');
      if (!v) return error(campo, canal === 'email' ? 'Escribe tu correo para poder responderte.' : '');
      return error(campo, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Revisa el correo. Debe tener un formato como tu@correo.cl');
    }
    [el.nombre, el.email].forEach(function (c) {
      c.addEventListener('blur', function () { if (c.value.trim()) validar(c); });
      c.addEventListener('input', function () { if (c.getAttribute('aria-invalid')) validar(c); });
    });
    form.addEventListener('input', function (e) {
      // Si cambia el plan o la dotación, la cotización que venía en la URL deja de valer
      if ((e.target === el.servicio || e.target === el.trabajadores) && detalle.length) detalle = [];
      if (e.target === el.servicio || e.target === el.trabajadores) mostrarSeleccion();
      actualizar();
    });

    /* --- 5. Estado del envío --- */
    function ocultarEstado() { estado.className = 'form-status'; estado.textContent = ''; }
    function mostrarEstado(tipo, texto, enlace) {
      estado.className = 'form-status show ' + tipo;
      estado.textContent = texto;
      if (enlace) {
        var a = document.createElement('a');
        a.href = enlace.href;
        a.textContent = enlace.texto;
        if (enlace.href.indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener'; }
        estado.appendChild(document.createTextNode(' '));
        estado.appendChild(a);
      }
    }
    function ocupado(si) {
      enviando = si;
      if (si) boton.setAttribute('aria-disabled', 'true'); else boton.removeAttribute('aria-disabled');
    }

    /* --- 6. Envío a Netlify Forms. En local no hay servidor que lo reciba. --- */
    function registrar() {
      if (esLocal) return Promise.resolve('local');
      return fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      }).then(function (r) { return r.ok ? 'ok' : 'error'; }, function () { return 'error'; });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (enviando) return;
      var okNombre = validar(el.nombre), okEmail = validar(el.email);
      if (!okNombre || !okEmail) { ocultarEstado(); (okNombre ? el.email : el.nombre).focus(); return; }

      actualizar();
      ocupado(true);
      if (canal === 'whatsapp') {
        var url = urlWhatsapp();
        window.open(url, '_blank', 'noopener'); // debe ocurrir dentro del clic para que no se bloquee
        registrar().then(function (r) {
          ocupado(false);
          mostrarEstado(r === 'local' ? 'info' : 'ok',
            (r === 'local' ? 'Prueba local: no se guardó copia en Netlify. ' : '') + 'Abrimos WhatsApp con tu mensaje listo; solo falta que presiones enviar allí. ¿No se abrió?',
            { href: url, texto: 'Abrir WhatsApp' });
        });
      } else {
        var correo = urlCorreo(), destino = valor('email');
        mostrarEstado('info', 'Enviando tu consulta…');
        registrar().then(function (r) {
          ocupado(false);
          if (r === 'ok') mostrarEstado('ok', '¡Consulta enviada! Te responderemos pronto a ' + destino + '. Si prefieres, también puedes', { href: correo, texto: 'enviarla desde tu correo' });
          else if (r === 'local') mostrarEstado('info', 'Prueba local: el formulario se envía solo cuando el sitio está publicado en Netlify. Mientras tanto puedes', { href: correo, texto: 'abrir tu app de correo' });
          else mostrarEstado('error', 'No pudimos enviar tu consulta. Tus datos siguen aquí: intenta de nuevo o', { href: correo, texto: 'envíala desde tu correo' });
        });
      }
    });

    /* --- 7. El dock cambia el canal sin recargar ni perder lo escrito --- */
    $$('.mobile-dock a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        elegirCanal(a.getAttribute('data-canal'));
        form.scrollIntoView({ behavior: movimientoReducido ? 'auto' : 'smooth' });
        el.nombre.focus({ preventScroll: true });
      });
    });

    elegirCanal(params.get('canal') === 'email' ? 'email' : 'whatsapp');
    mostrarSeleccion();
    if (params.get('enviado') === '1') mostrarEstado('ok', '¡Consulta enviada! Te responderemos pronto.');
  }

  /* Botones "Copiar" */
  function initCopiar() {
    function copiar(texto) {
      function respaldo() {
        var t = document.createElement('textarea');
        t.value = texto;
        t.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(t);
        t.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        t.remove();
        return ok;
      }
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(texto).then(function () { return true; }, respaldo);
      }
      return Promise.resolve(respaldo());
    }
    $$('.copy-btn').forEach(function (b) {
      var original = b.textContent, reloj;
      b.addEventListener('click', function () {
        copiar(b.getAttribute('data-copiar')).then(function (ok) {
          b.focus();
          b.textContent = ok ? '¡Copiado!' : 'No se pudo';
          b.classList.toggle('ok', ok);
          $('#copy-live').textContent = ok ? b.getAttribute('data-copiar') + ' copiado' : 'No se pudo copiar';
          clearTimeout(reloj);
          reloj = setTimeout(function () { b.textContent = original; b.classList.remove('ok'); $('#copy-live').textContent = ''; }, 2000);
        });
      });
    });
  }

  /* ---------- Aparición al hacer scroll ---------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (x) { x.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -30px 0px' });
    els.forEach(function (x) { io.observe(x); });
  }

  /* ---------- Arranque ---------- */
  [
    ['#plan-finder', initFinder], ['#timeline', initTimeline], ['#servicios-app', initServicios],
    ['#plans-grid', initPlanes], ['#calculadora', initCalculadora], ['#comparador', initComparador],
    ['#ofertas', initOfertas], ['#renta-packs', initPacksRenta], ['#asistente', initAsistente],
    ['#faq-app', initFaq], ['#contact-form', initContacto]
  ].forEach(function (m) {
    var host = $(m[0]);
    if (host) m[1](host);
  });
  initCopiar();
  initReveal();

  // El contenido se genera después de cargar: se reubica el ancla de la URL (p. ej. planes.html#ofertas)
  if (location.hash) {
    var ancla = document.getElementById(location.hash.slice(1));
    if (ancla) ancla.scrollIntoView();
  }
})();
