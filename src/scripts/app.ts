import { contacto, horario } from '../data/site';
import './mov';
import { Burrito } from './burro';
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Menú móvil */
const hamb = $('.hamb')!, telon = $('#telon')!;
const abrir = (si: boolean) => {
  hamb.setAttribute('aria-expanded', String(si)); hamb.setAttribute('aria-label', si ? 'Cerrar menú' : 'Abrir menú');
  telon.classList.toggle('abierto', si); telon.toggleAttribute('inert', !si);
  $('main')!.toggleAttribute('inert', si); document.documentElement.style.overflow = si ? 'hidden' : '';
};
hamb.addEventListener('click', () => abrir(hamb.getAttribute('aria-expanded') !== 'true'));
telon.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) abrir(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && telon.classList.contains('abierto')) { abrir(false); hamb.focus(); } });
matchMedia('(min-width: 1000px)').addEventListener('change', () => abrir(false));

/* Encabezado: transparente arriba, se esconde al bajar y vuelve al subir */
const isla = $('[data-isla]')!; let yAnt = scrollY, enCola = false;
const pintaIsla = () => {
  enCola = false; const y = scrollY; if (Math.abs(y - yAnt) < 6 && y > 40) return;
  isla.classList.toggle('fija', y > 40); isla.classList.toggle('fuera', y > 160 && y > yAnt); yAnt = y;
};
addEventListener('scroll', () => { if (!enCola) { enCola = true; requestAnimationFrame(pintaIsla); } }, { passive: true });
if (scrollY > 40) isla.classList.add('fija');

/* Apariciones */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('ya'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rev').forEach((e) => io.observe(e));
$$('[data-palabras]').forEach((p) => {
  const t = p.textContent!.trim().split(/\s+/); p.textContent = '';
  t.forEach((w, i) => { const s = document.createElement('span'); s.className = 'palabra'; s.textContent = w; p.append(s, i < t.length - 1 ? ' ' : ''); });
});
const palabras = $$('.palabra');

/* Palabras que se encienden al leer */
const encender = () => palabras.forEach((w) => { if (w.getBoundingClientRect().top < innerHeight * .72 - (w.offsetLeft / innerWidth) * 60) w.classList.add('ya'); });
if (palabras.length) { let pide = false; const pedir = () => { if (!pide) { pide = true; requestAnimationFrame(() => { pide = false; encender(); }); } }; addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); encender(); }

