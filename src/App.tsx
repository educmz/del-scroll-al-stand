import { pageHref, currentRoute } from './routing'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import AboutUs from './AboutUs'
import TitleRays from './TitleRays'
import SectionEyebrow from './SectionEyebrow'
import StandPlans from './StandPlans'
import Entrepreneurs from './Entrepreneurs'
import UpcomingFairs from './UpcomingFairs'
import { featuredFair, fairApplicationHref } from './fairCatalog'
import HomeFAQ from './HomeFAQ'
import { ArrowUpRight, CalendarDays, ChartNoAxesCombined, CirclePlay, Heart, Menu, Monitor, Quote, Store, UsersRound, X } from 'lucide-react'
import { FaFacebookF, FaInstagram, FaTiktok, FaWhatsapp } from 'react-icons/fa6'
import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import './App.css'

const baseUrl = import.meta.env.BASE_URL

const navigation = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Ferias', href: '#proximas-ferias' },
  { label: 'Emprendedores', href: '#emprendedores' },
  { label: 'Planes y precios', href: '#planes' },
  { label: 'Nosotros', href: '#sobre-nosotros' },
]

// Silueta trazada a partir de la referencia; mantiene el mismo perfil en cualquier tamaño.
const feriaBlobPath = `M 401 19
C 447 13, 503 34, 568 70
C 634 106, 680 159, 705 211
C 722 247, 729 289, 727 332
C 723 372, 705 417, 670 454
C 638 491, 600 508, 557 508
C 511 508, 473 487, 426 472
C 376 454, 334 451, 300 464
C 262 478, 218 507, 161 517
C 102 528, 60 517, 36 490
C 9 460, 13 415, 24 368
C 36 321, 49 288, 46 251
C 44 208, 31 171, 36 139
C 40 109, 64 82, 94 77
C 129 68, 174 78, 213 74
C 260 57, 312 21, 401 19 Z`


const benefits = [
  {
    title: 'Más visibilidad',
    description: 'Lleva tu marca del mundo digital a un público real',
    icon: ChartNoAxesCombined,
    tone: 'coral',
  },
  {
    title: 'Más clientes',
    description: 'Conecta, muestra y vende directamente en la feria',
    icon: UsersRound,
    tone: 'mint',
  },
  {
    title: 'Entorno temático',
    description: 'Ferias con temáticas atractivas que generan mayor interés y flujo de personas',
    icon: Store,
    tone: 'gold',
  },
  {
    title: 'Comunidad emprendedora',
    description: 'Forma parte de una red de marcas locales que se apoyan y crecen juntas',
    icon: Heart,
    tone: 'lavender',
  },
]

const steps = [
  {
    title: 'Postula',
    description: 'Completa el formulario con tu marca y propuesta',
    icon: Monitor,
  },
  {
    title: 'Te confirmamos',
    description: 'Revisamos tu postulación y te contamos los detalles',
    icon: CalendarDays,
  },
  {
    title: 'Prepara tu stand',
    description: 'Alista tus productos, tu marca y vive la experiencia',
    icon: Store,
  },
  {
    title: '¡Vende en la feria!',
    description: 'Conecta con nuevos clientes y haz crecer tu emprendimiento',
    icon: UsersRound,
  },
]

function SectionHeading({ children, eyebrow }: { children: string; eyebrow: string }) {
  return (
    <div className="section-heading-stack">
      <div className="title-eyebrow-group">
        <SectionEyebrow>{eyebrow}</SectionEyebrow>
        <div className="info-section-heading title-eyebrow-heading">
          <TitleRays side="left" />
          <h2>{children}</h2>
          <TitleRays side="right" />
        </div>
      </div>
    </div>
  )
}


