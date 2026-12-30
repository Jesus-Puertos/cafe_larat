import { contacto, horario } from '../data/site';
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

/* Apariciones */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('ya'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rev').forEach((e) => io.observe(e));
$$('[data-palabras]').forEach((p) => {
  const t = p.textContent!.trim().split(/\s+/); p.textContent = '';
  t.forEach((w, i) => { const s = document.createElement('span'); s.className = 'palabra'; s.textContent = w; p.append(s, i < t.length - 1 ? ' ' : ''); });
});
const palabras = $$('.palabra');

/* Un solo ciclo de scroll por cuadro: palabras y burrito */
const cam = $<SVGPathElement>('[data-cresta]'), bur = $<SVGGElement>('[data-burro]');
const sen = $<SVGPathElement>('[data-sendero]'), via = $('[data-viajero]'), rec = $('[data-recorrido]');
let largo = 0, intro = calma ? 1 : 0;
const punto = (x: number) => { let a = 0, b = largo; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (cam!.getPointAtLength(m).x < x) a = m; else b = m; } return cam!.getPointAtLength(a); };
const pintar = () => {
  const vh = innerHeight;
  palabras.forEach((w) => { if (w.getBoundingClientRect().top < vh * .72 - (w.offsetLeft / innerWidth) * 60) w.classList.add('ya'); });
  if (cam && bur) {
    const x = 470 + 190 * intro + Math.min(scrollY, 800) * .32, p = punto(x), q = punto(x + 24), r = punto(x - 24);
    const paso = calma ? 0 : Math.abs(Math.sin(x / 7)) * -3;
    bur.setAttribute('transform', `translate(${p.x} ${p.y + paso}) rotate(${Math.atan2(q.y - r.y, q.x - r.x) * 57.3})`);
  }
  if (sen && via && rec) {
    const c = rec.getBoundingClientRect(), t = Math.min(1, Math.max(0, (vh * .55 - c.top) / c.height)), p = sen.getPointAtLength(sen.getTotalLength() * t);
    const s = sen.ownerSVGElement!.getBoundingClientRect();
    via.style.left = s.left - c.left + p.x / 100 * s.width + 'px'; via.style.top = p.y / 10 + '%';
    rec.style.setProperty('--t', String(p.y / 1000));
  }
};
let pide = false;
const pedir = () => { if (!pide) { pide = true; requestAnimationFrame(() => { pide = false; pintar(); }); } };
if (cam) largo = cam.getTotalLength();
if (cam && !calma) { const t0 = performance.now(); const f = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 3200)); intro = 1 - (1 - k) ** 3; pintar(); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
if (palabras.length || cam || sen) { addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); pintar(); }

/* Horario en vivo, con la hora de Orizaba */
const ahora = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), hora: +p.hour + +p.minute / 60, fecha: `${p.year}-${p.month}-${p.day}` };
};
const estado = () => {
  const { dia, hora } = ahora(), hoy = horario[dia], ab = hora >= hoy.abre && hora < hoy.cierra;
  const man = horario[(dia + 1) % 7];
  const txt = ab ? `Abierto ahora, cerramos a las ${hoy.cierra}:00` : hora < hoy.abre ? `Cerrado, abrimos hoy a las ${hoy.abre}:00` : `Cerrado, abrimos mañana a las ${man.abre}:00`;
  $$('[data-estado]').forEach((e) => { e.textContent = txt; e.parentElement!.dataset.abierto = String(ab); });
  $$('[data-dia]').forEach((e) => e.toggleAttribute('data-hoy', +e.dataset.dia! === dia));
};
estado(); setInterval(estado, 60000);

/* Filtro del menú */
const filtros = $$<HTMLButtonElement>('[data-filtro]');
filtros.forEach((b) => b.addEventListener('click', () => {
  filtros.forEach((f) => f.setAttribute('aria-pressed', String(f === b)));
  $$('[data-grupo]').forEach((g) => { g.hidden = b.dataset.filtro !== 'todo' && g.dataset.grupo !== b.dataset.filtro; });
}));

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
      if (!dia.value || dia.value < dia.min || dia.value > dia.max) return aviso('Elige primero el día y aquí verás las horas disponibles.');
      horas.closest('fieldset')?.classList.remove('mal');
      const r = horario[new Date(dia.value + 'T00:00:00Z').getUTCDay()], n = ahora(); let hay = 0;
      for (let x = r.abre; x < r.cierra; x++) {
        if (dia.value === n.fecha && x <= n.hora) continue; hay++;
        const l = document.createElement('label'); l.className = 'ficha'; const i = document.createElement('input'); i.type = 'radio'; i.name = 'hora'; i.value = `${x}:00`; i.dataset.label = 'Hora'; i.dataset.pide = 'Elige una hora.'; i.checked = previa === i.value;
        const s = document.createElement('span'); s.textContent = i.value; l.append(i, s); horas.append(l);
      }
      if (!hay) aviso('Hoy ya no quedan horas. Prueba con mañana.');
    };
    const atajos = $$<HTMLButtonElement>('[data-atajo]', form), marca = () => atajos.forEach((b) => b.setAttribute('aria-pressed', String(dia.value === sumar(ahora().fecha, +b.dataset.atajo!))));
    atajos.forEach((b) => b.addEventListener('click', () => { dia.value = sumar(ahora().fecha, +b.dataset.atajo!); dia.dispatchEvent(new Event('change', { bubbles: true })); }));
    dia.addEventListener('change', () => { pintaHoras(); marca(); refrescar(); }); pintaHoras();
  }

  const caja = (c: Element) => c.closest('.campo, fieldset') as HTMLElement;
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

  // Llegar con una opción ya elegida: /talleres/?taller=Fanzine
  new URLSearchParams(location.search).forEach((v, k) => { const r = $$<HTMLInputElement>(`input[type=radio]`, form).find((x) => x.name === k && x.value === v); if (r) r.checked = true; });

  let texto = '';
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if ($<HTMLInputElement>('[name=_web]', form)!.value) return;
    const malos = $$<HTMLInputElement>('[data-pide]', form).filter((c) => !marcar(c));
    const horaFalta = horas && !$('input', horas);
    if (horaFalta) { const b = caja(horas); b.classList.add('mal'); $('.error span', b)!.textContent = 'Elige un día con horas disponibles.'; }
    if (malos.length || horaFalta) { (malos[0] ?? dia)?.focus(); return; }
    texto = `${form.dataset.saludo}\n\n${datos().map(([, l, v]) => `${l}: ${v}`).join('\n')}`;
    const wa = `https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(texto)}`;
    $<HTMLAnchorElement>('[data-wa]', listo)!.href = wa;
    $<HTMLAnchorElement>('[data-mail]', listo)!.href = `mailto:${contacto.correo}?subject=${encodeURIComponent(form.dataset.asunto!)}&body=${encodeURIComponent(texto)}`;
    window.open(wa, '_blank', 'noopener');
    form.hidden = true; form.style.display = 'none'; listo.hidden = false; $('h3', listo)!.focus({ preventScroll: true }); listo.scrollIntoView({ block: 'center' });
  });
  $('[data-volver]', listo)!.addEventListener('click', () => { listo.hidden = true; form.hidden = false; form.style.display = ''; $('input', form)!.focus(); });
  const cop = $('[data-copiar]', listo)!;
  cop.addEventListener('click', async () => { const s = $('span', cop)!; try { await navigator.clipboard.writeText(texto); s.textContent = 'Mensaje copiado'; } catch { s.textContent = 'No se pudo copiar'; } setTimeout(() => (s.textContent = 'Copiar mensaje'), 2500); });
  refrescar();
});