/* El burrito baja por la ladera, alcanza al lector y va dejando granos */
const sen = $<SVGPathElement>('[data-sendero]'), via = $('[data-viajero]'), rec = $('[data-recorrido]');
if (sen && via && rec) {
  const dib = $<SVGSVGElement>('svg', via)!, burro = new Burrito(dib, calma), svg = sen.ownerSVGElement!, total = sen.getTotalLength(), N = 54;
  let ancho = 0, alto = 0, izq = 0, t = 0, meta = 0, cara = 1, mira = 1, viendo = false, antes = 0, cuadro = 0;
  const en = (u: number) => { const p = sen.getPointAtLength(total * u); return { x: izq + p.x / 100 * ancho, y: p.y / 1000 * alto }; };
  const granos = Array.from({ length: N }, (_, i) => { const g = document.createElement('i'); g.className = 'grano'; g.setAttribute('aria-hidden', 'true'); g.style.setProperty('--g', `${(i * 137) % 180}deg`); rec.append(g); return g; });
  const medir = () => { const s = svg.getBoundingClientRect(), c = rec.getBoundingClientRect(); ancho = s.width; alto = s.height; izq = s.left - c.left; granos.forEach((g, i) => { const p = en((i + .5) / N); g.style.left = p.x + ((i * 53) % 13) - 6 + 'px'; g.style.top = p.y + 'px'; }); };
  const cuadroBurro = (ahora: number) => {
    const dt = Math.min(.05, (ahora - antes) / 1000) || .016; antes = ahora;
    const c = rec.getBoundingClientRect(); meta = Math.min(1, Math.max(0, (innerHeight * .58 - c.top) / c.height));
    const previo = t; t = calma ? meta : t + (meta - t) * Math.min(1, dt * 3.2); if (Math.abs(meta - t) < .0002) t = meta;
    const p = en(t), a = en(Math.max(0, t - .006)), b = en(Math.min(1, t + .006)), dx = b.x - a.x, dy = b.y - a.y, px = Math.abs(t - previo) * alto / dt;
    burro.avanza(px < 6 ? 0 : .35 + px / 420);
    // De subida se da la vuelta; en cada curva gira hacia donde va
    if (px > 6 && Math.abs(dx) > 1) mira = dx * (t >= previo ? 1 : -1) > 0 ? 1 : -1;
    cara += (mira - cara) * Math.min(1, dt * 9);
    const baja = Math.min(26, Math.atan2(Math.abs(dy), Math.abs(dx) + 12) * 57.3 * .3) * (t >= previo ? 1 : -1) * Math.min(1, px / 120);
    const w = via.clientWidth; via.style.transform = `translate(${p.x - w / 2}px, ${p.y - w * .62}px)`;
    dib.style.transform = `scaleX(${Math.abs(cara) < .08 ? .08 : cara}) rotate(${baja}deg)`;
    granos.forEach((g, i) => g.classList.toggle('ya', (i + .5) / N < t - .004));
    cuadro = viendo ? requestAnimationFrame(cuadroBurro) : 0;
  };
  new ResizeObserver(medir).observe(rec); medir();
  new IntersectionObserver(([e]) => { viendo = e.isIntersecting; if (viendo && !cuadro) cuadro = requestAnimationFrame((n) => { antes = n; cuadroBurro(n); }); }).observe(rec);
}
$$<SVGSVGElement>('[data-burrito]').forEach((s) => { const b = new Burrito(s, calma); s.addEventListener('camina', () => b.camina(+s.dataset.burrito! || 900)); s.addEventListener('pointerenter', () => b.camina(1200)); });

/* Horario en vivo, con la hora de Orizaba */
const ahora = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), hora: +p.hour + +p.minute / 60, fecha: `${p.year}-${p.month}-${p.day}` };
};
const estado = () => {
  const { dia, hora } = ahora(), hoy = horario[dia], ab = hora >= hoy.abre && hora < hoy.cierra;
  const man = horario[(dia + 1) % 7];
  const txt = ab ? `Abierto hasta las ${hoy.cierra}:00` : hora < hoy.abre ? `Abrimos a las ${hoy.abre}:00` : `Abrimos mañana a las ${man.abre}:00`;
  $$('[data-estado]').forEach((e) => { e.textContent = txt; e.parentElement!.dataset.abierto = String(ab); });
  $$('[data-dia]').forEach((e) => e.toggleAttribute('data-hoy', +e.dataset.dia! === dia));
};
estado(); setInterval(estado, 60000);

/* Índice del menú: sigue la lectura, toma el color de la sección y se queda a la mano */
const indice = $('[data-indice]');
if (indice) {
  const tiras = $$<HTMLAnchorElement>('a', indice), secs = tiras.map((a) => $(a.hash)!), marca = $('[data-marca]', indice)!, riel = marca.parentElement!;
  const colores = secs.map((s) => { const c = getComputedStyle(s); return [c.backgroundColor, c.color]; }); let n = -1;
  const sigue = () => {
    const linea = indice.getBoundingClientRect().bottom + 40; let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= linea) k = i; });
    const s = secs[k].getBoundingClientRect(), av = Math.min(1, Math.max(0, (linea - s.top) / s.height)), a = tiras[k];
    marca.style.transform = `translateX(${a.offsetLeft + 12}px) scaleX(${(a.offsetWidth - 24) * (.2 + av * .8) / 100})`;
    if (k === n) return; n = k;
    tiras.forEach((t, i) => (i === k ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
    [indice.style.backgroundColor, indice.style.color] = colores[k];
    riel.scrollTo({ left: a.offsetLeft - (riel.clientWidth - a.offsetWidth) / 2, behavior: calma ? 'auto' : 'smooth' });
  };
  let pide = false; const pedir = () => { if (!pide) { pide = true; requestAnimationFrame(() => { pide = false; sigue(); }); } };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); document.fonts?.ready.then(sigue); sigue();
}