const testimonials = [
  {
    name: 'Ana R.',
    handle: '@Anacreativa',
    quote: 'Fue la mejor experiencia para mi marca. Conocí clientes increíbles y mis ventas superaron mis expectativas',
    category: 'Diseño y papelería',
    image: 'testimonio-ana.webp',
  },
  {
    name: 'Diego M.',
    handle: '@saboresdiego',
    quote: 'La organización es espectacular, todo muy claro y el ambiente de la feria es súper bonito y familiar',
    category: 'Gastronomía',
    image: 'testimonio-diego.webp',
  },
  {
    name: 'Lucía P.',
    handle: '@luciamoda',
    quote: 'Me encantó la temática, la difusión y el apoyo del equipo. Definitivamente volveré a participar',
    category: 'Moda',
    image: 'testimonio-lucia.webp',
  },
  {
    name: 'Mariana',
    handle: '@mariiiz_c',
    quote: 'Fue emocionante ver cómo las personas se acercaban a conocer mi marca. Me llevé nuevas ideas, contactos y muchas ganas de seguir creciendo',
    category: 'Accesorios y regalos',
    image: 'testimonio-mariana.webp',
  },
  {
    name: 'Rodrigo',
    handle: '@rodrigoez',
    quote: 'Me sorprendió la buena energía entre emprendedores y el interés del público. Además de vender, pude conectar con personas que valoran lo que hago',
    category: 'Productos artesanales',
    image: 'testimonio-rodrigo.webp',
  },
]

/**
 * Cartel suspendido de una bisagra fija. La cubierta superior queda
 * inmóvil; solamente oscila el panel con un péndulo amortiguado.
 * Los ángulos son pequeños para que no aparezca su cara posterior.
 */
function HangingBrand() {
  const shouldReduceMotion = useReducedMotion()
  const pitch = useMotionValue(0)
  const signShadow = useTransform(pitch, (degrees) => {
    const depth = Math.min(Math.abs(degrees) / 14, 1)
    return `0 ${Math.round(9 + depth * 6)}px ${Math.round(18 + depth * 8)}px rgba(78, 37, 32, ${(0.14 + depth * 0.045).toFixed(3)})`
  })
  const pendulum = useRef({
    angle: -0.19,
    angularVelocity: 0,
    lastGust: 0,
    gustDirection: 1,
    pointerInside: false,
  })

  useEffect(() => {
    const state = pendulum.current
    state.angle = shouldReduceMotion ? 0 : -0.19
    state.angularVelocity = 0
    state.lastGust = 0
    state.gustDirection = 1
    pitch.set(state.angle * 180 / Math.PI)
  }, [shouldReduceMotion, pitch])

  useAnimationFrame((elapsed, delta) => {
    if (shouldReduceMotion) return

    const state = pendulum.current
    const dt = Math.min(delta / 1000, 0.032)

    if (!state.pointerInside && elapsed - state.lastGust > 6800) {
      state.angularVelocity += state.gustDirection * 0.5
      state.gustDirection *= -1
      state.lastGust = elapsed
    }

    // Gravedad y fricción: el letrero oscila desde el eje superior.
    const angularAcceleration = -13.5 * Math.sin(state.angle) - 1.05 * state.angularVelocity
    state.angularVelocity += angularAcceleration * dt
    state.angle += state.angularVelocity * dt

    // Tope físico suave: evita inclinaciones que descubran la parte trasera.
    const maxAngle = 0.23
    if (Math.abs(state.angle) > maxAngle) {
      state.angle = Math.sign(state.angle) * maxAngle
      state.angularVelocity *= -0.16
    }

    pitch.set(state.angle * 180 / Math.PI)
  })

  const nudge = () => {
    if (shouldReduceMotion) return
    const state = pendulum.current
    state.angularVelocity += state.angle > 0 ? -0.8 : 0.8
  }

  return (
    <div className="brand-hanger">
      <motion.a
        href={pageHref('#inicio')}
        className="brand brand-hanging-sign"
        aria-label="Del Scroll al Stand — Inicio"
        style={{ rotateX: pitch, boxShadow: signShadow }}
        onPointerEnter={() => {
          if (!pendulum.current.pointerInside) nudge()
          pendulum.current.pointerInside = true
        }}
        onPointerLeave={() => {
          pendulum.current.pointerInside = false
        }}
        onFocus={nudge}
      >
        <img
          src={`${baseUrl}images/logo.png`}
          alt="Del Scroll al Stand"
          className="brand-logo"
          onError={(event) => { event.currentTarget.style.visibility = 'hidden' }}
        />
      </motion.a>
    </div>
  )
}

