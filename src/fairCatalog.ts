/**
 * Datos públicos de Ferias. Los campos "example" son propuestas de diseño:
 * NO se deben tratar como horarios, accesos o eventos confirmados.
 * Reemplazar con información oficial antes de publicar la convocatoria.
 */
export type FairPhoto = {
  file?: string
  alt: string
  title: string
  note?: string
}

export type InvitedBrand = {
  name: string
  category: string
  logo?: string
  website?: string
}

export type Fair = {
  id: string
  name: string
  dates: string
  venue: string
  district: string
  address: string
  image: string
  schedule?: string
  scheduleIsExample?: boolean
  access?: string
  accessIsExample?: boolean
  description?: string
  photos?: FairPhoto[]
  invitedBrands?: InvitedBrand[]
  brandPhotos?: { file: string; alt: string }[]
  applicationsOpen?: boolean
}

export type PastEdition = {
  id: string
  name: string
  dates: string
  description: string
  venue: string
  district: string
  cover?: string
  photos: { file: string; alt: string }[]
  isSample?: boolean
}

export const featuredFair: Fair = {
  id: 'feria-navidena-2026',
  name: 'Feria Navideña 2026',
  dates: '12 y 13 de diciembre de 2026',
  venue: 'Parque Próceres de la Independencia',
  district: 'Jesús María, Lima',
  address: 'Parque Próceres de la Independencia, Jesús María, Lima, Perú',
  image: 'feria-navidad-banner.png',
  description: 'Mercado de regalos, emprendimientos y experiencias para celebrar la Navidad apoyando al talento local.',
  // Datos inventados solo para completar la maqueta. Deben confirmarse.
  schedule: '11:00 a. m. a 9:00 p. m.',
  scheduleIsExample: true,
  access: 'Ingreso libre',
  accessIsExample: true,
  photos: [
    { file: 'feria-ambiente-1.jpg', alt: 'Ambiente de una feria de emprendimientos', title: 'Ambiente de feria' },
    { file: 'feria-ambiente-2.jpg', title: 'Emprendedores y stands', alt: 'Emprendedores y stands' },
    { file: 'feria-ambiente-3.jpg', title: 'Regalos y productos', alt: 'Regalos y productos' },
  ],
  // Añadir marcas solo cuando confirmen su participación.
  invitedBrands: [],
  brandPhotos: [
    { file: 'feria-marca-1.jpg', alt: 'Emprendimiento gastronómico' },
    { file: 'feria-marca-2.jpg', alt: 'Emprendimiento de artesanía' },
    { file: 'feria-marca-3.jpg', alt: 'Emprendimiento de plantas' },
    { file: 'feria-marca-4.jpg', alt: 'Emprendimiento de calzado' },
  ],
  // applicationsOpen: true
}

/** Otras ferias anunciadas oficialmente, posteriores a la principal. */
export const upcomingFairs: Fair[] = [
  {
    id: 'feria-veraniega-2027',
    name: 'Feria Veraniega 2027',
    dates: '15 al 17 de enero de 2027',
    venue: '',
    district: '',
    address: '',
    image: 'feria-veraniega-2027.webp',
    description: 'Del 15 al 17 de enero, disfruta una feria al aire libre para descubrir moda, accesorios, regalos y propuestas gastronómicas de emprendimientos locales. Un encuentro lleno de color para celebrar el verano y apoyar marcas independientes.',
  },
  {
    id: 'san-valentin-fest-2027',
    name: 'San Valentín Fest',
    dates: '12 al 14 de febrero de 2027',
    venue: '',
    district: '',
    address: '',
    image: 'feria-san-valentin-2027.webp',
    description: 'Del 12 al 14 de febrero, encuentra regalos especiales y propuestas de emprendimientos locales para celebrar el amor y la amistad. Descubre detalles artesanales, moda y opciones para compartir en una feria con ambiente romántico.',
  },
]

/** Historial real: agregar tantas ferias como existan; no hay límite de tarjetas. */
export const pastEditions: PastEdition[] = []

/**
 * Muestras de interfaz cuando aún no hay ediciones pasadas registradas.
 * Cada tarjeta enlaza a una ficha DEMOSTRATIVA, no a un evento real.
 * Desaparecen automáticamente cuando se agregan entradas a pastEditions.
 */
export const samplePastEditions: PastEdition[] = [
  {
    id: 'ejemplo-feria-creativa',
    name: 'Feria Creativa',
    dates: 'Edición de ejemplo · sin fecha real',
    description: 'Ejemplo de ficha para mostrar cómo se organizarán las historias, fotografías y detalles de cada feria realizada.',
    venue: 'Lugar por completar',
    district: 'Lima',
    photos: [],
    isSample: true,
  },
  {
    id: 'ejemplo-mercado-de-sabores',
    name: 'Mercado de Sabores',
    dates: 'Edición de ejemplo · sin fecha real',
    description: 'Una maqueta de edición gastronómica para visualizar cómo se descubrirán los eventos anteriores.',
    venue: 'Lugar por completar',
    district: 'Lima',
    photos: [],
    isSample: true,
  },
  {
    id: 'ejemplo-feria-de-regalos',
    name: 'Feria de Regalos',
    dates: 'Edición de ejemplo · sin fecha real',
    description: 'Vista de muestra del catálogo histórico; los eventos reales se incorporarán con sus propios datos y fotografías.',
    venue: 'Lugar por completar',
    district: 'Lima',
    photos: [],
    isSample: true,
  },
]

export function getPastEditionById(id: string | null): PastEdition | undefined {
  if (!id) return undefined
  return [...pastEditions, ...(pastEditions.length ? [] : samplePastEditions)].find((edition) => edition.id === id)
}

export function getFairById(id: string | null): Fair | undefined {
  if (!id) return undefined
  return [featuredFair, ...upcomingFairs].find((fair) => fair.id === id)
}

export function fairApplicationStatus(fair: Fair): string {
  if (fair.applicationsOpen === true) return 'Convocatoria abierta'
  if (fair.applicationsOpen === false) return 'Convocatoria cerrada'
  return 'Convocatoria por confirmar'
}

export function fairApplicationHref(fair: Fair): string {
  return `${import.meta.env.BASE_URL}planes-y-precios/?feria=${encodeURIComponent(fair.id)}#planes-postular`
}