/* Bebidas de la portada: cambian solas y se pueden elegir o pausar */
const carta = $<HTMLElement>('[data-carta]');
if (carta) {
  const tomas = $$<HTMLElement>('[data-toma]'), bot = $$<HTMLButtonElement>('[data-ir]', carta), pausa = $<HTMLButtonElement>('[data-pausa]', carta)!;
  let n = 0, reloj = 0, visible = true, quiere = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cuenta = () => {
    clearTimeout(reloj); carta.classList.remove('anda'); void carta.offsetWidth;
    if (quiere && visible && !document.hidden) { carta.classList.add('anda'); reloj = window.setTimeout(() => ir((n + 1) % tomas.length), 5500); }
    else if (quiere) carta.classList.add('anda');
    pausa.setAttribute('aria-label', quiere ? 'Pausar el cambio de bebidas' : 'Reanudar el cambio de bebidas');
  };
  const ir = async (i: number) => {
    clearTimeout(reloj);
    if (i !== n) {
      await Promise.all([...tomas[i].querySelectorAll('img')].map((m) => m.decode().catch(() => {})));
      tomas.forEach((t, k) => { t.classList.toggle('sale', k === n); t.classList.toggle('ya', k === i); t.setAttribute('aria-hidden', String(k !== i)); });
      const ant = tomas[n]; setTimeout(() => ant.classList.remove('sale'), 1300);
      n = i; bot.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    }
    cuenta();
  };
  bot.forEach((b, i) => b.addEventListener('click', () => ir(i)));
  pausa.addEventListener('click', () => { quiere = !quiere; cuenta(); });
  document.addEventListener('visibilitychange', cuenta);
  new IntersectionObserver(([e]) => { if (e.isIntersecting !== visible) { visible = e.isIntersecting; cuenta(); } }).observe(carta);
  cuenta();
}

/* Mapa bajo demanda */
$('[data-mapa]')?.addEventListener('click', (e) => {
  const caja = (e.currentTarget as HTMLElement).parentElement!, f = document.createElement('iframe');
  f.src = `https://www.google.com/maps?q=${encodeURIComponent('Café LARAT, Orizaba')}&ll=${contacto.lat},${contacto.lng}&z=17&output=embed`; f.title = 'Mapa de Café LARAT'; f.loading = 'lazy'; caja.replaceChildren(f);
});