function App() {
  const shouldReduceMotion = useReducedMotion()
  const [menuOpen, setMenuOpen] = useState(false)
  // Cada mitad del bucle debe superar el ancho de la pantalla para evitar huecos.
  const [testimonialRepeatCount, setTestimonialRepeatCount] = useState(
    () => Math.max(2, Math.ceil(window.innerWidth / 900) + 1),
  )
  const [currentHash, setCurrentHash] = useState(currentRoute)
  const [navPill, setNavPill] = useState<{ left: number; top: number; width: number; height: number } | null>(null)
  const navRef = useRef<HTMLElement | null>(null)
  const processGridRef = useRef<HTMLDivElement | null>(null)
  const processInView = useInView(processGridRef, { amount: 0.15 })
  const [activeProcessStep, setActiveProcessStep] = useState(0)
  const [processHovered, setProcessHovered] = useState(false)
  const [processFocused, setProcessFocused] = useState(false)
  const [hoveredProcessStep, setHoveredProcessStep] = useState<number | null>(null)
  const processPaused = processHovered || processFocused
  const illuminatedStep = processInView && !shouldReduceMotion
    ? (hoveredProcessStep ?? activeProcessStep)
    : null

  // La iluminación recorre los cuatro pasos visibles, con prioridad para
  // la tarjeta señalada. Se detiene mientras el usuario interactúa.
  useEffect(() => {
    if (!processInView || processPaused || shouldReduceMotion) return

    const cycle = window.setInterval(() => {
      setActiveProcessStep((current) => (current + 1) % steps.length)
    }, 3000)

    return () => window.clearInterval(cycle)
  }, [processInView, processPaused, shouldReduceMotion])

  useEffect(() => {
    const updateTestimonialRepeats = () => {
      setTestimonialRepeatCount(Math.max(2, Math.ceil(window.innerWidth / 900) + 1))
    }
    window.addEventListener('resize', updateTestimonialRepeats)
    return () => window.removeEventListener('resize', updateTestimonialRepeats)
  }, [])
  const isAbout = currentHash.startsWith('#sobre-nosotros')
  const isPlans = currentHash === '#planes' || currentHash === '#planes-de-stand' || currentHash === '#planes-postular'
  const isEntrepreneurs = currentHash === '#emprendedores'
  const fairSectionHashes = ['#feria-destacada', '#feria-detalles', '#que-encontraras', '#proximas-ediciones', '#ferias-anteriores']
  const isFairAnchor = fairSectionHashes.includes(currentHash)
  const isPastFairDetail = currentHash.startsWith('#feria/')
  const isFairs = currentHash === '#proximas-ferias' || isFairAnchor || isPastFairDetail
  const activeHref = isAbout ? '#sobre-nosotros' : isPlans ? '#planes' : isEntrepreneurs ? '#emprendedores' : isFairs ? '#proximas-ferias' : '#inicio'
  const participateHref = isPlans ? '#planes' : isFairs ? fairApplicationHref(featuredFair) : isEntrepreneurs ? '#planes-postular' : '#participar'

  // La píldora sigue únicamente a la sección seleccionada, no al hover.
  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return

    const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('.nav-link'))
    const updatePill = () => {
      const link = links.find((item) => item.getAttribute('href') === pageHref(activeHref))
      if (!link || link.offsetWidth === 0 || link.offsetHeight === 0) {
        setNavPill(null)
        return
      }

      const next = {
        left: link.offsetLeft,
        top: link.offsetTop,
        width: link.offsetWidth,
        height: link.offsetHeight,
      }
      setNavPill((previous) =>
        previous &&
        previous.left === next.left &&
        previous.top === next.top &&
        previous.width === next.width &&
        previous.height === next.height
          ? previous
          : next,
      )
    }

    updatePill()
    window.addEventListener('resize', updatePill)
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updatePill) : null
    if (observer) {
      observer.observe(nav)
      links.forEach((link) => observer.observe(link))
    }
    return () => {
      window.removeEventListener('resize', updatePill)
      observer?.disconnect()
    }
  }, [activeHref, menuOpen])

  useEffect(() => {
    const syncRoute = () => {
      setCurrentHash(currentRoute())
      setMenuOpen(false)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    const onHashChange = () => {
      setCurrentHash(currentRoute())
      setMenuOpen(false)
    }
    window.addEventListener('popstate', syncRoute)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  // Las URL siguen siendo enlaces reales para SEO y para abrir en otra pestaña.
  // En clics normales mantenemos el header montado para animar su indicador.
  function navigateTab(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const target = new URL(pageHref(href), window.location.origin)
    if (target.href !== window.location.href) {
      window.history.pushState(null, '', target.href)
    }
    setCurrentHash(href)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  useEffect(() => {
    const titles: Record<string, string> = {
      '#inicio': 'Ferias para emprendedores en Lima | Del Scroll al Stand',
      '#proximas-ferias': 'Próximas ferias en Lima | Del Scroll al Stand',
      '#emprendedores': 'Ferias para marcas y emprendedores | Del Scroll al Stand',
      '#planes': 'Planes de stands y postulación | Del Scroll al Stand',
      '#sobre-nosotros': 'Nuestra historia | Del Scroll al Stand',
    }
    const descriptions: Record<string, string> = {
      '#inicio': 'Descubre ferias temáticas en Lima, conecta con marcas locales y postula tu emprendimiento para vender tus productos en un stand.',
      '#proximas-ferias': 'Conoce las próximas ferias de Del Scroll al Stand, sus fechas, ubicaciones y oportunidades para visitantes y emprendedores locales.',
      '#emprendedores': 'Lleva tu emprendimiento del mundo digital al presencial. Descubre cómo participar, conectar con clientes y dar visibilidad a tu marca en Lima.',
      '#planes': 'Compara los planes de stands, descubre sus beneficios y completa tu postulación para participar en las ferias de Del Scroll al Stand.',
      '#sobre-nosotros': 'Conoce Del Scroll al Stand, una iniciativa que conecta emprendimientos locales con nuevas oportunidades a través de ferias temáticas en Lima.',
    }
    const images: Record<string, string> = {
      '#inicio': 'feria-portada.png',
      '#proximas-ferias': 'ferias-portada-nueva.jpg',
      '#emprendedores': 'emprendedores-portada.jpg',
      '#planes': 'planes-portada.jpg',
      '#sobre-nosotros': 'sobre-nosotros-portada.png',
    }
    const url = new URL(pageHref(activeHref), window.location.origin).href
    const image = new URL(baseUrl + 'images/' + images[activeHref], window.location.origin).href
    const title = titles[activeHref]
    const description = descriptions[activeHref]
    document.title = title
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
    for (const [selector, value] of [
      ['meta[name="description"]', description],
      ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', description],
      ['meta[property="og:url"]', url],
      ['meta[property="og:image"]', image],
      ['meta[name="twitter:title"]', title],
      ['meta[name="twitter:description"]', description],
      ['meta[name="twitter:image"]', image],
    ]) document.querySelector(selector)?.setAttribute('content', value)
    const structuredData = document.querySelector('script[type="application/ld+json"]')
    if (structuredData?.textContent) {
      try {
        const data = JSON.parse(structuredData.textContent)
        const page = data['@graph']?.find((entry: { '@type': string }) => entry['@type'] === 'WebPage')
        if (page) {
          Object.assign(page, { '@id': url, url, name: title, description })
          structuredData.textContent = JSON.stringify(data)
        }
      } catch { /* conservar el marcado original si no es válido */ }
    }
  }, [activeHref])

  useEffect(() => {
    if (currentHash === '#planes-postular') {
      window.requestAnimationFrame(() => {
        document.getElementById('stand-plans-form')?.scrollIntoView({ behavior: 'auto', block: 'start' })
      })
    } else if (isFairAnchor) {
      window.requestAnimationFrame(() => {
        document.getElementById(currentHash.slice(1))?.scrollIntoView({ behavior: 'auto', block: 'start' })
      })
    } else if (currentHash === '#preguntas-frecuentes' || currentHash === '#proximas-ferias-preguntas') {
      window.requestAnimationFrame(() => {
        document.getElementById('preguntas-frecuentes')?.scrollIntoView({ behavior: 'auto', block: 'start' })
      })
    } else if (currentHash === '#sobre-nosotros' || isPlans || isEntrepreneurs || isFairs) {
      window.scrollTo(0, 0)
    }
  }, [currentHash, isPlans, isEntrepreneurs, isFairs, isFairAnchor])

  return (
    <div id="inicio" className={`site ${isAbout ? 'site-about' : isPlans ? 'site-plans' : isEntrepreneurs ? 'site-entrepreneurs' : isFairs ? 'site-fairs' : ''}`}>
      <header className="topbar">
        <div className="topbar-content">
          <HangingBrand />

          <nav
            ref={navRef}
            id="mobile-navigation"
            className={`primary-nav ${menuOpen ? 'is-open' : ''}`}
            aria-label="Navegación principal"
          >
            {navPill && (
              <span
                className="nav-pill"
                aria-hidden="true"
                style={{
                  width: navPill.width,
                  height: navPill.height,
                  transform: `translate3d(${navPill.left}px, ${navPill.top}px, 0)`,
                }}
              />
            )}
            {navigation.map((item) => (
              <a
                key={item.label}
                href={pageHref(item.href)}
                className={`nav-link ${item.href === activeHref ? 'is-active' : ''}`}
                aria-current={item.href === activeHref ? 'page' : undefined}
                onClick={(event) => navigateTab(event, item.href)}
              >
                {item.label}
              </a>
            ))}
            <a
              className="mobile-participate"
              href={participateHref.startsWith('#') ? pageHref(participateHref) : participateHref}
              onClick={(event) => {
                setMenuOpen(false)
                if (isPlans) {
                  event.preventDefault()
                  document.getElementById('stand-plans-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
              }}
            >
              <CalendarDays aria-hidden="true" size={19} />
              Quiero participar
            </a>
          </nav>

          <a
            className="header-cta"
            href={participateHref.startsWith('#') ? pageHref(participateHref) : participateHref}
            onClick={(event) => {
              if (isPlans) {
                event.preventDefault()
                document.getElementById('stand-plans-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            }}
          >
            <CalendarDays aria-hidden="true" size={20} />
            Quiero participar
          </a>

          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-controls="mobile-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={27} /> : <Menu size={27} />}
          </button>
        </div>
      </header>

      {isAbout ? (
        <AboutUs />
      ) : isPlans ? (
        <StandPlans />
      ) : isEntrepreneurs ? (
        <Entrepreneurs />
      ) : isFairs ? (
        <UpcomingFairs selectedEditionId={isPastFairDetail ? currentHash.slice('#feria/'.length) : null} />
      ) : (
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-content">
            <div className="hero-copy">
              <div className="headline-art">
                <h1 id="hero-title" className="hero-title">
                  <img
                    className="hero-title-image"
                    src={`${baseUrl}images/titulo-portada.png`}
                    alt="Del Scroll al Stand"
                    onError={(event) => {
                      event.currentTarget.onerror = null
                      event.currentTarget.src = `${baseUrl}images/titulo-portada.svg`
                    }}
                  />
                </h1>
              </div>

              <div className="hero-message">
                <h2 className="hero-slogan">
                  Tu negocio sale del chat
                  <span className="hero-slogan-second">y entra al <em>mundo real</em></span>
                </h2>

                <p className="hero-description">
                  Conectamos tu marca con personas reales a través de ferias temáticas
                  llenas de encuentros, experiencias y nuevas oportunidades de venta.
                </p>

                <div className="hero-actions">
                  <a className="btn btn-primary" href={pageHref('#participar')}>
                    Participar en una feria
                    <ArrowUpRight aria-hidden="true" size={20} strokeWidth={2.4} />
                  </a>
                  <a className="btn btn-secondary" href={pageHref('#sobre-nosotros')}>
                    <CirclePlay aria-hidden="true" size={21} strokeWidth={2.1} />
                    Conoce el proyecto
                  </a>
                </div>
              </div>
            </div>

            <div className="hero-media">
              <div className="hero-photo-frame">
                <svg
                  className="hero-photo-svg"
                  viewBox="0 0 738 547"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label="Feria Del Scroll al Stand con emprendedores y visitantes"
                >
                  <defs>
                    <clipPath id="feria-photo-clip">
                      <path d={feriaBlobPath} />
                    </clipPath>
                  </defs>
                  <g className="hero-photo-depth">
                    <path d={feriaBlobPath} fill="white" />
                    <image
                      href={`${baseUrl}images/feria-portada.png`}
                      x="0"
                      y="0"
                      width="738"
                      height="547"
                      preserveAspectRatio="xMidYMid slice"
                      clipPath="url(#feria-photo-clip)"
                    />
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </section>

        <section className="benefits-and-process" aria-label="Beneficios y participación">
          <div className="benefits-heading">
            <SectionHeading eyebrow="TU MARCA MERECE MÁS">¿Por qué participar con nosotros?</SectionHeading>
            <p className="section-intro">
              Mucho más que un espacio para vender: nuevas conexiones, experiencias y oportunidades para crecer.
            </p>
          </div>

          <div className="benefits-grid" id="emprendedores">
            {benefits.map((benefit) => {
              const Icon = benefit.icon
              return (
                <article className="benefit-item" key={benefit.title}>
                  <div className={'benefit-icon benefit-icon-' + benefit.tone}>
                    <Icon
                      size={40}
                      strokeWidth={benefit.tone === 'mint' ? 2.6 : 2}
                      fill={benefit.tone === 'lavender' ? '#8b63cc' : 'none'}
                      stroke={benefit.tone === 'lavender' ? 'none' : 'currentColor'}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="benefit-text">
                    <h3>{benefit.title}</h3>
                    <p>{benefit.description}</p>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="process-heading" id="planes">
            <SectionHeading eyebrow="ASÍ DE FÁCIL ES EMPEZAR">¿Cómo funciona?</SectionHeading>
            <p className="section-intro">
              Te acompañamos desde el primer paso hasta el momento de encontrarte con tus clientes.
            </p>
          </div>

          <div className="process-background" id="participar">
            <div
              ref={processGridRef}
              className="process-grid"
              data-illumination-active={illuminatedStep !== null ? 'true' : undefined}
              onMouseEnter={() => setProcessHovered(true)}
              onMouseLeave={() => {
                setProcessHovered(false)
                setHoveredProcessStep(null)
              }}
              onFocusCapture={() => setProcessFocused(true)}
              onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setProcessFocused(false)
                  setHoveredProcessStep(null)
                }
              }}
            >
              {steps.map((step, index) => {
                const Icon = step.icon
                const isIlluminated = illuminatedStep === index
                return (
                  <motion.article
                    initial={false}
                    transition={{ y: { duration: 0.25, ease: 'easeOut' } }}
                    whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                    whileFocus={shouldReduceMotion ? undefined : { y: -5 }}
                    onMouseEnter={() => setHoveredProcessStep(index)}
                    onMouseLeave={() => setHoveredProcessStep(null)}
                    onFocus={() => setHoveredProcessStep(index)}
                    onBlur={() => setHoveredProcessStep(null)}
                    className="process-item"
                    data-active={isIlluminated ? 'true' : 'false'}
                    key={step.title}
                    tabIndex={0}
                  >
                    <span className="process-number">
                      PASO {String(index + 1).padStart(2, '0')}
                    </span>
                    <motion.div
                      className="process-icon"
                      initial={false}
                      animate={shouldReduceMotion ? undefined : {
                        scale: isIlluminated ? 1.1 : 1,
                        y: isIlluminated ? -3 : 0,
                      }}
                      transition={{ type: 'spring', stiffness: 180, damping: 19 }}
                    >
                      <Icon size={42} strokeWidth={2} aria-hidden="true" />
                    </motion.div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </motion.article>
                )
              })}
            </div>
          </div>
        </section>

        <section className="testimonials-section" id="testimonios" aria-label="Testimonios de emprendedores">
          <div className="testimonials-heading">
            <SectionHeading eyebrow="HISTORIAS QUE INSPIRAN">Lo que dicen nuestros emprendedores</SectionHeading>
            <p className="testimonials-subtitle">Historias que nos inspiran a seguir creciendo juntos. <span className="testimonials-disclaimer">Testimonios ilustrativos.</span></p>
          </div>
          <div
            className="testimonials-marquee"
            aria-label="Comentarios de emprendedores. El desplazamiento se pausa al pasar el cursor por encima."
          >
            <div
              className="testimonials-track"
              style={{ animationDuration: `${testimonialRepeatCount * 70}s` }}
            >
              {[0, 1].map((copyIndex) => (
                <div className="testimonials-set" key={copyIndex} aria-hidden={copyIndex === 1 ? true : undefined}>
                  {Array.from({ length: testimonialRepeatCount }, (_, repeatIndex) =>
                    testimonials.map((testimonial) => (
                    <article
                      className="testimonial-card"
                      key={`${repeatIndex}-${testimonial.name}`}
                      aria-hidden={copyIndex > 0 || repeatIndex > 0 ? true : undefined}
                      tabIndex={copyIndex === 0 && repeatIndex === 0 ? 0 : -1}
                    >
                      <div className="testimonial-card-top">
                        <div className="testimonial-person">
                          <img
                            className="testimonial-photo"
                            src={`${baseUrl}images/${testimonial.image}`}
                            alt={copyIndex === 0 && repeatIndex === 0 ? `Retrato de ${testimonial.name}` : ''}
                            width="78"
                            height="78"
                            loading="lazy"
                          />
                          <div className="testimonial-identity">
                            <p className="testimonial-author">{testimonial.name}</p>
                            {testimonial.handle && (
                              <span className="testimonial-handle">{testimonial.handle}</span>
                            )}
                          </div>
                        </div>
                        <Quote className="testimonial-quote-icon" aria-hidden="true" size={30} strokeWidth={1.6} />
                      </div>
                      <div className="testimonial-stars" aria-label="5 estrellas">★★★★★</div>
                      <blockquote>“{testimonial.quote}”</blockquote>
                      <div className="testimonial-card-bottom">
                        <span className="testimonial-category">{testimonial.category}</span>
                      </div>
                    </article>
                    )),
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="home-faq" id="preguntas-frecuentes" aria-label="Preguntas frecuentes">
          <div className="home-faq-heading">
            <SectionHeading eyebrow="RESOLVEMOS TUS DUDAS">Preguntas frecuentes</SectionHeading>
            <p className="home-faq-intro">Encuentra aquí las respuestas antes de vivir tu próxima feria con nosotros.</p>
          </div>
          <HomeFAQ />
        </section>

        <section className="join-banner" aria-labelledby="join-title">
          <div className="join-copy">
            <span className="join-kicker">EL PRÓXIMO PASO DE TU MARCA</span>
            <h2 id="join-title">¿Listo para llevar tu marca del scroll al stand?</h2>
            <p>Sé parte de nuestras próximas ferias y conecta con más personas en el mundo real.</p>
          </div>
          <a className="join-cta" href={pageHref('#planes-postular')}>
            <Store aria-hidden="true" size={25} strokeWidth={1.9} />
            <span>Quiero participar ahora</span>
            <ArrowUpRight className="join-cta-arrow" aria-hidden="true" size={19} strokeWidth={2.2} />
          </a>
        </section>
      </main>
      )}

      <footer className="site-footer">
        <svg className="footer-wave" viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 24 C220 46 475 48 700 31 S1180 0 1440 24 L1440 48 L0 48 Z" />
        </svg>
        <div className="footer-body">
        <div className="footer-content">
          <div className="footer-identity">
            <img
              className="footer-logo"
              src={`${baseUrl}images/logo.png`}
              alt="Del Scroll al Stand"
              loading="lazy"
            />
            <p><strong>Ferias temáticas y mercados temporales</strong> para emprendedores locales</p>
          </div>

          <nav className="footer-column" aria-label="Enlaces">
            <h3>Enlaces</h3>
            <a href={pageHref('#inicio')}>Inicio</a>
            <a href={pageHref('#proximas-ferias')}>Ferias</a>
            <a href={pageHref('#preguntas-frecuentes')}>Preguntas frecuentes</a>
            <a href={pageHref('#planes')}>Planes y precios</a>
            <a href={pageHref('#emprendedores')}>Emprendedores</a>
          </nav>

          <div className="footer-column footer-contact" aria-label="Contacto">
            <h3>Contacto</h3>
            <a href="tel:+51979841893">+51 979 841 893</a>
            <a href="mailto:delscrollalstand@gmail.com">delscrollalstand@gmail.com</a>
           </div>

          <nav className="footer-column" aria-label="Sobre nosotros">
            <h3>Sobre nosotros</h3>
            <a href={pageHref('#sobre-nosotros')}>Nuestra historia</a>
            <a href={pageHref('#planes-postular')}>Postula tu marca</a>
          </nav>

          <div className="footer-socials">
            <h3>Síguenos</h3>
            <div className="social-icons" aria-label="Redes sociales y WhatsApp">
              <span className="social-icon" role="img" aria-label="Instagram"><FaInstagram size={29} aria-hidden="true" /></span>
              <span className="social-icon" role="img" aria-label="Facebook"><FaFacebookF size={27} aria-hidden="true" /></span>
              <span className="social-icon" role="img" aria-label="TikTok"><FaTiktok size={27} aria-hidden="true" /></span>
              <a className="social-icon" href="https://wa.me/51979841893" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><FaWhatsapp size={29} aria-hidden="true" /></a>
            </div>
          </div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Del Scroll al Stand</span><span>Apoyamos el talento local.</span></div>
        </div>
      </footer>
    </div>
  )
}

export default App
