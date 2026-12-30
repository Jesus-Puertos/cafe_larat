// Todo lo que cambia seguido vive aquí: contacto, horario, menú y talleres.
export const contacto = {
  nombre: 'Café LARAT',
  // Teléfono publicado en su Facebook. Los formularios abren WhatsApp con este número.
  whatsapp: '522721972721',
  telefono: '272 197 2721',
  correo: 'laratcafe@outlook.es',
  direccion: 'Diagonal de Avenida 2, número 1',
  colonia: 'Moctezuma, 94380 Orizaba, Veracruz',
  maps: 'https://maps.app.goo.gl/NSpSQAKXBswMsweT6',
  instagram: 'https://www.instagram.com/cafelarat/',
  facebook: 'https://www.facebook.com/profile.php?id=100064167331612',
  lat: 18.8378509,
  lng: -97.1000462,
};

// Domingo = 0. Horas en formato de 24 horas.
export const horario = [
  { dia: 'Domingo', abre: 16, cierra: 21 },
  { dia: 'Lunes', abre: 7, cierra: 21 },
  { dia: 'Martes', abre: 7, cierra: 21 },
  { dia: 'Miércoles', abre: 7, cierra: 21 },
  { dia: 'Jueves', abre: 7, cierra: 21 },
  { dia: 'Viernes', abre: 7, cierra: 21 },
  { dia: 'Sábado', abre: 10, cierra: 21 },
];

export const nav = [
  { href: '/menu/', texto: 'Menú' },
  { href: '/finca/', texto: 'La finca' },
  { href: '/talleres/', texto: 'Talleres' },
  { href: '/cafe/', texto: 'Café en bolsa' },
  { href: '/visitanos/', texto: 'Visítanos' },
];

export const autor = [
  {
    nombre: 'Cold Sunset',
    firma: 'De la barra LARAT',
    base: 'Cold brew',
    texto: 'Naranjas y rojizos de un atardecer en la playa.',
    notas: ['Tropical', 'Equilibrado', 'Ligeramente dulce'],
    capas: ['#F6C65B', '#EE8A34', '#B8401F'],
    adorno: 'naranja',
  },
  {
    nombre: 'Espresso Carmesí',
    firma: 'Por Andy',
    base: 'Espresso doble',
    texto: 'Rojo vibrante y la intensidad de un espresso bien calibrado.',
    notas: ['Ácido', 'Ligeramente dulce', 'Amargo justo'],
    capas: ['#B3202F', '#8A1726', '#3A1512'],
    adorno: 'fruta',
  },
  {
    nombre: 'Giulietta',
    firma: 'Por Emi',
    base: 'Ristretto',
    texto: 'Un primer sorbo cítrico que se vuelve miel.',
    notas: ['Frutal', 'Mieloso', 'Ácido'],
    capas: ['#F3E27A', '#DDBB3C', '#7A4418'],
    adorno: 'limon',
  },
];

export type Platillo = { nombre: string; texto: string; sello?: string };
// Platillos y bebidas vistos en sus publicaciones. Agrega precios con el campo `sello` o en `texto`.
export const menu: { id: string; titulo: string; nota: string; items: Platillo[] }[] = [
  {
    id: 'cafe', titulo: 'Café', nota: 'Con grano de Zongolica tostado en la barra.',
    items: [
      { nombre: 'Americano', texto: 'Espresso y agua caliente, sin vueltas.' },
      { nombre: 'Espresso', texto: 'Corto, intenso y bien calibrado.' },
      { nombre: 'Flat white', texto: 'Doble espresso con leche muy sedosa.' },
      { nombre: 'Latte', texto: 'Con dibujo distinto según quién esté en la barra.' },
      { nombre: 'Latte de calabaza', texto: 'Frío o caliente, cuando llega el otoño.', sello: 'Temporada' },
      { nombre: 'Filtrado en V60', texto: 'Taza limpia, preparada frente a ti.' },
      { nombre: 'Prensa francesa', texto: 'Más cuerpo, para compartir en la mesa.' },
    ],
  },
  {
    id: 'frias', titulo: 'Frías', nota: 'Para el calor del sur de Orizaba.',
    items: [
      { nombre: 'Tónica de lichi con café', texto: 'Dulzor de lichi, burbuja de tónica y espresso.' },
      { nombre: 'Cold brew', texto: 'Extracción lenta en frío.' },
      { nombre: 'Frappés', texto: 'Todos los días, a cualquier hora.' },
      { nombre: 'Taro', texto: 'Cremoso y sin café, el favorito de quien no toma.', sello: 'Sin café' },
    ],
  },
  {
    id: 'comida', titulo: 'Comida', nota: 'Menú renovado en noviembre de 2026.',
    items: [
      { nombre: 'Baguette de la casa', texto: 'Nuestra estrella, en su versión mejorada.', sello: 'Favorito' },
      { nombre: 'Baguette de pavo', texto: 'Pavo, lechuga, pepino y cebolla, con papas.' },
      { nombre: 'Club sandwich', texto: 'Bien cargado, para quien llega con hambre.' },
      { nombre: 'Pambazo', texto: 'El tradicional, con bistec y queso.' },
      { nombre: 'Hamburguesa', texto: 'En pan brioche, con totopos al lado.', sello: 'Nuevo' },
      { nombre: 'Ensalada de pollo y arándano', texto: 'Pechuga asada, arándanos y queso de cabra.' },
      { nombre: 'Ensalada de fresa', texto: 'Fresa fresca, arándano, nuez y queso.' },
    ],
  },
  {
    id: 'dulce', titulo: 'Dulce', nota: 'Para acompañar o para empezar el día.',
    items: [
      { nombre: 'Tosta Roja', texto: 'Pan tostado con crema, frutos rojos y cacahuate.', sello: 'Nuevo' },
      { nombre: 'Bowl con fruta', texto: 'Fruta fresca, granola y arándanos.' },
      { nombre: 'Cheesecake con guayaba', texto: 'Recomendado por clientes en Google.' },
    ],
  },
];

