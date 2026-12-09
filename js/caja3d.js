/* Caja3D · renders 3D de cajas personalizables, hechos solo con CSS y JS.
   Ninguna imagen de clientes: todo se dibuja en el navegador. */
(() => {
  'use strict';

  const T = 2.5; // grosor del cartón (px)

  const MATERIALES = {
    caple:     { nombre: 'Caple',     ext: '#f4f1ea', int: '#c9c2b4', borde: '#e2dccf' },
    liner:     { nombre: 'Liner',     ext: '#b9814f', int: '#aa7647', borde: '#c79562' },
    sulfatado: { nombre: 'Sulfatado', ext: '#fbfaf6', int: '#f5f2ea', borde: '#efe9dc' },
  };

  const TIPOS = {
    zapato:   { nombre: 'Caja de zapato',          forma: 'cubo',     w: 250, h: 96,  d: 160, tapa: 'telescopica', th: 34 },
    sombrero: { nombre: 'Caja para sombrero',      forma: 'cilindro', r: 108, h: 116, tapa: 'telescopica', th: 34 },
    cinto:    { nombre: 'Caja para cinto',         forma: 'cubo',     w: 290, h: 46,  d: 96,  tapa: 'telescopica', th: 24 },
    cartera:  { nombre: 'Caja para cartera',       forma: 'cubo',     w: 230, h: 60,  d: 150, tapa: 'telescopica', th: 26 },
    gorra:    { nombre: 'Caja para gorras',        forma: 'cubo',     w: 185, h: 150, d: 185, tapa: 'bisagra', solapa: 24 },
    maletin:  { nombre: 'Estuche tipo maletín',    forma: 'cubo',     w: 250, h: 92,  d: 190, tapa: 'bisagra', solapa: 26, asa: true },
    pizza:    { nombre: 'Caja para pizza',         forma: 'cubo',     w: 250, h: 42,  d: 250, tapa: 'bisagra', solapa: 14, alimento: true },
    sushi:    { nombre: 'Caja para sushi',         forma: 'cubo',     w: 236, h: 54,  d: 150, tapa: 'telescopica', th: 30, ventana: true, alimento: true },
  };

  const DEF = { tipo: 'zapato', marca: 'TU MARCA', color: '#a64f32', material: 'caple', acabado: 'barniz', interior: true,
    abierta: false, interactiva: true, autoGiro: true, rx: -24, ry: -32, velocidad: .12, escala: 1 };

  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const instancias = new Set();

  /* ---------- utilidades de color ---------- */
  const hexRgb = h => { const m = /^#?([\da-f]{6})$/i.exec(h || ''); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const lum = h => { const c = hexRgb(h); if (!c) return 1; const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const mezclar = (a, b, t) => { const x = hexRgb(a), y = hexRgb(b); if (!x || !y) return a; return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const patron = color => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36"><g fill="none" stroke="${color}" stroke-width="1.3" stroke-linejoin="round" opacity=".62"><path d="M18 7l7.5 4.3v8.6L18 24.2l-7.5-4.3v-8.6z"/><path d="M10.5 11.3 18 15.6l7.5-4.3M18 15.6v8.6"/></g></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };

  /* ---------- construcción de planos ---------- */
  const div = cls => { const d = document.createElement('div'); d.className = cls; return d; };
  const plano = (padre, w, h, tf, cls, arte) => {
    const p = div('c3-p ' + cls);
    p.style.cssText = `width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;transform:${tf}`;
    if (arte) { p.dataset.arte = arte; p.dataset.w = w; p.dataset.h = h; }
    padre.append(p); return p;
  };

  function charola(g, w, h, d) {
    plano(g, w, h, `translateZ(${d / 2}px)`, 'ext o-f', 'base-frente');
    plano(g, w, h, `rotateY(180deg) translateZ(${d / 2}px)`, 'ext o-b');
    plano(g, d, h, `rotateY(90deg) translateZ(${w / 2}px)`, 'ext o-r');
    plano(g, d, h, `rotateY(-90deg) translateZ(${w / 2}px)`, 'ext o-l', 'base-lado');
    plano(g, w, d, `rotateX(-90deg) translateZ(${h / 2}px)`, 'ext o-u');
    // interior
    plano(g, w - 2 * T, h - T, `translate3d(0,${T / 2}px,${d / 2 - T}px) rotateY(180deg)`, 'int i-b');
    plano(g, w - 2 * T, h - T, `translate3d(0,${T / 2}px,${-d / 2 + T}px)`, 'int i-f');
    plano(g, d - 2 * T, h - T, `translate3d(${w / 2 - T}px,${T / 2}px,0) rotateY(-90deg)`, 'int i-r');
    plano(g, d - 2 * T, h - T, `translate3d(${-w / 2 + T}px,${T / 2}px,0) rotateY(90deg)`, 'int i-l');
    plano(g, w - 2 * T, d - 2 * T, `translateY(${h / 2 - T}px) rotateX(90deg)`, 'int i-u', 'fondo');
    // cantos superiores
    plano(g, w, T, `translate3d(0,${-h / 2}px,${d / 2 - T / 2}px) rotateX(90deg)`, 'borde');
    plano(g, w, T, `translate3d(0,${-h / 2}px,${-d / 2 + T / 2}px) rotateX(90deg)`, 'borde');
    plano(g, T, d, `translate3d(${w / 2 - T / 2}px,${-h / 2}px,0) rotateX(90deg)`, 'borde');
    plano(g, T, d, `translate3d(${-w / 2 + T / 2}px,${-h / 2}px,0) rotateX(90deg)`, 'borde');
  }

  function tapaTelescopica(t) {
    const g = div('c3-grupo c3-tapa tele');
    const W = t.w + 2 * T + 2, D = t.d + 2 * T + 2, H = t.th;
    g.style.setProperty('--y', `${-t.h / 2 + H / 2 - 2}px`);
    g.style.setProperty('--ox', `${Math.round(t.w * .5)}px`);
    g.style.setProperty('--oy', `${Math.round(t.h * .6 + 46)}px`);
    g.style.setProperty('--oz', `${Math.round(t.d * .3)}px`);
    plano(g, W, H, `translateZ(${D / 2}px)`, 'ext o-f', 'tapa-frente');
    plano(g, W, H, `rotateY(180deg) translateZ(${D / 2}px)`, 'ext o-b');
    plano(g, D, H, `rotateY(90deg) translateZ(${W / 2}px)`, 'ext o-r');
    plano(g, D, H, `rotateY(-90deg) translateZ(${W / 2}px)`, 'ext o-l');
    if (t.ventana) {
      const mc = plano(g, W, D, `rotateX(90deg) translateZ(${H / 2}px)`, 'ext o-t marco', 'tapa-ventana');
      mc.style.borderWidth = `${D * .3}px ${W * .2}px ${D * .2}px`;
      plano(g, W * .6, D * .5, `translateY(${-H / 2 + .5}px) rotateX(90deg)`, 'vidrio');
    } else {
      plano(g, W, D, `rotateX(90deg) translateZ(${H / 2}px)`, 'ext o-t', 'tapa');
      plano(g, W - 2 * T, D - 2 * T, `translateY(${-H / 2 + T}px) rotateX(-90deg)`, 'int i-u', 'int-tapa');
    }
    plano(g, W - 2 * T, H - T, `translate3d(0,${T / 2}px,${D / 2 - T}px) rotateY(180deg)`, 'int i-b');
    plano(g, W - 2 * T, H - T, `translate3d(0,${T / 2}px,${-D / 2 + T}px)`, 'int i-f');
    plano(g, D - 2 * T, H - T, `translate3d(${W / 2 - T}px,${T / 2}px,0) rotateY(-90deg)`, 'int i-r');
    plano(g, D - 2 * T, H - T, `translate3d(${-W / 2 + T}px,${T / 2}px,0) rotateY(90deg)`, 'int i-l');
    return g;
  }

  function tapaBisagra(t) {
    const g = div('c3-grupo c3-tapa bis');
    const W = t.w + 1, D = t.d + 1, s = t.solapa;
    g.style.transformOrigin = `0 ${-t.h / 2}px ${-t.d / 2}px`;
    plano(g, W, D, `translateY(${-t.h / 2 - .6}px) rotateX(90deg)`, 'ext o-t', 'tapa');
    plano(g, W - 2, D - 2, `translateY(${-t.h / 2 + .8}px) rotateX(-90deg)`, 'int i-u', 'int-tapa');
    plano(g, W, s, `translate3d(0,${-t.h / 2 + s / 2}px,${D / 2 + 1.2}px)`, 'ext o-f');
    plano(g, W, s, `translate3d(0,${-t.h / 2 + s / 2}px,${D / 2 - .4}px) rotateY(180deg)`, 'int i-b');
    if (t.asa) {
      const a = div('c3-grupo c3-asa');
      plano(a, 116, 54, `translate3d(0,${-t.h / 2 - 27}px,0)`, 'ext o-f asa', 'asa');
      plano(a, 116, 54, `translate3d(0,${-t.h / 2 - 27}px,-.6px) rotateY(180deg)`, 'ext o-b asa', 'asa');
      g.append(a);
    }
    return g;
  }

  function anillo(g, r, h, y, clsExt, clsInt, conInterior) {
    const N = 32, paso = 360 / N, sw = 2 * r * Math.tan(Math.PI / N) + .9;
    for (let i = 0; i < N; i++) {
      const a = i * paso;
      const luz = .03 + .26 * (1 - Math.cos((a + 40) * Math.PI / 180)) / 2;
      const p = plano(g, sw, h, `translateY(${y}px) rotateY(${a}deg) translateZ(${r}px)`, 'ext seg ' + clsExt);
      p.style.setProperty('--sh', `rgba(28,18,8,${luz.toFixed(3)})`);
      p.dataset.seg = i;
      if (conInterior) {
        const q = plano(g, sw, h - T, `translateY(${y + T / 2}px) rotateY(${a}deg) translateZ(${r - T}px) rotateY(180deg)`, 'int seg ' + clsInt);
        q.style.setProperty('--sh', `rgba(28,18,8,${(.3 - luz * .6).toFixed(3)})`);
      }
    }
    return sw;
  }

  function cilindro(g, t) {
    anillo(g, t.r, t.h, 0, 'banda', '', true);
    plano(g, 2 * t.r, 2 * t.r, `rotateX(-90deg) translateZ(${t.h / 2}px)`, 'ext o-u disco');
    plano(g, 2 * t.r - 2 * T, 2 * t.r - 2 * T, `translateY(${t.h / 2 - T}px) rotateX(90deg)`, 'int i-u disco', 'fondo');
    plano(g, 2 * t.r, 2 * t.r, `translateY(${-t.h / 2}px) rotateX(90deg)`, 'aro');
  }

  function tapaCilindro(t) {
    const g = div('c3-grupo c3-tapa tele');
    const R = t.r + T + 1.5, H = t.th;
    g.style.setProperty('--y', `${-t.h / 2 + H / 2 - 2}px`);
    g.style.setProperty('--ox', `${Math.round(t.r * .9)}px`);
    g.style.setProperty('--oy', `${Math.round(t.h * .55 + 40)}px`);
    g.style.setProperty('--oz', `${Math.round(t.r * .35)}px`);
    anillo(g, R, H, 0, '', '', true);
    plano(g, 2 * R, 2 * R, `rotateX(90deg) translateZ(${H / 2}px)`, 'ext o-t disco', 'tapa');
    plano(g, 2 * R - 2 * T, 2 * R - 2 * T, `translateY(${-H / 2 + T}px) rotateX(-90deg)`, 'int i-u disco', 'int-tapa');
    return g;
  }

  /* ---------- arte impreso (texto real de la página) ---------- */
  function arte(p, o) {
    const w = +p.dataset.w, h = +p.dataset.h, tipo = p.dataset.arte, m = o.marca || ' ';
    const largo = Math.max(m.length, 4);
    p.replaceChildren();
    const t = div('c3-arte');
    if (tipo === 'tapa' || tipo === 'tapa-ventana') {
      const fs = Math.min(h * .2, (w * .72) / largo, 40);
      const marca = div('c3-marca'); marca.textContent = m; marca.style.fontSize = fs + 'px';
      const lema = div('c3-lema'); lema.textContent = 'Hecho a tu medida'; lema.style.fontSize = Math.max(6, fs * .26) + 'px';
      if (tipo === 'tapa-ventana') t.classList.add('arriba');
      t.append(marca, lema);
    } else if (tipo === 'tapa-frente' || tipo === 'solapa') {
      const marca = div('c3-marca'); marca.textContent = m; marca.style.fontSize = Math.min(h * .48, (w * .5) / largo, 22) + 'px'; t.append(marca);
    } else if (tipo === 'base-frente') {
      if (o.__tipo.tapa === 'telescopica') { const l = div('c3-linea'); t.append(l); }
      else { const marca = div('c3-marca'); marca.textContent = m; marca.style.fontSize = Math.min(h * .34, (w * .62) / largo, 28) + 'px'; t.append(marca); }
    } else if (tipo === 'base-lado') {
      const marca = div('c3-marca mini'); marca.textContent = m; marca.style.fontSize = Math.min(h * .2, (w * .45) / largo, 13) + 'px'; t.append(marca);
    } else if (tipo === 'int-tapa') {
      const a = div('c3-msg'); const b = div('c3-msg-marca');
      a.textContent = 'Hecho a la medida para'; b.textContent = m;
      a.style.fontSize = Math.max(7, Math.min(w, h) * .07) + 'px'; b.style.fontSize = Math.min(h * .16, (w * .62) / largo, 30) + 'px';
      t.classList.add('interior'); t.append(a, b);
    } else if (tipo === 'asa') {
      t.classList.add('ranura');
    } else return;
    p.append(t);
  }

  function letrasCilindro(inst) {
    const banda = [...inst.mundo.querySelectorAll('.c3-base .banda')];
    banda.forEach(s => s.replaceChildren());
    const m = (inst.o.marca || '').slice(0, 16).split('');
    const N = banda.length; if (!N) return;
    m.forEach((ch, k) => {
      const i = ((Math.round(k - (m.length - 1) / 2)) % N + N) % N;
      const l = div('c3-letra'); l.textContent = ch; banda[i].append(l);
    });
  }

  /* ---------- instancia ---------- */
  class Caja {
    constructor(contenedor, opciones = {}) {
      this.o = { ...DEF, ...opciones };
      this.el = div('c3');
      this.mundo = div('c3-mundo');
      this.sombra = div('c3-sombra');
      this.el.append(this.sombra, this.mundo);
      contenedor.append(this.el);
      this.rx = this.o.rx; this.ry = this.o.ry; this.vx = 0; this.vy = 0;
      this.tx = 0; this.ty = 0; this.ttx = 0; this.tty = 0;
      this.visible = true; this.escala = 1;
      this.construir(); this.pintar(); this.abrir(this.o.abierta, true);
      if (this.o.interactiva) this.eventos(); else this.el.setAttribute('aria-hidden', 'true');
      this.ro = new ResizeObserver(() => this.medir()); this.ro.observe(this.el); this.medir();
      this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.el.classList.toggle('pausa', !e.isIntersecting); }, { rootMargin: '120px' });
      this.io.observe(this.el);
      instancias.add(this); arrancar();
    }
    medir() {
      const r = this.el.getBoundingClientRect();
      const t = this.o.__tipo; const ancho = t.forma === 'cilindro' ? t.r * 2.3 : Math.hypot(t.w, t.d) * 1.08;
      const base = Math.min(r.width / (ancho * 1.55), r.height / (ancho * 1.2));
      this.escala = Math.max(.25, base * this.o.escala);
      this.aplicar();
    }
    construir() {
      const t = TIPOS[this.o.tipo] || TIPOS.zapato; this.o.__tipo = t;
      this.mundo.replaceChildren();
      this.el.dataset.tipo = this.o.tipo;
      const base = div('c3-grupo c3-base'); this.mundo.append(base);
      if (t.forma === 'cilindro') { cilindro(base, t); this.mundo.append(tapaCilindro(t)); }
      else { charola(base, t.w, t.h, t.d); this.mundo.append(t.tapa === 'bisagra' ? tapaBisagra(t) : tapaTelescopica(t)); }
      const sw = t.forma === 'cilindro' ? t.r * 2.6 : t.w * 1.45, sd = t.forma === 'cilindro' ? t.r * 2.6 : t.d * 1.45;
      const s = plano(this.mundo, sw, sd, `translateY(${(t.h / 2) + 1}px) rotateX(90deg)`, 'c3-piso');
      s.style.backfaceVisibility = 'visible';
      if (this.o.interactiva) this.el.setAttribute('aria-label', `Vista 3D: ${t.nombre}. Arrastra o usa las flechas para girar; Enter para abrir o cerrar.`);
    }
    pintar() {
      const o = this.o, m = MATERIALES[o.material] || MATERIALES.caple;
      const ext = o.color || m.ext;
      const oscuro = lum(ext) < .3;
      const txt = oscuro ? mezclar(ext, '#f8ecd2', .9) : mezclar(ext, '#1e150c', .8);
      const intBase = o.interior ? (o.material === 'liner' ? mezclar(m.int, '#d7b98f', .35) : '#f6f3ec') : m.int;
      const s = this.el.style;
      s.setProperty('--c3-ext', ext); s.setProperty('--c3-txt', txt); s.setProperty('--c3-int', intBase);
      s.setProperty('--c3-borde', m.borde);
      s.setProperty('--c3-pat', o.interior ? patron(o.color && o.color !== m.ext ? o.color : '#a64f32') : 'none');
      s.setProperty('--c3-msg', o.interior ? (o.color && lum(o.color) < .5 ? o.color : '#302d25') : 'transparent');
      this.el.dataset.material = o.material; this.el.dataset.acabado = o.acabado;
      this.el.classList.toggle('con-interior', !!o.interior);
      this.mundo.querySelectorAll('[data-arte]').forEach(p => arte(p, o));
      if (o.__tipo.forma === 'cilindro') letrasCilindro(this);
    }
    set(cambios = {}) {
      const tipoAntes = this.o.tipo;
      Object.assign(this.o, cambios);
      if (cambios.tipo && cambios.tipo !== tipoAntes) {
        this.el.classList.add('cambiando');
        setTimeout(() => { this.construir(); this.pintar(); this.abrir(this.o.abierta, true); this.medir(); requestAnimationFrame(() => this.el.classList.remove('cambiando')); }, 220);
      } else this.pintar();
      if ('abierta' in cambios) this.abrir(cambios.abierta);
    }
    abrir(v = !this.o.abierta, inmediato = false) {
      this.o.abierta = !!v;
      if (inmediato) { this.el.classList.add('sin-trans'); requestAnimationFrame(() => requestAnimationFrame(() => this.el.classList.remove('sin-trans'))); }
      this.el.classList.toggle('abierta', this.o.abierta);
      this.el.dispatchEvent(new CustomEvent('caja3d:abierta', { bubbles: true, detail: this.o.abierta }));
    }
    vista(rx, ry) { this.rx = rx; this.ry = ry; this.vx = this.vy = 0; this.pausaHasta = performance.now() + 2200; }
    aplicar() {
      this.mundo.style.transform = `scale3d(${this.escala},${this.escala},${this.escala}) rotateX(${(this.rx + this.ty).toFixed(2)}deg) rotateY(${(this.ry + this.tx).toFixed(2)}deg)`;
    }
    paso(ahora) {
      if (!this.arrastrando) {
        this.ry += this.vy; this.rx += this.vx; this.vy *= .94; this.vx *= .9;
        if (this.o.autoGiro && !reducido.matches && Math.abs(this.vy) < .05 && !(this.pausaHasta > ahora)) this.ry += this.o.velocidad;
        this.rx += ((this.o.rx) - this.rx) * (Math.abs(this.vx) < .05 ? .02 : 0);
      }
      this.tx += (this.ttx - this.tx) * .08; this.ty += (this.tty - this.ty) * .08;
      this.aplicar();
    }
    eventos() {
      const el = this.el; el.tabIndex = 0; el.setAttribute('role', 'group');
      let x0 = 0, y0 = 0, lx = 0, ly = 0, movido = 0;
      el.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        this.arrastrando = true; movido = 0; x0 = lx = e.clientX; y0 = ly = e.clientY;
        el.setPointerCapture(e.pointerId); el.classList.add('arrastrando');
      });
      el.addEventListener('pointermove', e => {
        if (this.arrastrando) {
          const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
          movido += Math.abs(dx) + Math.abs(dy);
          this.ry += dx * .45; this.rx = Math.max(-70, Math.min(8, this.rx - dy * .3));
          this.vy = dx * .45; this.vx = -dy * .05;
        } else if (e.pointerType === 'mouse' && !reducido.matches) {
          const r = el.getBoundingClientRect();
          this.ttx = ((e.clientX - r.left) / r.width - .5) * 14; this.tty = -((e.clientY - r.top) / r.height - .5) * 8;
        }
      });
      const soltar = e => {
        if (!this.arrastrando) return;
        this.arrastrando = false; el.classList.remove('arrastrando');
        if (movido < 6 && e.type === 'pointerup') this.abrir();
        this.pausaHasta = performance.now() + 1600;
      };
      el.addEventListener('pointerup', soltar); el.addEventListener('pointercancel', soltar);
      el.addEventListener('pointerleave', () => { this.ttx = this.tty = 0; });
      el.addEventListener('keydown', e => {
        const k = e.key;
        if (k === 'ArrowLeft') this.ry -= 15; else if (k === 'ArrowRight') this.ry += 15;
        else if (k === 'ArrowUp') this.rx = Math.max(-70, this.rx - 10); else if (k === 'ArrowDown') this.rx = Math.min(8, this.rx + 10);
        else if (k === 'Enter' || k === ' ') this.abrir(); else return;
        e.preventDefault(); this.pausaHasta = performance.now() + 2500;
      });
    }
    destruir() { this.ro.disconnect(); this.io.disconnect(); instancias.delete(this); this.el.remove(); }
  }

  let corriendo = false;
  function arrancar() {
    if (corriendo) return; corriendo = true;
    const tick = ahora => { instancias.forEach(i => { if (i.visible && !document.hidden) i.paso(ahora); }); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  window.Caja3D = { crear: (c, o) => new Caja(c, o), TIPOS, MATERIALES, luminancia: lum };
})();
