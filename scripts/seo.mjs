import { readFile, writeFile, mkdir } from 'node:fs/promises'
const site = 'https://educmz.github.io/del-scroll-al-stand/'
const name = 'Del Scroll al Stand'
const pages = [
  ['', 'Ferias para emprendedores en Lima | Del Scroll al Stand', 'Descubre ferias temáticas en Lima, conecta con marcas locales y postula tu emprendimiento para vender tus productos en un stand.', 'feria-portada.png'],
  ['ferias/', 'Próximas ferias en Lima | Del Scroll al Stand', 'Conoce las próximas ferias de Del Scroll al Stand, sus fechas, ubicaciones y oportunidades para visitantes y emprendedores locales.', 'ferias-portada-nueva.jpg'],
  ['emprendedores/', 'Ferias para marcas y emprendedores | Del Scroll al Stand', 'Lleva tu emprendimiento del mundo digital al presencial. Descubre cómo participar, conectar con clientes y dar visibilidad a tu marca en Lima.', 'emprendedores-portada.jpg'],
  ['planes-y-precios/', 'Planes de stands y postulación | Del Scroll al Stand', 'Compara los planes de stands, descubre sus beneficios y completa tu postulación para participar en las ferias de Del Scroll al Stand.', 'planes-portada.jpg'],
  ['nosotros/', 'Nuestra historia | Del Scroll al Stand', 'Conoce Del Scroll al Stand, una iniciativa que conecta emprendimientos locales con nuevas oportunidades a través de ferias temáticas en Lima.', 'sobre-nosotros-portada.png'],
]
const esc = s => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const template = await readFile('dist/index.html', 'utf8')
for (const [path, title, description, image] of pages) {
  const url = site + path
  const organization = { '@type': 'Organization', '@id': site + '#organization', name, url: site, logo: site + 'images/logo.png', email: 'delscrollalstand@gmail.com', telephone: '+51 979 841 893', areaServed: 'Lima, Perú' }
  const data = { '@context': 'https://schema.org', '@graph': [organization, { '@type': 'WebSite', '@id': site + '#website', name, url: site, inLanguage: 'es-PE', publisher: { '@id': organization['@id'] } }, { '@type': 'WebPage', '@id': url, url, name: title, description, inLanguage: 'es-PE', isPartOf: { '@id': site + '#website' } }] }
  const tags = [
    '<link rel="canonical" href="' + url + '">',
    '<meta name="robots" content="index,follow,max-image-preview:large">',
    ...Object.entries({ 'og:type': 'website', 'og:site_name': name, 'og:locale': 'es_PE', 'og:title': title, 'og:description': description, 'og:url': url, 'og:image': site + 'images/' + image, 'og:image:alt': name }).map(([key,val]) => '<meta property="' + key + '" content="' + esc(val) + '">'),
    ...Object.entries({ 'twitter:card': 'summary_large_image', 'twitter:title': title, 'twitter:description': description, 'twitter:image': site + 'images/' + image }).map(([key,val]) => '<meta name="' + key + '" content="' + esc(val) + '">'),
    '<script type="application/ld+json">' + JSON.stringify(data).replaceAll('<', '\\u003c') + '</script>',
  ].join('\n    ')
  const html = template.replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(title) + '</title>').replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?\s*>/, '<meta name="description" content="' + esc(description) + '">').replace('</head>', '    ' + tags + '\n  </head>')
  await mkdir('dist/' + path, { recursive: true })
  await writeFile('dist/' + path + 'index.html', html)
}
await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + pages.map(([path]) => '  <url><loc>' + site + path + '</loc></url>').join('\n') + '\n</urlset>\n')
console.log('SEO: 5 páginas con metadatos y sitemap.xml generados.')
