// Movimiento ligado al scroll. Sin él (o con movimiento reducido) el sitio se lee igual, en flujo normal.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin);
const q = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  document.documentElement.classList.add('mov');
  const fino = matchMedia('(pointer: fine)').matches;
  const lenis = new Lenis({ anchors: true, lerp: .11 });
  lenis.on('scroll', ScrollTrigger.update);
  const tic = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(tic); gsap.ticker.lagSmoothing(0);
  const limpiar: (() => void)[] = [];

  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (hero) {
    gsap.from('.hero-txt > *, .carta', { y: 48, opacity: 0, duration: 1.3, stagger: .1, delay: .5, ease: 'expo.out', clearProps: 'all' });
    gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .6 }, defaults: { ease: 'none' } })
      .to('[data-bebida]', { yPercent: 16, scale: 1.1 }, 0).to('.hero-txt', { y: -90, opacity: .2 }, 0);
    if (fino) {
      const vx = q('.obj').map((o) => gsap.quickTo(o, 'x', { duration: 1.4, ease: 'power3' })), ex = gsap.quickTo('.lienzo', 'x', { duration: 1.8, ease: 'power3' });
      const mover = (e: PointerEvent) => { const x = e.clientX / innerWidth - .5; vx.forEach((f) => f(x * 44)); ex(x * -30); };
      hero.addEventListener('pointermove', mover); limpiar.push(() => hero.removeEventListener('pointermove', mover));
    }
  }

  // Un grano de café se abre y deja ver cada etapa
  const cam = document.querySelector<HTMLElement>('[data-camino]');
  if (cam) {
    const capas = q('[data-capa]', cam), giro = .42, cos = Math.cos(giro), sen = Math.sin(giro);
    // Dos mitades separadas por una ranura en S; con ranura 0 el grano queda entero
    const grano = (cx: number, cy: number, r: number, ranura: number) => {
      const rx = r * .7, n = 28, pt = (x: number, y: number) => `${(cx + x * cos - y * sen).toFixed(1)} ${(cy + x * sen + y * cos).toFixed(1)}`;
      const borde = (l: number) => Array.from({ length: n + 1 }, (_, k) => { const a = Math.PI * k / n; return pt(l * rx * Math.pow(Math.sin(a), .92), -r * Math.cos(a)); });
      const medio = (l: number) => Array.from({ length: n + 1 }, (_, k) => { const v = 1 - 2 * k / n; return pt(rx * .2 * Math.sin(v * Math.PI) + l * rx * ranura * (1 - .55 * v * v), v * r); });
      return `path("${[-1, 1].map((l) => 'M' + [...borde(l), ...medio(l)].join('L') + 'Z').join('')}")`;
    };
    const est = capas.map(() => ({ p: 0 })), pre = { v: 0 };
    const pinta = (i: number) => {
      const w = cam.clientWidth, h = cam.clientHeight, p = est[i].p, max = Math.hypot(w, h) / 2 / .66, r0 = i ? 0 : Math.min(h * .29, w * .48);
      const r = p > 0 ? r0 + (max - r0) * p : r0 * pre.v;
      capas[i].style.clipPath = p >= 1 ? 'none' : r < 1 ? 'ellipse(0% 0% at 50% 50%)' : grano(w / 2, h * (i ? .5 : .66 - .16 * Math.min(1, p * 2)), r, .075 * Math.max(0, 1 - p * 1.7));
    };
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: cam, start: 'top top', end: () => '+=' + innerHeight * 4.2, pin: true, scrub: .5, onRefresh: () => capas.forEach((_, i) => pinta(i)) } });
    gsap.to(pre, { v: 1, ease: 'none', onUpdate: () => pinta(0), scrollTrigger: { trigger: cam, start: 'top 80%', end: 'top top', scrub: true } });
    capas.forEach((c, i) => {
      const t = i * 1.3;
      tl.to(est[i], { p: 1, duration: 1, onUpdate: () => pinta(i) }, t)
        .fromTo(c.querySelector('img'), { scale: 1.35 }, { scale: 1, duration: 1.3 }, t)
        .fromTo(c.querySelectorAll('h3, p'), { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .1, ease: 'power3.out' }, t + .6);
    });
    tl.to('.camino-b', { autoAlpha: 1, duration: .3 }).to({}, { duration: .4 });
    limpiar.push(() => capas.forEach((c) => { c.style.clipPath = ''; }));
  }

  // Cada vaso se llena al llegar
  q('[data-panel]').forEach((p, i, todos) => {
    const v = p.querySelector('.panel-vaso')!;
    gsap.from(q<SVGElement>('.c3, .c2, .c1', v).reverse(), { y: 230, stagger: .22, duration: .8, ease: 'power2.out', scrollTrigger: { trigger: p, start: 'top 75%', end: 'top top', scrub: .8 } });
    gsap.from(v, { rotate: i % 2 ? 16 : -16, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top top', scrub: .8 } });
    gsap.from(q('.panel-txt > *', p), { y: 90, opacity: 0, stagger: .08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 45%' } });
    if (todos[i + 1]) gsap.to(p.firstElementChild, { scale: .86, opacity: .35, ease: 'none', scrollTrigger: { trigger: todos[i + 1], start: 'top bottom', end: 'top top', scrub: true } });
  });

  // Letrero de neón: el gas corre por el tubo, falla, prende y se queda vivo mientras se ve
  const noche = document.querySelector('[data-noche]'), letrero = document.querySelector<HTMLElement>('[data-letrero]');
  if (noche && letrero) {
    const tubos = q('.tubo', letrero), luz = (t: Element) => q<SVGElement>('.halo, .gas', t);
    const falla = (t: Element, veces = 3) => { const l = gsap.timeline(); for (let i = 0; i < veces; i++) l.to(luz(t), { opacity: gsap.utils.random(.06, .35), duration: .03, ease: 'none' }).to(luz(t), { opacity: gsap.utils.random(.7, 1), duration: .04, delay: gsap.utils.random(.02, .11), ease: 'none' }); return l.to(luz(t), { opacity: 1, duration: .09, ease: 'none' }); };
    gsap.set(q('.halo, .gas', letrero), { opacity: 0 });
    let zumba: gsap.core.Tween | undefined, prendido = false;
    const ambiente = () => { zumba = gsap.delayedCall(gsap.utils.random(2.2, 5), () => { falla(gsap.utils.random(tubos), 2); ambiente(); }); };
    ScrollTrigger.create({ trigger: noche, start: 'top 58%', once: true, onEnter: () => {
      const tl = gsap.timeline({ onComplete: () => { prendido = true; letrero.classList.add('viva'); ambiente(); } });
      tl.add(falla(tubos[0], 5), .1);
      tubos.slice(1).forEach((t, i) => {
        const gas = t.querySelector('.gas path')!, en = .45 + i * .24;
        tl.set(t.querySelector('.gas'), { opacity: .85 }, en).fromTo(gas, { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.15, ease: 'power1.inOut', clearProps: 'strokeDasharray,strokeDashoffset' }, en).add(falla(t, 4), en + 1.1 + ((i * 3) % 5) * .08);
      });
    } });
    // Fuera de pantalla no gasta nada
    ScrollTrigger.create({ trigger: noche, start: 'top bottom', end: 'bottom top', onToggle: (s) => { if (!prendido) return; letrero.classList.toggle('viva', s.isActive); zumba?.kill(); if (s.isActive) ambiente(); } });
    tubos.forEach((t) => t.addEventListener('pointerenter', () => { if (prendido) falla(t, 3); }));
    limpiar.push(() => { zumba?.kill(); letrero.classList.remove('viva'); });
  }
  const cinco = document.querySelector('.nota5 .gigante');
  if (cinco) { const n = { v: 0 }; gsap.to(n, { v: 5, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: cinco, start: 'top 85%', once: true }, onUpdate: () => { cinco.textContent = n.v.toFixed(1); } }); }

  // Talleres: los timbres se abren en abanico, el álbum se apila y cada pieza recibe su matasellos
  const aba = document.querySelector('[data-abanico]');
  if (aba) gsap.from(aba.children, { x: (i) => (2.5 - i) * 170, y: 320, rotate: 0, duration: 1.5, delay: .35, stagger: .05, ease: 'expo.out', clearProps: 'transform' });
  q('[data-pieza]').forEach((p, i, todas) => {
    const g = p.firstElementChild!, sig = todas[i + 1];
    gsap.from(p.querySelector('.dibujo'), { rotate: 24, xPercent: 18, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top top', scrub: .8 } });
    gsap.from(p.querySelector('[data-mata]'), { scale: 2.4, opacity: 0, rotate: 24, duration: .38, ease: 'power4.in', scrollTrigger: { trigger: p, start: 'top 32%' }, onComplete: () => { gsap.fromTo(g, { y: 7 }, { y: 0, duration: .5, ease: 'elastic.out(1, .4)' }); } });
    if (sig) gsap.to(g, { scale: .93, rotate: i % 2 ? 1.6 : -1.6, ease: 'none', scrollTrigger: { trigger: sig, start: 'top bottom', end: 'top top', scrub: true } });
  });

  // Desplazamientos suaves en páginas interiores
  q('[data-par]').forEach((e) => gsap.fromTo(e, { y: +e.dataset.par! }, { y: -e.dataset.par!, ease: 'none', scrollTrigger: { trigger: e.parentElement, start: 'top bottom', end: 'bottom top', scrub: .6 } }));
  q('[data-entra]').forEach((e) => gsap.from(e, { y: 420, rotate: 14, duration: 1.7, ease: 'elastic.out(.6, .8)', delay: .15 }));
  q('[data-barra]').forEach((b, i) => gsap.from(b, { scaleX: 0, transformOrigin: '0 50%', duration: 1.4, delay: .3 + i * .07, ease: 'expo.out' }));
  q('.pie-l svg').forEach((l, i) => gsap.from(l, { yPercent: 110, rotate: i % 2 ? 9 : -9, duration: 1.4, delay: i * .07, ease: 'expo.out', scrollTrigger: { trigger: '.pie-l', start: 'top 98%' } }));

  // Inclinación con el cursor
  if (fino) q('[data-inclina]').forEach((e) => {
    const rx = gsap.quickTo(e, 'rotationX', { duration: .9, ease: 'power3' }), ry = gsap.quickTo(e, 'rotationY', { duration: .9, ease: 'power3' });
    gsap.set(e, { transformPerspective: 900 });
    const m = (ev: PointerEvent) => { ry((ev.clientX / innerWidth - .5) * 34); rx((ev.clientY / innerHeight - .5) * -20); };
    addEventListener('pointermove', m, { passive: true }); limpiar.push(() => removeEventListener('pointermove', m));
  });

  return () => { document.documentElement.classList.remove('mov'); gsap.ticker.remove(tic); lenis.destroy(); limpiar.forEach((f) => f()); };
});

mm.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', () => {
  const sec = document.querySelector<HTMLElement>('[data-antojo]'), riel = document.querySelector<HTMLElement>('[data-riel]');
  if (sec && riel) {
    riel.dataset.fijo = '';
    const dist = () => riel.scrollWidth - innerWidth;
    const t = gsap.to(riel, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true } });
    q('figure', riel).forEach((f) => gsap.fromTo(f.querySelector('img'), { scale: 1.3, xPercent: -9 }, { xPercent: 9, ease: 'none', scrollTrigger: { trigger: f, containerAnimation: t, start: 'left right', end: 'right left', scrub: true } }));
  }
  const mesa = document.querySelector('[data-mesa]');
  if (mesa) {
    const ts = q('[data-timbre]', mesa);
    gsap.from(ts, { y: -900, rotation: () => gsap.utils.random(-70, 70), opacity: 0, duration: 1.3, stagger: .1, ease: 'back.out(1.1)', scrollTrigger: { trigger: '[data-taller]', start: 'top 45%' } });
    let z = 5;
    const ds = Draggable.create(ts, { type: 'x,y', bounds: '[data-taller]', edgeResistance: .7, inertia: true, cursor: 'grab', activeCursor: 'grabbing', zIndexBoost: false,
      onPress() { gsap.set(this.target, { zIndex: ++z }); gsap.to(this.target.firstElementChild, { scale: 1.07, duration: .4 }); }, onRelease() { gsap.to(this.target.firstElementChild, { scale: 1, duration: .5 }); } });
    return () => { ds.forEach((d) => d.kill()); if (riel) delete riel.dataset.fijo; };
  }
  return () => { if (riel) delete riel.dataset.fijo; };
});

if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
