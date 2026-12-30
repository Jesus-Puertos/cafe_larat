// El burrito del logo, con esqueleto: el mismo trazo se deforma punto por punto para que camine.
type Punto = { x: number; y: number; cola: number; pata: number; w: number; rod: number; cab: number; ore: number; cos: number };
type Trazo = { orden: string[]; pts: Punto[] };
const TAU = Math.PI * 2;
const sua = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// Cadera, rodilla, amplitud y desfase de cada pata, en el orden real del paso de un burro
const patas = [
  { c: [150, 520], r: [108, 712], a: .2, d: .16, f: 0 }, { c: [275, 560], r: [245, 740], a: .2, d: .42, f: .5 },
  { c: [765, 640], r: [768, 745], a: .3, d: .6, f: .25 }, { c: [905, 610], r: [965, 745], a: .26, d: .5, f: .75 },
];
// Relleno para que el sendero no se transparente a través del dibujo
const SILUETA = 'M 130 250 L 250 220 L 420 236 L 600 256 L 640 225 L 700 208 L 730 240 L 860 245 L 1000 205 L 1140 140 L 1200 50 L 1250 50 L 1245 190 L 1330 400 L 1320 500 L 1230 480 L 1100 382 L 905 540 L 960 660 L 1010 740 L 1022 855 L 985 855 L 970 740 L 820 645 L 798 645 L 765 855 L 720 855 L 735 640 L 560 625 L 440 580 L 360 560 L 275 700 L 300 855 L 260 855 L 195 740 L 190 680 L 90 790 L 65 855 L 32 855 L 70 690 L 165 540 L 140 400 Z';

const leer = (d: string): Trazo => {
  const orden: string[] = [], pts: Punto[] = [];
  for (const t of d.match(/[A-Za-z]|-?[\d.]+\s*,?\s*-?[\d.]+/g) ?? []) {
    if (/^[A-Za-z]$/.test(t)) { orden.push(t); continue; }
    const [x, y] = t.match(/-?[\d.]+/g)!.map(Number); orden.push('');
    const borde = y < 500 ? 145 : 150 - (y - 500) * .36;
    const cola = x < 175 ? sua(300, 600, y) * (1 - sua(borde - 12, borde + 12, x)) * (1 - sua(608, 632, y)) : 0;
    let pata = -1, w = 0;
    // Dentro de cada par, la separación entre patas es gradual en la cadera y total en el casco
    if (x < 440) { const b = sua(150, 225, x + (y - 700) * .12); w = sua(560, 740, y) * (1 - Math.min(1, cola * 2)); pata = b; }
    else { const b = sua(800, 870, x); w = sua(640, 780, y); pata = 2 + b; }
    pts.push({ x, y, cola, pata, w, rod: sua(700, 800, y), cab: y < 560 ? sua(900, 1130, x) : 0, ore: x > 1140 ? 1 - sua(60, 190, y) : 0, cos: sua(440, 560, x) * (1 - sua(720, 830, x)) * sua(290, 420, y) * (1 - sua(520, 630, y)) });
  }
  return { orden, pts };
};

const gira = (p: number[], cx: number, cy: number, a: number) => { const s = Math.sin(a), c = Math.cos(a), x = p[0] - cx, y = p[1] - cy; p[0] = cx + x * c - y * s; p[1] = cy + x * s + y * c; };
let cargando: Promise<string> | undefined;
const dibujo = () => (cargando ??= fetch('/logo.svg').then((r) => r.text()).then((t) => new DOMParser().parseFromString(t, 'image/svg+xml').querySelector('#burro path')!.getAttribute('d')!));