export const talleres = [
  { id: 'BrewBar Inicial', titulo: 'BrewBar Inicial', cuando: 'Octubre 2026', texto: 'Primeros pasos en métodos de extracción, en manos de Edgar.', color: 'hoja', icono: 'ph:coffee' },
  { id: 'Barra de filtrados', titulo: 'Barra de filtrados libre', cuando: 'Viernes, entrada libre', texto: 'Bloques a las 10, 13 y 16 horas para experimentar y platicar.', color: 'cereza', icono: 'ph:drop' },
  { id: 'Taller de arte', titulo: 'Taller de arte', cuando: 'Diciembre 2026', texto: 'Pinta tu propia alcancía. Los materiales van incluidos.', color: 'carmesi', icono: 'ph:paint-brush' },
  { id: 'Fanzine', titulo: 'Fanzine', cuando: 'Abril 2026', texto: 'La canción que te hace sentir de todo, convertida en papel.', color: 'niebla', icono: 'ph:scissors' },
  { id: 'Brew & Love', titulo: 'Brew & Love', cuando: 'Febrero 2026', texto: 'Taller de barismo para dos, el 14 de febrero.', color: 'carmesi', icono: 'ph:heart' },
  { id: 'Calabaza floral', titulo: 'Calabaza floral', cuando: 'Noviembre 2025', texto: 'Arreglos de flores dentro de una calabaza, con bebida incluida.', color: 'cereza', icono: 'ph:flower' },
];

export const resenas = [
  { autor: 'Susana Castillo', texto: 'Un cafecito chiquito, con buena alternativa en postres (…), acogedor.' },
  { autor: 'Andrea Rosas', texto: '(…) ofrecen bebidas sin café que están deliciosas (recomiendo el taro).' },
  { autor: 'Ingrid Ocaña', texto: '¡Riquísimo todo! El cheesecake con guayaba delicioso.' },
];

export const faq = [
  { p: '¿Dónde está Café LARAT?', r: 'En Diagonal de Avenida 2, número 1, colonia Moctezuma, al sur de Orizaba, cerca del jardín botánico BIORI.' },
  { p: '¿Cuál es el horario?', r: 'De lunes a viernes de 7:00 a 21:00, sábado de 10:00 a 21:00 y domingo de 16:00 a 21:00.' },
  { p: '¿De dónde viene el café?', r: 'Es café de altura de Zongolica, Veracruz. Lo tostamos por muestras en la misma barra.' },
  { p: '¿Hay opciones para quien no toma café?', r: 'Sí. El taro es de las más recomendadas, y también hay comida, bowls y postres.' },
  { p: '¿Cuánto se gasta por persona?', r: 'Las personas que han opinado en Google reportan entre 1 y 100 pesos.' },
  { p: '¿Cómo me entero de los talleres?', r: 'Deja tu nombre en la página de talleres y te escribimos cuando abra la siguiente fecha. También se anuncian en Instagram.' },
];

export const h = (n: number) => `${n}:00`;
