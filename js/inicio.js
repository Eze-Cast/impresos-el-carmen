/* Impresos el Carmen · interacciones de la página de inicio */
(() => {
  'use strict';
  const WHATSAPP = '524771074210';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wa = texto => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  const TIPOS = window.Caja3D ? window.Caja3D.TIPOS : {};
  const NOMBRES_COLOR = { '': 'Sin impresión (material natural)', '#a64f32': 'Óxido', '#b45c3e': 'Terracota', '#b9814f': 'Kraft', '#e9c784': 'Miel', '#4e573b': 'Olivo', '#302d25': 'Tinta', '#f5f1e8': 'Papel' };
  const ACABADOS = { barniz: 'Barniz acrílico', uv: 'UV', mate: 'Mate', registro: 'A registro' };

  $('#year').textContent = String(new Date().getFullYear());
  $$('[data-whatsapp]').forEach(a => { a.href = wa('Hola, quiero información sobre cajas de cartón personalizadas.'); });

  /* ---------- encabezado, progreso y menú ---------- */
  const header = $('.header'), barra = $('.progreso');
  const nav = $('.nav'), pill = $('.nav-pill'), navLinks = $$('.nav a');
  const secciones = navLinks.map(a => $(a.getAttribute('href')));
  let ultimoY = scrollY, activa = null;
  const marcarNav = id => {
    if (id === activa) return; activa = id;
    let sel = null;
    navLinks.forEach(a => { const on = a.getAttribute('href') === '#' + id; a.toggleAttribute('aria-current', on); if (on) { a.setAttribute('aria-current', 'location'); sel = a; } });
    if (sel) { nav.style.setProperty('--x', sel.offsetLeft + 'px'); nav.style.setProperty('--w', sel.offsetWidth + 'px'); nav.style.setProperty('--o', 1); }
    else nav.style.setProperty('--o', 0);
  };
  const alScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    header.classList.toggle('solid', y > 30);
    if (!document.body.classList.contains('menu-abierto')) header.classList.toggle('oculto', y > ultimoY && y > 500);
    ultimoY = y;
    let actual = null;
    secciones.forEach(s => { if (s && s.getBoundingClientRect().top < innerHeight * .4) actual = s.id; });
    if ($('#contacto').getBoundingClientRect().top < innerHeight * .4) actual = null;
    marcarNav(actual);
  };

  const menuBtn = $('.menu-btn'), menu = $('#menu-movil');
  const cerrarMenu = () => { menu.classList.remove('abierto'); menuBtn.setAttribute('aria-expanded', 'false'); $('.t', menuBtn).textContent = 'Menú'; document.body.classList.remove('menu-abierto'); };
  menuBtn.addEventListener('click', () => {
    const abrir = !menu.classList.contains('abierto');
    if (!abrir) return cerrarMenu();
    menu.classList.add('abierto'); menuBtn.setAttribute('aria-expanded', 'true'); $('.t', menuBtn).textContent = 'Cerrar';
    document.body.classList.add('menu-abierto'); header.classList.remove('oculto');
  });
  $$('a', menu).forEach(a => a.addEventListener('click', cerrarMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrarMenu(); menuBtn.focus(); } });
  matchMedia('(min-width:1081px)').addEventListener('change', cerrarMenu);

  /* ---------- aparición al hacer scroll ---------- */
  const io = new IntersectionObserver(entradas => entradas.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px' });
  $$('.rv, .t-suaje').forEach(el => io.observe(el));

  /* ---------- botones magnéticos y tarjetas con inclinación ---------- */
  const puntero = matchMedia('(hover:hover) and (pointer:fine)');
  $$('.magnet').forEach(b => {
    b.addEventListener('pointermove', e => { if (reducido.matches || !puntero.matches) return; const r = b.getBoundingClientRect(); b.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 10 + 'px'); b.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * 8 + 'px'); });
    b.addEventListener('pointerleave', () => { b.style.removeProperty('--mx'); b.style.removeProperty('--my'); });
  });
  $$('.tilt').forEach(t => {
    t.addEventListener('pointermove', e => { if (reducido.matches || !puntero.matches) return; const r = t.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; t.style.transform = `perspective(1200px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`; });
    t.addEventListener('pointerleave', () => { t.style.transform = ''; });
  });

  /* ---------- manifiesto: palabras que se encienden ---------- */
  const manifiesto = $('[data-palabras]');
  const claves = ['exacta', 'tu', 'marca.', 'producto'];
  manifiesto.innerHTML = manifiesto.textContent.trim().split(/\s+/).map(p => `<span class="w${claves.includes(p) ? ' clave' : ''}">${p}</span>`).join(' ');
  const palabras = $$('.w', manifiesto);
  const pintarPalabras = () => {
    const r = manifiesto.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
    const n = Math.round(p * palabras.length);
    palabras.forEach((w, i) => w.classList.toggle('on', i < n));
  };

  /* ---------- proceso horizontal ---------- */
  const proceso = $('.proceso'), track = $('.proceso-track'), etapas = $$('.etapa'), barraProc = $('.proceso-barra');
  const horizontal = matchMedia('(min-width:1001px)');
  const pintarProceso = () => {
    if (!horizontal.matches) { etapas.forEach(e => e.classList.remove('activa')); return; }
    const r = proceso.getBoundingClientRect();
    const recorrido = proceso.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / recorrido));
    const dist = track.scrollWidth - innerWidth;
    track.style.transform = `translate3d(${-p * dist}px,0,0)`;
    barraProc.style.setProperty('--p', p.toFixed(3));
    const idx = Math.min(etapas.length - 1, Math.floor(p * etapas.length * .999));
    etapas.forEach((e, i) => e.classList.toggle('activa', i === idx));
  };

  /* ---------- cinta: reacciona a la velocidad del scroll ---------- */
  const filas = $$('.cinta-fila');
  let skew = 0, yPrev = scrollY;
  const pintarCinta = () => {
    const v = scrollY - yPrev; yPrev = scrollY;
    skew += (Math.max(-12, Math.min(12, v * .35)) - skew) * .15;
    filas.forEach((f, i) => f.style.setProperty('--skew', (i ? -skew : skew).toFixed(2) + 'deg'));
  };

  let pendiente = false;
  const frame = () => { pendiente = false; alScroll(); pintarPalabras(); pintarProceso(); };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame, { passive: true });
  const bucleCinta = () => { if (!reducido.matches) pintarCinta(); requestAnimationFrame(bucleCinta); };
  requestAnimationFrame(bucleCinta);
  frame();
  document.fonts && document.fonts.ready.then(frame);

  if (!window.Caja3D) return;

  /* ---------- HERO: caja que cambia con la palabra ---------- */
  const heroSecuencia = [
    { tipo: 'zapato', palabra: 'zapato', color: '#a64f32', material: 'caple', acabado: 'barniz' },
    { tipo: 'sombrero', palabra: 'sombrero', color: '#4e573b', material: 'liner', acabado: 'mate' },
    { tipo: 'maletin', palabra: 'marca', color: '#302d25', material: 'caple', acabado: 'uv' },
    { tipo: 'pizza', palabra: 'pizza', color: '#b45c3e', material: 'sulfatado', acabado: 'mate' },
    { tipo: 'cinto', palabra: 'cinto', color: '#e9c784', material: 'caple', acabado: 'registro' },
    { tipo: 'sushi', palabra: 'sushi', color: '#4e573b', material: 'sulfatado', acabado: 'barniz' },
    { tipo: 'gorra', palabra: 'gorra', color: '#b9814f', material: 'liner', acabado: 'barniz' },
  ];
  const heroEl = $('#hero-caja');
  const hero = Caja3D.crear(heroEl, { ...heroSecuencia[0], marca: 'TU MARCA', interior: true, rx: -22, ry: -30, velocidad: .18, escala: 1.05 });
  const palabra = $('.rot-palabra'), ficha = $('.hero-ficha');
  let hi = 0, heroPausa = false;
  heroEl.addEventListener('pointerenter', () => { heroPausa = true; });
  heroEl.addEventListener('pointerleave', () => { heroPausa = false; });
  heroEl.addEventListener('focusin', () => { heroPausa = true; });
  heroEl.addEventListener('focusout', () => { heroPausa = false; });
  const pintarFicha = s => { $('.hf-tipo', ficha).textContent = TIPOS[s.tipo].nombre; $('.hf-spec', ficha).textContent = `${Caja3D.MATERIALES[s.material].nombre} · ${ACABADOS[s.acabado]}`; };
  pintarFicha(heroSecuencia[0]);
  let tick = 0;
  setInterval(() => {
    if (heroPausa || document.hidden || heroEl.getBoundingClientRect().bottom < 0) return;
    tick++;
    if (tick % 2 === 1) { hero.abrir(true); return; }
    hero.abrir(false);
    setTimeout(() => {
      hi = (hi + 1) % heroSecuencia.length; const s = heroSecuencia[hi];
      palabra.classList.add('sale'); ficha.classList.add('cambia');
      setTimeout(() => {
        palabra.textContent = s.palabra; palabra.classList.remove('sale'); palabra.classList.add('entra');
        void palabra.offsetWidth; palabra.classList.remove('entra');
        pintarFicha(s); ficha.classList.remove('cambia');
      }, 380);
      hero.set({ tipo: s.tipo, color: s.color, material: s.material, acabado: s.acabado, abierta: false });
    }, 1000);
  }, reducido.matches ? 6000 : 2600);

  /* ---------- CONFIGURADOR ---------- */
  const form = $('#config-form');
  const conf = Caja3D.crear($('#config-caja'), { tipo: 'zapato', marca: 'TU MARCA', color: '#a64f32', material: 'caple', acabado: 'barniz', interior: true, rx: -24, ry: -34, velocidad: .1, escala: innerWidth < 760 ? 1.35 : 1.1 });
  const marcaInput = $('#op-marca'), contador = $('.contador'), colorLibre = $('#op-color-libre');
  const leer = () => {
    const d = new FormData(form);
    let color = d.get('color');
    if (color === 'libre') color = colorLibre.value;
    return { tipo: d.get('tipo'), marca: (marcaInput.value.trim() || 'TU MARCA').toUpperCase(), color: color || null, material: d.get('material'), acabado: d.get('acabado'), interior: $('#op-interior').checked };
  };
  const actualizarFicha = o => {
    const t = TIPOS[o.tipo];
    const colorNombre = o.color === null ? NOMBRES_COLOR[''] : (NOMBRES_COLOR[o.color] || `color de marca ${o.color.toUpperCase()}`);
    const partes = [t.nombre, Caja3D.MATERIALES[o.material].nombre, colorNombre, ACABADOS[o.acabado], o.interior ? 'Impresa por fuera y por dentro' : 'Impresa solo por fuera'];
    $('#ficha-texto').textContent = partes.join(' · ');
    $('#badge-tipo').textContent = t.nombre;
    $('#badge-alimento').hidden = !t.alimento;
    const msg = `Hola, me interesa cotizar una caja personalizada:\n• Tipo: ${t.nombre}\n• Marca: ${o.marca}\n• Material: ${Caja3D.MATERIALES[o.material].nombre}\n• Color de impresión: ${colorNombre}\n• Acabado: ${ACABADOS[o.acabado]}\n• Impresión interior: ${o.interior ? 'Sí (doble empalme)' : 'No'}\n¿Me pueden ayudar con medidas y precio?`;
    $('#config-enviar').href = wa(msg);
  };
  const aplicar = () => { const o = leer(); conf.set(o); actualizarFicha(o); };
  form.addEventListener('change', aplicar);
  marcaInput.addEventListener('input', () => { contador.textContent = `${marcaInput.value.length}/16`; conf.set({ marca: (marcaInput.value.trim() || 'TU MARCA').toUpperCase() }); actualizarFicha(leer()); });
  colorLibre.addEventListener('input', () => { $('input[value=libre]', form).checked = true; aplicar(); });
  colorLibre.addEventListener('click', () => { $('input[value=libre]', form).checked = true; });
  actualizarFicha(leer());

  const herramientas = $('.config-herramientas');
  herramientas.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.accion;
    if (a === 'abrir') conf.abrir();
    else if (a === 'frente') conf.vista(-8, 0);
    else if (a === 'arriba') conf.vista(-62, -20);
    else if (a === 'giro') { conf.o.autoGiro = !conf.o.autoGiro; b.setAttribute('aria-pressed', String(conf.o.autoGiro)); }
  });
  $('#config-caja').addEventListener('caja3d:abierta', e => {
    const b = $('[data-accion=abrir]', herramientas); b.setAttribute('aria-pressed', String(e.detail)); $('span', b).textContent = e.detail ? 'Cerrar' : 'Abrir';
  });

  /* ---------- SERVICIOS: maletín doble empalme ---------- */
  const empalme = Caja3D.crear($('#caja-empalme'), { tipo: 'maletin', marca: 'TU MARCA', color: '#302d25', material: 'caple', acabado: 'uv', interior: true, abierta: false, rx: -26, ry: -28, velocidad: .14 });
  const btnEmpalme = $('[data-abrir=empalme]');
  btnEmpalme.addEventListener('click', () => empalme.abrir());
  $('#caja-empalme').addEventListener('caja3d:abierta', e => { btnEmpalme.firstChild.textContent = e.detail ? 'Cerrar la caja ' : 'Abrir la caja '; });
  new IntersectionObserver(([e], obs) => { if (e.isIntersecting) { setTimeout(() => empalme.abrir(true), 700); obs.disconnect(); } }, { threshold: .5 }).observe($('#caja-empalme'));

  /* ---------- MATERIALES: tarjetas que giran ---------- */
  $$('.mat').forEach(m => m.addEventListener('click', () => m.setAttribute('aria-pressed', String(m.getAttribute('aria-pressed') !== 'true'))));

  /* ---------- CAJAS: catálogo 3D, filtros y "personalizar" ---------- */
  const cards = $$('.caja-card[data-tipo]');
  const cajasCat = new Map();
  const crearCat = card => {
    if (cajasCat.has(card)) return;
    const d = card.dataset;
    const c = Caja3D.crear($('.cc-3d', card), { tipo: d.tipo, color: d.color, material: d.material, acabado: d.acabado, marca: 'TU MARCA', interior: true, interactiva: false, rx: -24, ry: -35 + Math.random() * 20, velocidad: .08, escala: 1.3 });
    cajasCat.set(card, c);
    card.addEventListener('pointerenter', () => c.abrir(true));
    card.addEventListener('pointerleave', () => c.abrir(false));
  };
  const ioCat = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { crearCat(e.target); ioCat.unobserve(e.target); } }), { rootMargin: '300px' });
  cards.forEach(c => ioCat.observe(c));

  $$('.filtro').forEach(f => f.addEventListener('click', () => {
    $$('.filtro').forEach(x => x.setAttribute('aria-pressed', String(x === f)));
    const cat = f.dataset.filtro;
    $$('.caja-card').forEach(card => {
      const mostrar = cat === 'todas' || card.dataset.cat === cat || (!card.dataset.cat && cat === 'todas');
      if (mostrar) { card.hidden = false; requestAnimationFrame(() => card.classList.remove('fuera')); }
      else { card.classList.add('fuera'); setTimeout(() => { if (card.classList.contains('fuera')) card.hidden = true; }, 420); }
    });
    if (cat !== 'todas') $('.caja-card.otra').hidden = false, $('.caja-card.otra').classList.remove('fuera');
  }));

  $$('[data-personalizar]').forEach(b => b.addEventListener('click', () => {
    const d = b.closest('.caja-card').dataset;
    const set = (name, val) => { const i = $(`input[name=${name}][value="${val}"]`, form); if (i) i.checked = true; };
    set('tipo', d.tipo); set('material', d.material); set('acabado', d.acabado);
    if ($(`input[name=color][value="${d.color}"]`, form)) set('color', d.color); else { colorLibre.value = d.color; set('color', 'libre'); }
    aplicar();
    $('#personaliza').scrollIntoView({ behavior: reducido.matches ? 'auto' : 'smooth' });
    setTimeout(() => $('#config-caja .c3').focus({ preventScroll: true }), 900);
  }));

  /* ---------- NOSOTROS: logo que sigue al cursor ---------- */
  const nosLogo = $('.nos-logo');
  nosLogo.addEventListener('pointermove', e => { if (reducido.matches) return; const r = nosLogo.getBoundingClientRect(); nosLogo.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 18 + 'deg'); nosLogo.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 18 + 'deg'); });
  nosLogo.addEventListener('pointerleave', () => { nosLogo.style.removeProperty('--rx'); nosLogo.style.removeProperty('--ry'); });

  /* ---------- CONTACTO: mensaje listo para WhatsApp ---------- */
  $('#contacto-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const lineas = ['Hola, quiero cotizar una caja personalizada.'];
    if (f.get('nombre').trim()) lineas.push(`• Nombre: ${f.get('nombre').trim()}`);
    if (f.get('producto')) lineas.push(`• Producto a empacar: ${f.get('producto')}`);
    lineas.push(`• Cantidad aproximada: ${f.get('cantidad') || 'Aún no lo sé'}`);
    if (f.get('mensaje').trim()) lineas.push(`• Idea: ${f.get('mensaje').trim()}`);
    window.open(wa(lineas.join('\n')), '_blank', 'noopener');
  });
})();