export class Burrito {
  fase = 0; marcha = 0; private meta = 0; private vel = 0; private visible = false; private cuadro = 0; private antes = 0; private hasta = 0;
  private oreja = 2; private capas: { el: SVGPathElement; t: Trazo }[] = [];
  constructor(private svg: SVGSVGElement, private calma: boolean) {
    if (calma) return;
    dibujo().then((d) => {
      const crea = (dd: string, relleno: string) => { const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', dd); el.setAttribute('fill', relleno); el.setAttribute('fill-rule', 'evenodd'); this.capas.push({ el, t: leer(dd) }); return el; };
      svg.replaceChildren(...(svg.dataset.fondo ? [crea(SILUETA, svg.dataset.fondo)] : []), crea(d, 'currentColor')); svg.style.overflow = 'visible';
      new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible && !this.cuadro) { this.antes = performance.now(); this.cuadro = requestAnimationFrame(this.ciclo); } }, { rootMargin: '80px' }).observe(svg);
    }).catch(() => {});
  }
  /** Pasos por segundo mientras el dibujo se desplaza */
  avanza(v: number) { this.meta = Math.min(1, v * 1.6); this.vel = Math.min(1.9, v); }
  /** Camina durante un tiempo y se detiene */
  camina(ms: number) { this.hasta = performance.now() + ms; }
  private ciclo = (ahora: number) => {
    if (!this.visible) { this.cuadro = 0; return; }
    const dt = Math.min(.05, (ahora - this.antes) / 1000), t = ahora / 1000; this.antes = ahora;
    if (ahora < this.hasta) { this.meta = 1; this.vel = 1.5; } else if (this.hasta) { this.hasta = 0; this.meta = 0; }
    this.marcha += (this.meta - this.marcha) * Math.min(1, dt * 7);
    this.fase += dt * TAU * Math.max(.5, this.vel) * (this.marcha > .02 ? 1 : 0);
    if (t > this.oreja + .5) this.oreja = t + 1.4 + Math.random() * 3;
    this.pinta(t); this.cuadro = requestAnimationFrame(this.ciclo);
  };
  private pinta(t: number) {
    const m = this.marcha, f = this.fase, sube = Math.cos(f * 2) * 7 * m + Math.sin(t * 1.9) * 2.5 * (1 - m);
    const gCab = Math.sin(f * 2 + .6) * .045 * m + (Math.sin(t * .8) * .02 + .012) * (1 - m), gCola = Math.sin(f + .5) * .16 * m + (Math.sin(t * 2.1) + Math.sin(t * 5.3) * .35) * .1 * (1 - m * .5);
    const k = t - this.oreja, gOre = k > 0 && k < .5 ? Math.sin(k * TAU * 4) * .13 * (1 - k * 2) : Math.sin(f * 2) * .03 * m;
    const pose = patas.map((p) => { const a = f + p.f * TAU; return { sube: Math.cos(a) * p.a * m, dobla: Math.max(0, Math.sin(a)) * p.d * m }; });
    const q = [0, 0], q2 = [0, 0];
    const pierna = (n: number, x: number, y: number, p: Punto, s: number[]) => { const l = patas[n], o = pose[n]; s[0] = x; s[1] = y; gira(s, l.r[0], l.r[1], o.dobla * p.rod); gira(s, l.c[0], l.c[1], o.sube * p.w); };
    for (const { el, t: tr } of this.capas) {
      let s = '', i = 0;
      for (const c of tr.orden) {
        if (c) { s += c; continue; }
        const p = tr.pts[i++]; q[0] = p.x; q[1] = p.y;
        if (p.w) { const b = p.pata % 1, n = Math.floor(p.pata); pierna(n, p.x, p.y, p, q); if (b) { pierna(n + 1, p.x, p.y, p, q2); q[0] += (q2[0] - q[0]) * b; q[1] += (q2[1] - q[1]) * b; } }
        if (p.cola) gira(q, 125, 300, gCola * p.cola * 1.6);
        if (p.ore) gira(q, 1210, 190, gOre * p.ore);
        if (p.cab) gira(q, 960, 380, gCab * p.cab);
        if (p.cos) { q[0] += Math.sin(f - .7) * 9 * m * p.cos; q[1] += Math.cos(f * 2 - 1) * 8 * m * p.cos; }
        q[1] += sube * (1 - p.w);
        s += ` ${Math.round(q[0] * 10) / 10} ${Math.round(q[1] * 10) / 10} `;
      }
      el.setAttribute('d', s);
    }
  }
}
