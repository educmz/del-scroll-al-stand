const base = import.meta.env.BASE_URL
const pages: Record<string, string> = {
  '#inicio': '', '#proximas-ferias': 'ferias/', '#emprendedores': 'emprendedores/',
  '#planes': 'planes-y-precios/', '#planes-de-stand': 'planes-y-precios/',
  '#sobre-nosotros': 'nosotros/',
}
const fairAnchors = ['#feria-destacada', '#feria-detalles', '#que-encontraras', '#proximas-ediciones', '#ferias-anteriores']
const homeAnchors = ['#participar', '#preguntas-frecuentes', '#proximas-ferias-preguntas']
function isKnownRoute(hash: string) {
  return Object.hasOwn(pages, hash) || homeAnchors.includes(hash) || hash === '#planes-postular' || fairAnchors.includes(hash) || hash.startsWith('#feria/')
}
export function pageHref(hash: string): string {
  if (Object.hasOwn(pages, hash)) return base + pages[hash]
  if (hash === '#planes-postular') return base + 'planes-y-precios/' + hash
  if (fairAnchors.includes(hash) || hash.startsWith('#feria/')) return base + 'ferias/' + hash
  return base + hash
}
export function currentRoute(): string {
  const hash = window.location.hash
  if (isKnownRoute(hash)) return hash
  const path = window.location.pathname.slice(base.length).replace(/\/?index\.html$/, '').replace(/\/$/, '')
  return ({ ferias: '#proximas-ferias', emprendedores: '#emprendedores', 'planes-y-precios': '#planes', nosotros: '#sobre-nosotros' } as Record<string, string>)[path] || '#inicio'
}
// Compatibilidad con los enlaces compartidos antes de introducir rutas indexables.
export function migrateLegacyLink() {
  const hash = window.location.hash
  if (!isKnownRoute(hash)) return
  const target = new URL(pageHref(hash), window.location.origin)
  if (target.pathname !== window.location.pathname && target.pathname !== window.location.pathname.replace(/index\.html$/, '')) {
    target.search = window.location.search
    window.location.replace(target.href)
  }
}
