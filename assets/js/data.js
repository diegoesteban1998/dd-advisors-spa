/* ==========================================================
   DD Advisors · data.js
   Fuente única de datos: contacto, precios, planes, servicios,
   DDJJ, calendario y preguntas frecuentes.
   Para cambiar un precio o un texto comercial, edita SOLO aquí.
   Las <option> de contacto.html usan los mismos id de `planes`
   y `serviciosGenerales`.
   ========================================================== */
(function () {
  'use strict';

  /* ---------- Contacto ---------- */
  var contacto = {
    sitio: 'https://ddadvisors-spa.netlify.app/',
    email: 'contactoddadvisors@gmail.com',
    whatsapp: '56944392738',
    whatsappVisible: '+56 9 4439 2738',
    cobertura: 'Santiago y atención remota a todo Chile'
  };

  /* ---------- Condiciones comerciales ---------- */
  var condiciones = {
    documentosIncluidos: 60,
    trabajadorAdicional: 12000,
    maxAdicionales: 20,
    descuentoRenta: 0.20,
    corteSueldos: 25,
    corteImpuestos: 5,
    abonoRescate: 25000
  };

  /* ---------- Años tributarios (AT) ----------
     El AT vigente cambia en abril, cuando se abre la declaración F22.
     Se ofrecen rectificatorias de los últimos 3 AT. Si prefieres
     fijarlos a mano, reemplaza AT_HASTA por un número. */
  var ANIOS_RECTIFICABLES = 3;
  var hoy = new Date();
  var AT_HASTA = hoy.getMonth() >= 3 ? hoy.getFullYear() : hoy.getFullYear() - 1;
  var AT_DESDE = AT_HASTA - ANIOS_RECTIFICABLES + 1;
  var anios = {
    actual: hoy.getFullYear(),
    atDesde: AT_DESDE,
    atHasta: AT_HASTA,
    atRango: 'AT ' + AT_DESDE + ' – ' + AT_HASTA
  };

  /* ---------- Utilidades compartidas ---------- */
  function clp(n) {
    return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function conDescuento(n) {
    return Math.round(n * (1 - condiciones.descuentoRenta));
  }
  /* Construye contacto.html?plan=…&trabajadores=…&canal=… (omite lo vacío) */
  function contactoUrl(params) {
    var q = new URLSearchParams();
    ['plan', 'trabajadores', 'canal', 'docs', 'adicionales', 'renta', 'dj'].forEach(function (k) {
      var v = params && params[k];
      if (v !== undefined && v !== null && v !== '') q.set(k, v);
    });
    var s = q.toString();
    return 'contacto.html' + (s ? '?' + s : '');
  }

  /* ---------- Rangos de trabajadores ---------- */
  var trabajadores = [
    { id: '0', corto: 'Solo yo (0)', texto: 'Solo yo (0 trabajadores)', plan: 'emprende-sin-multas' },
    { id: '1-3', corto: '1 a 3', texto: '1 a 3 trabajadores', plan: 'pyme-ordenada' },
    { id: '4-8', corto: '4 a 8', texto: '4 a 8 trabajadores', plan: 'gestion-total-360' },
    { id: '9-mas', corto: '9 o más', texto: '9 o más trabajadores', plan: 'gestion-total-360' }
  ];

  /* ---------- Planes, ofertas y packs ----------
     tipo: 'mensual' | 'entrada' | 'renta' */
  var planes = [
    {
      id: 'emprende-sin-multas', tipo: 'mensual', nombre: 'Emprende Sin Multas', precio: 45000,
      etiqueta: 'Independientes y Microempresas', trabajadores: '0', liquidaciones: 0,
      descripcion: 'Ideal para personas naturales o empresas sin trabajadores que buscan orden mensual ante el SII.',
      incluye: ['Cálculo y declaración mensual F29', 'Revisión y cuadratura del RCV', 'Carpeta Tributaria actualizada a solicitud', 'Soporte directo para dudas tributarias'],
      boton: 'Elegir este plan'
    },
    {
      id: 'pyme-ordenada', tipo: 'mensual', nombre: 'Pyme Ordenada', precio: 125000,
      etiqueta: 'Pequeñas Empresas con Equipo', trabajadores: '1-3', liquidaciones: 3, masElegido: true,
      descripcion: 'Solución integral para pymes de 1 a 3 trabajadores que quieren delegar contabilidad, impuestos y sueldos.',
      incluye: ['Contabilidad mensual completa y conciliada', 'Declaración de impuestos mensuales (F29)', 'Hasta 3 liquidaciones de sueldo', 'Carga y pago en Previred + Libro LRE', 'Reporte mensual de resultados y flujo'],
      boton: 'Elegir este plan'
    },
    {
      id: 'gestion-total-360', tipo: 'mensual', nombre: 'Gestión Total 360°', precio: 195000,
      etiqueta: 'Empresas en Expansión', trabajadores: '4-8', liquidaciones: 6,
      descripcion: 'Respaldo contable, financiero y laboral completo para empresas de 4 a 8 trabajadores.',
      incluye: ['Contabilidad mensual + Prebalance semestral', 'Declaración de impuestos mensuales (F29)', 'Hasta 6 liquidaciones + Previred + LRE', 'Contratos, anexos, licencias y finiquitos', 'Acompañamiento prioritario SII y DT'],
      boton: 'Elegir este plan'
    },
    {
      id: 'rescate-tributario-express', tipo: 'entrada', nombre: 'Rescate Tributario Express', precio: 55000,
      etiqueta: 'Oferta de entrada',
      descripcion: 'Diagnóstico completo en el SII + regularización o rectificatoria de hasta 2 Formularios 29 atrasados o con observaciones.',
      beneficio: 'Beneficio: si luego contratas un plan mensual, abonamos ' + clp(condiciones.abonoRescate) + ' a tu primera cuota.',
      boton: 'Solicitar rescate'
    },
    {
      id: 'pack-despegue-formal', tipo: 'entrada', nombre: 'Pack Despegue Formal', precio: 85000,
      etiqueta: 'Nuevos emprendedores',
      descripcion: 'Creación de empresa, inicio de actividades ante el SII, verificación de actividad y habilitación de facturación electrónica.',
      beneficio: 'Beneficio: incluye el 1er mes gratis del plan Emprende Sin Multas.',
      boton: 'Solicitar pack'
    },
    {
      id: 'renta-persona-f22', tipo: 'renta', nombre: 'Renta Persona / F22', precio: 35000,
      etiqueta: 'Personas Naturales', trabajadores: '0', detallePrecio: 'pago único',
      descripcion: 'Ideal para independientes, trabajadores con más de un empleador o socios que buscan optimizar su declaración.',
      incluye: ['Auditoría de propuesta SII y agentes retenedores', 'Optimización de rebajas legales (APV, dividendos, educación)', 'Cálculo de cotizaciones previsionales', 'Envío de F22 y seguimiento hasta el depósito'],
      boton: 'Solicitar mi Renta F22'
    },
    {
      id: 'pack-renta-pyme-ddjj', tipo: 'renta', nombre: 'Pack Renta Pyme + DDJJ', precio: 145000, destacado: true,
      etiqueta: 'Empresas Pro Pyme (14 D3 / D8)', detallePrecio: 'pago único · 20% OFF clientes plan mensual',
      descripcion: 'Cierre tributario anual completo para micro y pequeñas empresas que necesitan cumplir con marzo y abril sin errores.',
      incluye: ['Envío de DDJJ obligatorias (1887, 1879, 1947 / 1948)', 'Base Imponible y Capital Propio Tributario', 'Presentación de Formulario 22 empresa', 'Incluye 1 F22 personal del socio sin costo extra'],
      boton: 'Solicitar pack'
    },
    {
      id: 'ddjj-rectificatoria-f22', tipo: 'renta', nombre: 'DDJJ Sueltas o Rectificatoria F22', precio: 45000, desde: true,
      etiqueta: 'Correcciones y DDJJ', detallePrecio: 'desde · por declaración',
      descripcion: 'Si ya llevas tu contabilidad pero necesitas enviar DDJJ individuales o levantar una observación de años anteriores.',
      incluye: ['Envío individual de DJ 1887 o DJ 1879', 'Diagnóstico y solución de F22 Observado', 'Rectificatorias de años anteriores (' + anios.atRango + ')', 'Liberación de devoluciones retenidas'],
      boton: 'Consultar DDJJ / Rectificatoria'
    }
  ];

  /* Opciones del formulario que no son un plan con precio */
  var serviciosGenerales = [
    { id: 'contabilidad-impuestos', nombre: 'Contabilidad e impuestos' },
    { id: 'rrhh-previred-lre', nombre: 'Recursos Humanos, Previred y LRE' },
    { id: 'rectificatorias-sii', nombre: 'Rectificatorias / Regularización SII' },
    { id: 'orientacion', nombre: 'Otro / necesito orientación' }
  ];

  function plan(id) {
    return planes.filter(function (p) { return p.id === id; })[0] || null;
  }
  function rango(id) {
    return trabajadores.filter(function (t) { return t.id === id; })[0] || null;
  }
  /* Texto legible de un plan o servicio, p. ej. "Pyme Ordenada ($125.000/mes)" */
  function etiquetaServicio(id) {
    var p = plan(id);
    if (p) return p.nombre + ' (' + (p.desde ? 'desde ' : '') + clp(p.precio) + (p.tipo === 'mensual' ? '/mes' : '') + ')';
    var s = serviciosGenerales.filter(function (x) { return x.id === id; })[0];
    return s ? s.nombre : '';
  }

  /* ---------- Siglas (tooltips) ---------- */
  var siglas = {
    RCV: 'Registro de Compras y Ventas: el detalle de facturas y boletas que el SII usa para proponer tu F29.',
    F29: 'Formulario 29: declaración mensual de IVA, PPM y retenciones ante el SII.',
    LRE: 'Libro de Remuneraciones Electrónico: detalle mensual de sueldos que se carga en la Dirección del Trabajo.',
    Previred: 'Portal donde se declaran y pagan las cotizaciones de tus trabajadores (AFP, salud, cesantía y mutual).'
  };

  /* ---------- Comparador ----------
     valores: orden de los 3 planes mensuales. true = incluido, false = no incluido.
     En `fila`, {SIGLA} se convierte en tooltip. */
  var comparador = [
    { fila: 'Trabajadores', valores: ['0', '1 a 3', '4 a 8'] },
    { fila: 'Documentos tributarios al mes', valores: ['Hasta 60', 'Hasta 60', 'Hasta 60'] },
    { fila: 'Declaración mensual {F29}', valores: [true, true, true] },
    { fila: 'Revisión y cuadratura del {RCV}', valores: [true, true, true] },
    { fila: 'Contabilidad mensual completa', valores: [false, true, true] },
    { fila: 'Reporte mensual de resultados y flujo', valores: [false, true, true] },
    { fila: 'Prebalance semestral', valores: [false, false, true] },
    { fila: 'Liquidaciones de sueldo', valores: [false, 'Hasta 3', 'Hasta 6'] },
    { fila: 'Carga y pago en {Previred}', valores: [false, true, true] },
    { fila: 'Libro {LRE} en la Dirección del Trabajo', valores: [false, true, true] },
    { fila: 'Contratos, anexos, licencias y finiquitos', valores: [false, false, true] },
    { fila: 'Soporte', valores: ['Directo', 'Directo', 'Prioritario SII y DT'] },
    { fila: '20% OFF en Renta F22', valores: [true, true, true] }
  ];

  /* ---------- Calendario (línea de tiempo) ---------- */
  var calendario = [
    {
      id: 'dia-25', cuando: 'Día ' + condiciones.corteSueldos, que: 'Sueldos',
      titulo: 'Corte de novedades de remuneraciones',
      resumen: 'Hasta el día 25 recibimos los cambios del mes para que tu equipo cobre a tiempo.',
      entregas: ['Horas extras, bonos, comisiones y anticipos', 'Inasistencias, vacaciones y licencias médicas', 'Ingresos y salidas de trabajadores'],
      recibes: ['Liquidaciones de sueldo listas para firma', 'Planilla de Previred cargada', 'Libro de Remuneraciones Electrónico (LRE) informado en la DT']
    },
    {
      id: 'dia-5', cuando: 'Día ' + condiciones.corteImpuestos, que: 'Impuestos',
      titulo: 'Corte de documentos para el Formulario 29',
      resumen: 'Con los documentos del mes anterior en mano, calculamos y validamos contigo antes de declarar.',
      entregas: ['Facturas y boletas de compra y venta que falten en el RCV', 'Boletas de honorarios recibidas', 'Cartolas bancarias del mes'],
      recibes: ['Cálculo del F29 para tu validación previa', 'F29 declarado antes del vencimiento', 'Comprobante y resumen de lo que se pagó']
    },
    {
      id: 'marzo', cuando: 'Marzo', que: 'DDJJ',
      titulo: 'Declaraciones Juradas anuales',
      resumen: 'Informamos al SII sueldos, honorarios y retiros del año anterior. Son la base de la propuesta de renta de abril.',
      entregas: ['Detalle de sueldos y honorarios pagados en el año', 'Retiros o dividendos de los socios', 'Contratos de arriendo de oficinas o locales del negocio'],
      recibes: ['Cuadratura previa entre tus registros y el SII', 'DDJJ enviadas dentro de plazo', 'Certificados para socios, trabajadores y prestadores']
    },
    {
      id: 'abril', cuando: 'Abril', que: 'F22',
      titulo: 'Declaración Anual de Renta (Formulario 22)',
      resumen: 'Declaramos la renta de la empresa y de sus socios, cuadrada con las DDJJ de marzo.',
      entregas: ['Certificados de rentas, APV, dividendos hipotecarios e inversiones', 'Datos de la cuenta bancaria para la devolución', 'Tu visto bueno al borrador del F22'],
      recibes: ['Revisión de la propuesta del SII', 'F22 enviado, con su comprobante', 'Seguimiento hasta el depósito o cierre de la declaración']
    }
  ];

  /* ---------- Declaraciones Juradas ----------
     Obligados según las instrucciones de llenado publicadas por el SII
     (sii.cl › Declaraciones Juradas). Revisar cada temporada. */
  var ddjj = {
    '1887': { nombre: 'Sueldos', detalle: 'Informa las remuneraciones pagadas a trabajadores con contrato y sus retenciones.' },
    '1879': { nombre: 'Honorarios y retenciones', detalle: 'Informa los honorarios pagados y las retenciones que hiciste sobre ellos.' },
    '1947': { nombre: 'Pro Pyme Transparente (14 D8)', detalle: 'Informa la base imponible, los créditos y los PPM que corresponden a cada dueño. No se presenta si no hubo nada que asignar ni retiros.' },
    '1948': { nombre: 'Retiros y dividendos (14 D3)', detalle: 'Informa retiros, remesas o dividendos de los dueños. Una SpA o S.A. la presenta aunque no haya repartido; una EIRL o Ltda. sin retiros en el año ni excesos acumulados no está obligada.' },
    '1835': { nombre: 'Bienes raíces arrendados', detalle: 'La presenta quien arrienda un inmueble para su actividad, o el corredor que intervino en el contrato.' }
  };

  /* ---------- Servicios ---------- */
  var categoriasServicio = [
    { id: 'todos', nombre: 'Todos' },
    { id: 'contabilidad', nombre: 'Contabilidad' },
    { id: 'tributaria', nombre: 'Tributaria' },
    { id: 'rrhh', nombre: 'RR. HH.' },
    { id: 'formalizacion', nombre: 'Formalización' }
  ];

  /* `plazo` es una estimación referencial: confírmala antes de publicarla. */
  var servicios = [
    {
      nombre: 'Contabilidad mensual y Estados Financieros', categorias: ['contabilidad'], contacto: 'contabilidad-impuestos',
      descripcion: 'Libro Diario, Mayor, Balance de 8 columnas y Estado de Resultados claro.',
      incluye: ['Registro de compras, ventas y gastos', 'Conciliación con cartolas bancarias', 'Balance de 8 columnas y Estado de Resultados'],
      documentos: ['Cartolas bancarias del mes', 'Facturas, boletas y comprobantes de gastos', 'Balance o saldos iniciales, si vienes de otro contador'],
      plazo: 'Cierre mensual, después del corte del día 5'
    },
    {
      nombre: 'Impuestos mensuales (Formulario 29)', categorias: ['tributaria'], contacto: 'contabilidad-impuestos',
      descripcion: 'Cálculo exacto de impuestos mensuales, PPM, retenciones y cuadratura RCV.',
      incluye: ['Cuadratura del Registro de Compras y Ventas', 'Cálculo de IVA, PPM y retenciones', 'Validación contigo antes de declarar'],
      documentos: ['Acceso tributario al SII', 'Documentos que falten en el RCV', 'Boletas de honorarios recibidas'],
      plazo: 'Todos los meses, antes del vencimiento del F29'
    },
    {
      nombre: 'Operación Renta Anual (Formulario 22)', categorias: ['tributaria', 'contabilidad'], contacto: 'pack-renta-pyme-ddjj',
      descripcion: 'Declaraciones Juradas (DDJJ), Renta Líquida Imponible y Capital Propio.',
      incluye: ['DDJJ de marzo según tu régimen', 'Base imponible y Capital Propio Tributario', 'F22 de la empresa y seguimiento'],
      documentos: ['Balance y registros del año', 'Detalle de sueldos, honorarios y retiros', 'Certificados de inversiones y créditos'],
      plazo: 'DDJJ en marzo y F22 en abril'
    },
    {
      nombre: 'Rectificatorias y Regularización SII', categorias: ['tributaria'], contacto: 'rectificatorias-sii',
      descripcion: 'Solución de observaciones, declaraciones atrasadas y desbloqueo de facturación.',
      incluye: ['Diagnóstico de tu situación en el SII', 'Declaración o rectificación de F29 y F22', 'Respuesta a observaciones y requerimientos'],
      documentos: ['Acceso tributario al SII', 'Notificaciones u observaciones recibidas', 'Respaldos de los períodos afectados'],
      plazo: 'Alrededor de una semana para casos simples; depende de la respuesta del SII'
    },
    {
      nombre: 'Creación y formalización de empresas', categorias: ['formalizacion', 'tributaria'], contacto: 'pack-despegue-formal',
      descripcion: 'Constitución en Tu Empresa en un Día, inicio de actividades y facturación electrónica.',
      incluye: ['Constitución de la sociedad', 'Inicio de actividades y elección de régimen', 'Verificación de actividad y facturación electrónica'],
      documentos: ['Cédula de identidad y ClaveÚnica de los socios', 'Giro, capital y porcentaje de cada socio', 'Respaldo del domicilio comercial'],
      plazo: 'Desde unos pocos días hábiles; depende de la verificación del SII'
    },
    {
      nombre: 'Liquidaciones de sueldo y nómina mensual', categorias: ['rrhh'], contacto: 'rrhh-previred-lre',
      descripcion: 'Cálculo de haberes, descuentos legales, gratificaciones, bonos y horas extras.',
      incluye: ['Cálculo de haberes y descuentos legales', 'Gratificación, bonos y horas extras', 'Liquidaciones listas para firma'],
      documentos: ['Contratos y anexos vigentes', 'Novedades del mes: horas extras, bonos, ausencias', 'AFP y sistema de salud de cada trabajador'],
      plazo: 'Todos los meses, con novedades hasta el día 25'
    },
    {
      nombre: 'Previred y Libro de Remuneraciones (LRE)', categorias: ['rrhh'], contacto: 'rrhh-previred-lre',
      descripcion: 'Planillas previsionales (AFP, Salud, AFC, Mutual) y carga obligatoria en DT.',
      incluye: ['Planilla mensual de cotizaciones', 'Gestión del pago en Previred', 'Carga del LRE en la Dirección del Trabajo'],
      documentos: ['Liquidaciones del mes', 'Accesos a Previred y al portal de la DT', 'Mutual a la que está adherida la empresa'],
      plazo: 'Todos los meses, dentro de los plazos legales'
    },
    {
      nombre: 'Contratos de trabajo, anexos y pactos', categorias: ['rrhh', 'formalizacion'], contacto: 'rrhh-previred-lre',
      descripcion: 'Redacción a medida (plazo fijo, indefinido, obra o teletrabajo) y actualizaciones.',
      incluye: ['Redacción según tipo de contrato', 'Anexos por cambios de sueldo, jornada o cargo', 'Pactos de horas extras y teletrabajo'],
      documentos: ['Datos personales y previsionales del trabajador', 'Cargo, sueldo, jornada y lugar de trabajo', 'Fecha de ingreso'],
      plazo: '1 a 3 días hábiles desde que recibimos los datos'
    },
    {
      nombre: 'Licencias médicas, vacaciones y permisos', categorias: ['rrhh'], contacto: 'rrhh-previred-lre',
      descripcion: 'Tramitación en Fonasa/Isapre (Medipass/Imed) y control de feriado legal.',
      incluye: ['Tramitación de licencias electrónicas', 'Control de saldos de vacaciones', 'Comprobantes de feriado y permisos'],
      documentos: ['Aviso de la licencia apenas la recibas', 'Fechas de vacaciones o permisos', 'Últimas liquidaciones del trabajador'],
      plazo: 'Licencias: apenas nos avisas, para cumplir el plazo legal del empleador'
    },
    {
      nombre: 'Término de relación laboral y finiquitos', categorias: ['rrhh'], contacto: 'rrhh-previred-lre',
      descripcion: 'Cartas de aviso con causal legal, cálculo de indemnizaciones y respaldo ante DT.',
      incluye: ['Revisión de la causal de término', 'Carta de aviso', 'Cálculo de finiquito e indemnizaciones'],
      documentos: ['Contrato y anexos', 'Últimas tres liquidaciones y saldo de vacaciones', 'Fecha y motivo del término'],
      plazo: '1 a 3 días hábiles. Idealmente consúltanos antes de comunicar el despido'
    },
    {
      nombre: 'Cumplimiento laboral y fiscalizaciones DT', categorias: ['rrhh'], contacto: 'rrhh-previred-lre',
      descripcion: 'Certificados F30 / F30-1 para contratistas y atención de requerimientos.',
      incluye: ['Solicitud de certificados F30 y F30-1', 'Revisión de la documentación laboral', 'Respuesta a requerimientos de la DT'],
      documentos: ['Contratos, liquidaciones y cotizaciones', 'Notificación de la DT, si existe', 'Nómina de trabajadores por obra o faena'],
      plazo: 'Según el plazo que fije la DT o tu mandante'
    }
  ];

  /* ---------- Preguntas frecuentes ---------- */
  var categoriasFaq = [
    { id: 'todas', nombre: 'Todas' },
    { id: 'planes', nombre: 'Planes y Pagos' },
    { id: 'sii', nombre: 'SII y Traspaso' },
    { id: 'renta', nombre: 'Renta' },
    { id: 'rrhh', nombre: 'RR. HH.' }
  ];

  var faq = [
    { cat: 'planes', p: '¿La primera reunión de diagnóstico tiene algún costo?', r: 'No. La primera reunión de diagnóstico es gratuita y sin compromiso. Revisamos el estado actual de tu empresa o actividad independiente y te recomendamos el plan exacto que necesitas.' },
    { cat: 'planes', p: '¿Cómo funcionan los planes mensuales y los pagos?', r: 'Todos nuestros planes tienen tarifas mensuales fijas y transparentes sin amarres ocultos. Puedes escalar de plan en cualquier momento a medida que crece tu equipo o tu facturación.' },
    { cat: 'planes', p: '¿Cuántos documentos incluye cada plan?', r: 'Cada plan mensual incluye hasta ' + condiciones.documentosIncluidos + ' documentos tributarios al mes, entre compras y ventas. Si manejas más, lo vemos en el diagnóstico y te damos un valor cerrado antes de partir.' },
    { cat: 'planes', p: '¿Cuánto cuesta sumar un trabajador adicional?', r: 'Cada trabajador adicional a los que incluye tu plan cuesta ' + clp(condiciones.trabajadorAdicional) + ' al mes. Puedes calcular tu total en la página de Planes.' },
    { cat: 'planes', p: '¿Qué beneficios tienen las ofertas de entrada?', r: 'Si contratas el Rescate Tributario Express y luego un plan mensual, abonamos ' + clp(condiciones.abonoRescate) + ' a tu primera cuota. El Pack Despegue Formal incluye el primer mes gratis del plan Emprende Sin Multas.' },
    { cat: 'sii', p: '¿Cómo funciona el traspaso si ya tengo otro contador?', r: 'Nos encargamos de toda la transición sin interrumpir tu operación: solicitamos los antecedentes contables, verificamos tu carpeta tributaria y dejamos tus registros cuadrados en menos de una semana.' },
    { cat: 'sii', p: 'Mi contabilidad está atrasada o tengo observaciones en el SII, ¿pueden ayudarme?', r: 'Sí. Mediante nuestro servicio de rectificatorias o el pack Rescate Tributario Express regularizamos Formularios 29 pendientes, levantamos observaciones y dejamos tu empresa al día.' },
    { cat: 'sii', p: '¿Hasta cuándo puedo enviar mis documentos para el F29?', r: 'La fecha de corte es el día ' + condiciones.corteImpuestos + ' de cada mes. Así alcanzamos a calcular, validar contigo y declarar antes del vencimiento.' },
    { cat: 'sii', p: 'Todavía no tengo empresa, ¿me ayudan a crearla?', r: 'Sí. El Pack Despegue Formal cubre la creación de la empresa, el inicio de actividades ante el SII, la verificación de actividad y la habilitación de la facturación electrónica.' },
    { cat: 'renta', p: '¿Cuándo se presentan las Declaraciones Juradas y la Renta?', r: 'Las Declaraciones Juradas (DDJJ) se presentan principalmente en marzo y el Formulario 22 en abril. Conviene reunir los antecedentes desde enero para cuadrar todo antes de declarar.' },
    { cat: 'renta', p: '¿Tengo descuento en la Renta si contrato un plan mensual?', r: 'Sí. Con un plan mensual activo tienes 20% OFF: la Renta Persona F22 queda en ' + clp(conDescuento(plan('renta-persona-f22').precio)) + ' y el Pack Renta Pyme + DDJJ en ' + clp(conDescuento(plan('pack-renta-pyme-ddjj').precio)) + '.' },
    { cat: 'renta', p: '¿Cómo sé qué Declaraciones Juradas debe presentar mi empresa?', r: 'Depende de tu régimen (14 D3 o 14 D8) y de si pagaste sueldos, honorarios o arriendos. El asistente de la página Renta y DDJJ te orienta en tres pasos, y lo confirmamos contigo en el diagnóstico.' },
    { cat: 'renta', p: '¿Pueden corregir una declaración de renta de años anteriores?', r: 'Sí. Hacemos rectificatorias de F22 de años anteriores (' + anios.atRango + ') y resolvemos declaraciones observadas o devoluciones retenidas.' },
    { cat: 'rrhh', p: '¿Hasta qué día puedo informar las novedades de sueldos?', r: 'Hasta el día ' + condiciones.corteSueldos + ' de cada mes: horas extras, bonos, ausencias, licencias, ingresos y salidas. Con eso preparamos liquidaciones, Previred y LRE a tiempo.' },
    { cat: 'rrhh', p: '¿Qué es el Libro de Remuneraciones Electrónico (LRE)?', r: 'Es el registro mensual con el detalle de los sueldos que se carga en el portal de la Dirección del Trabajo. Está incluido en los planes Pyme Ordenada y Gestión Total 360°.' },
    { cat: 'rrhh', p: '¿Los planes incluyen contratos y finiquitos?', r: 'El plan Gestión Total 360° incluye contratos, anexos, licencias y finiquitos. Si tienes otro plan, escríbenos y te cotizamos el trámite que necesites.' }
  ];

  window.DD = {
    contacto: contacto, condiciones: condiciones, anios: anios, trabajadores: trabajadores,
    planes: planes, serviciosGenerales: serviciosGenerales, siglas: siglas, comparador: comparador,
    calendario: calendario, ddjj: ddjj, categoriasServicio: categoriasServicio, servicios: servicios,
    categoriasFaq: categoriasFaq, faq: faq,
    clp: clp, conDescuento: conDescuento, contactoUrl: contactoUrl,
    plan: plan, rango: rango, etiquetaServicio: etiquetaServicio
  };
})();