/* Formularios */
const fechaLarga = (v: string) => new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(v + 'T00:00:00Z'));
const sumar = (v: string, n: number) => { const d = new Date(v + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

$$<HTMLFormElement>('[data-form]').forEach((form) => {
  const listo = form.nextElementSibling as HTMLElement, vista = $('[data-vista]', form.closest('.form') ?? document);
  const caja = (c: Element) => c.closest('.campo, fieldset, .etapa') as HTMLElement;
  const datos = () => {
    const out: [string, string, string][] = [];
    $$<HTMLInputElement>('[data-label]', form).forEach((c) => {
      if (c.type === 'radio' && !c.checked) return;
      const v = c.value.trim(); if (v) out.push([c.name, c.dataset.label!, c.type === 'date' ? fechaLarga(v) : v]);
    });
    return out;
  };
  const refrescar = () => { if (!vista) return; const d = Object.fromEntries(datos().map(([n, , v]) => [n, v])); $$('[data-ver]', vista).forEach((e) => { const v = d[e.dataset.ver!]; e.textContent = v ?? e.dataset.vacio ?? ''; e.toggleAttribute('data-falta', !v); }); vista.dataset.tam = d.tamano ?? ''; };

  $$('[data-paso]', form).forEach((p) => {
    const i = $<HTMLInputElement>('input', p)!, me = $<HTMLButtonElement>('[data-menos]', p)!, ma = $<HTMLButtonElement>('[data-mas]', p)!;
    const pon = (n: number) => { const v = Math.min(+i.max, Math.max(1, Math.round(n) || 1)); i.value = String(v); me.disabled = v <= 1; ma.disabled = v >= +i.max; refrescar(); };
    me.onclick = () => pon(+i.value - 1); ma.onclick = () => pon(+i.value + 1); i.onchange = () => pon(+i.value); pon(+i.value);
  });

  const dia = $<HTMLInputElement>('input[type=date]', form), horas = $('[data-horas]', form);
  if (dia && horas) {
    const hoy = ahora(); dia.min = hoy.fecha; dia.max = sumar(hoy.fecha, 60);
    const pintaHoras = () => {
      const previa = $<HTMLInputElement>('input:checked', horas)?.value; horas.replaceChildren();
      const aviso = (t: string) => { const p = document.createElement('p'); p.className = 'nota'; p.textContent = t; horas.append(p); };
      if (!dia.value || dia.value < dia.min || dia.value > dia.max) return;
      caja(horas).classList.remove('mal');
      const r = horario[new Date(dia.value + 'T00:00:00Z').getUTCDay()], n = ahora(); let hay = 0;
      for (let x = r.abre; x < r.cierra; x++) {
        if (dia.value === n.fecha && x <= n.hora) continue; hay++;
        const l = document.createElement('label'); l.className = 'ficha'; const i = document.createElement('input'); i.type = 'radio'; i.name = 'hora'; i.value = `${x}:00`; i.dataset.label = 'Hora'; i.dataset.pide = 'Falta la hora.'; i.checked = previa === i.value;
        const s = document.createElement('span'); s.textContent = i.value; l.append(i, s); horas.append(l);
      }
      if (!hay) aviso('Ese día ya cerramos.');
    };
    // Los próximos seis días con horas libres
    const dias = $('[data-dias]', form), n0 = ahora(), base = n0.hora >= horario[n0.dia].cierra - 1 ? 1 : 0;
    const atajos = Array.from({ length: 6 }, (_, k) => {
      const v = sumar(n0.fecha, base + k), d = new Date(v + 'T00:00:00Z'), b = document.createElement('button'), s = document.createElement('span'), num = document.createElement('b');
      b.type = 'button'; b.className = 'atajo'; b.dataset.fecha = v; s.textContent = base + k === 0 ? 'Hoy' : base + k === 1 ? 'Mañana' : new Intl.DateTimeFormat('es-MX', { weekday: 'long', timeZone: 'UTC' }).format(d).replace(/^./, (c) => c.toUpperCase());
      num.textContent = String(d.getUTCDate()); b.append(s, num); b.setAttribute('aria-label', fechaLarga(v)); dias?.append(b);
      b.addEventListener('click', () => { dia.value = v; dia.dispatchEvent(new Event('change', { bubbles: true })); setTimeout(() => sigue(), calma ? 0 : 320); });
      return b;
    });
    const marca = () => atajos.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fecha === dia.value)));
    dia.addEventListener('change', () => { pintaHoras(); marca(); refrescar(); }); pintaHoras();
  }

  
  const falla = (c: HTMLInputElement) => {
    if (c.type === 'radio') return $$<HTMLInputElement>(`input[name="${c.name}"]`, form).some((r) => r.checked) ? '' : c.dataset.pide!;
    const v = c.value.trim(); if (!v) return c.dataset.pide!;
    if (c.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Revisa el correo, debe verse como nombre@correo.com.';
    if (c.type === 'date' && (v < c.min || v > c.max)) return 'Elige un día entre hoy y los próximos 60 días.';
    return '';
  };
  const marcar = (c: HTMLInputElement) => { const m = falla(c), b = caja(c); b.classList.toggle('mal', !!m); if (m) $('.error span', b)!.textContent = m; if (c.type !== 'radio') c.setAttribute('aria-invalid', String(!!m)); return !m; };
  const alCambiar = (e: Event) => { const c = e.target as HTMLInputElement; if (c.dataset?.pide && caja(c).classList.contains('mal')) marcar(c); refrescar(); };
  form.addEventListener('input', alCambiar); form.addEventListener('change', alCambiar);
  form.addEventListener('focusout', (e) => { const c = e.target as HTMLInputElement; if (c.dataset?.pide && c.type !== 'radio' && c.value) marcar(c); });

  // Una pregunta a la vez
  const etapas = $$('[data-etapa]', form), via = $('[data-via]', form)!, anda = $('[data-anda]', form)!, burro = $('[data-burrito]', anda)!;
  const bAtras = $<HTMLButtonElement>('[data-atras]', form)!, bSigue = $<HTMLButtonElement>('[data-sigue]', form)!, bEnvia = $<HTMLButtonElement>('[data-envia]', form)!, ult = etapas.length - 1;
  via.append(...etapas.map(() => document.createElement('i')));
  let paso = 0;
  const vacia = (e: Element) => !$$<HTMLInputElement>('[data-label]', e).some((c) => (c.type === 'radio' ? c.checked : c.value.trim()));
  const textoSigue = () => { $('[data-texto]', bSigue)!.textContent = 'opcional' in etapas[paso].dataset && vacia(etapas[paso]) ? 'Saltar' : 'Siguiente'; };
  const resumir = () => {
    $('[data-resumen]', form)!.replaceChildren(...datos().map(([n, l, v]) => {
      const f = document.createElement('div'), t = document.createElement('dt'), d = document.createElement('dd'), b = document.createElement('button');
      t.textContent = l; d.textContent = v; b.type = 'button'; b.setAttribute('aria-label', `Cambiar ${l.toLowerCase()}`); b.innerHTML = '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M227.3 73.4 182.6 28.7a16 16 0 0 0-22.6 0L36.7 152A15.9 15.9 0 0 0 32 163.3V208a16 16 0 0 0 16 16h44.7a15.9 15.9 0 0 0 11.3-4.7L227.3 96a16 16 0 0 0 0-22.6ZM92.7 208H48v-44.7l88-88L180.7 120Z"/></svg>';
      b.addEventListener('click', () => ir(etapas.indexOf($(`[name="${n}"]`, form)!.closest<HTMLElement>('[data-etapa]')!))); f.append(t, d, b); return f;
    }));
  };
  const ir = (n: number, enfoca = true) => {
    form.style.setProperty('--dir', n < paso ? '-1' : '1'); const cambia = n !== paso; paso = n;
    if (n === ult) resumir();
    etapas.forEach((e, k) => e.classList.toggle('ya', k === n)); [...via.children].forEach((g, k) => g.classList.toggle('ya', k <= n));
    anda.style.left = `${n / ult * 100}%`; if (cambia) burro.dispatchEvent(new Event('camina'));
    bAtras.hidden = n === 0; bSigue.hidden = n === ult; bEnvia.hidden = n !== ult; $('[data-cuenta]', form)!.textContent = `${n + 1} de ${ult + 1}`; textoSigue();
    if (!enfoca) return;
    // En computadora el cursor ya queda en el campo; en el celular no se abre el teclado sin pedirlo
    const campo = $<HTMLInputElement>('input:not([type=radio]):not([type=number]):not([type=date]), textarea', etapas[n]);
    (campo && matchMedia('(pointer: fine)').matches ? campo : $('h3', etapas[n])!).focus({ preventScroll: true });
    const r = form.getBoundingClientRect().top; if (r < 0 || r > innerHeight * .6) scrollTo({ top: scrollY + r - 96, behavior: calma ? 'auto' : 'smooth' });
  };
  const valida = (e: HTMLElement) => {
    const malos = $$<HTMLInputElement>('[data-pide]', e).filter((c) => !marcar(c)), sinHora = !!horas && e.contains(horas) && !$('input', horas);
    if (sinHora) { e.classList.add('mal'); $('.error span', e)!.textContent = 'Falta un día con horas libres.'; }
    malos[0]?.focus({ preventScroll: true }); return !malos.length && !sinHora;
  };
  const sigue = () => { if (paso < ult && valida(etapas[paso])) ir(paso + 1); };
  bAtras.addEventListener('click', () => ir(paso - 1));
  form.addEventListener('input', textoSigue); form.addEventListener('change', textoSigue);
  // Con ratón o dedo, elegir ya es responder; con teclado se confirma con Enter
  form.addEventListener('click', (e) => { const c = e.target as HTMLInputElement; if (c.type === 'radio' && (e as MouseEvent).detail > 0 && c.closest('[data-auto]')) { const en = paso; setTimeout(() => { if (paso === en) sigue(); }, calma ? 0 : 380); } });

  // Llegar con una opción ya elegida: /talleres/?taller=Fanzine, o desde un botón de la misma página
  const elige = (k: string, v: string) => { const r = $$<HTMLInputElement>('input[type=radio]', form).find((x) => x.name === k && x.value === v); if (r) { r.checked = true; caja(r).classList.remove('mal'); refrescar(); } return r; };
  $$('[data-elige]').forEach((b) => b.addEventListener('click', () => { const [k, v] = b.dataset.elige!.split('='); const r = elige(k, v); if (r) ir(Math.min(ult, etapas.indexOf(r.closest<HTMLElement>('[data-etapa]')!) + 1), false); }));
  let inicio = 0; new URLSearchParams(location.search).forEach((v, k) => { const r = elige(k, v); if (r && etapas[0].contains(r)) inicio = 1; });
  ir(inicio, false);

  let texto = '';
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (paso < ult) return sigue();
    if ($<HTMLInputElement>('[name=_web]', form)!.value) return;
    const mala = etapas.findIndex((x) => !valida(x)); if (mala >= 0) { ir(mala); valida(etapas[mala]); return; }
    texto = `${form.dataset.saludo}\n\n${datos().map(([, l, v]) => `${l}: ${v}`).join('\n')}`;
    const wa = `https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(texto)}`;
    $<HTMLAnchorElement>('[data-wa]', listo)!.href = wa;
    $<HTMLAnchorElement>('[data-mail]', listo)!.href = `mailto:${contacto.correo}?subject=${encodeURIComponent(form.dataset.asunto!)}&body=${encodeURIComponent(texto)}`;
    window.open(wa, '_blank', 'noopener');
    form.hidden = true; form.style.display = 'none'; listo.hidden = false; $('h3', listo)!.focus({ preventScroll: true }); listo.scrollIntoView({ block: 'center' }); $('[data-burrito]', listo)!.dispatchEvent(new Event('camina'));
  });
  $('[data-volver]', listo)!.addEventListener('click', () => { listo.hidden = true; form.hidden = false; form.style.display = ''; ir(ult); });
  const cop = $('[data-copiar]', listo)!;
  cop.addEventListener('click', async () => { const s = $('span', cop)!; try { await navigator.clipboard.writeText(texto); s.textContent = 'Mensaje copiado'; } catch { s.textContent = 'No se pudo copiar'; } setTimeout(() => (s.textContent = 'Copiar mensaje'), 2500); });
  refrescar();
});
