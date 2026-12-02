import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import {
  BadgeCheck, Check, ChevronDown, ChevronRight, ClipboardList,
  Megaphone, MessageCircle,
  Send, ShieldCheck, Store, Table2, UsersRound, Zap,
} from 'lucide-react'
import PageHero from './PageHero'
import TitleRays from './TitleRays'
import SectionEyebrow from './SectionEyebrow'
import './StandPlans.css'

const baseUrl = import.meta.env.BASE_URL

type PlanId = 'basico' | 'plus' | 'premium'

const plans: {
  id: PlanId
  name: string
  tagline: string
  price: number
  features: string[]
  photo: string
}[] = [
  {
    id: 'basico',
    name: 'Stand Básico',
    tagline: 'Ideal para emprendedores que se inician en ferias.',
    price: 149,
    features: ['Espacio en feria', 'Mesas y silla', 'Difusión en redes'],
    photo: 'stand-basico.jpg',
  },
  {
    id: 'plus',
    name: 'Stand Plus',
    tagline: 'Más visibilidad y presencia para tu marca.',
    price: 249,
    features: ['Espacio preferente', 'Mesas, sillas y señalética básica', 'Electricidad incluida', 'Difusión destacada en redes'],
    photo: 'stand-plus.jpg',
  },
  {
    id: 'premium',
    name: 'Stand Premium',
    tagline: 'Máxima exposición y una experiencia completa.',
    price: 399,
    features: ['Ubicación principal (alto tráfico)', 'Mobiliario y señalética personalizada', 'Electricidad incluida', 'Difusión top en redes y web', 'Asesoría de montaje'],
    photo: 'stand-premium.jpg',
  },
]

const comparisonRows = [
  { feature: 'Espacio en feria (stand)', values: ['✓', '✓', '✓'] },
  { feature: 'Ubicación preferente', values: ['—', '✓', '✓'] },
  { feature: 'Mesas y sillas', values: ['✓', '✓', '✓'] },
  { feature: 'Señalética básica (nombre del emprendimiento)', values: ['—', '✓', '✓ Personalizada'] },
  { feature: 'Electricidad (punto de energía)', values: ['—', '✓', '✓'] },
  { feature: 'Difusión en redes sociales', values: ['✓ Básica', '✓ Destacada', '✓ Top + web'] },
  { feature: 'Asesoría de montaje', values: ['—', '—', '✓'] },
]

const services = [
  { title: 'Mobiliario', text: 'Mesas, sillas y opciones de exhibición.', icon: Table2, tone: 'sun' },
  { title: 'Electricidad', text: 'Punto de energía seguro y habilitado.', icon: Zap, tone: 'sun' },
  { title: 'Seguridad', text: 'Feria organizada, con control y asistencia.', icon: ShieldCheck, tone: 'mint' },
  { title: 'Difusión', text: 'Promoción en nuestras redes y canales oficiales.', icon: Megaphone, tone: 'rose' },
]

const applicationSteps = [
  { title: 'Completa tu postulación', detail: 'Cuéntanos sobre tu emprendimiento.', icon: ClipboardList },
  { title: 'Revisión y selección', detail: 'Evaluamos tu propuesta según nuestros criterios.', icon: UsersRound },
  { title: 'Confirmación', detail: 'Te contactamos con los siguientes pasos y el plan asignado.', icon: MessageCircle },
]

function Heading({ children, eyebrow, id, description }: {
  children: string
  eyebrow: string
  id?: string
  description?: string
}) {
  return (
    <div className="plans-heading-block">
      <div className="title-eyebrow-group">
        <SectionEyebrow>{eyebrow}</SectionEyebrow>
        <div className="plans-section-heading title-eyebrow-heading">
          <TitleRays side="left" />
          <h2 id={id}>{children}</h2>
          <TitleRays side="right" />
        </div>
      </div>
      {description && <p className="plans-heading-description">{description}</p>}
    </div>
  )
}

function StandPhoto({ file, alt, className = '' }: { file: string; alt: string; className?: string }) {
  return (
    <img
      className={className}
      src={`${baseUrl}images/${file}`}
      alt={alt}
      loading="lazy"
      onError={(event) => {
        event.currentTarget.onerror = null
        event.currentTarget.src = `${baseUrl}images/feria-portada.png`
      }}
    />
  )
}

function JumpToForm({ children, className = '', plan }: { children: ReactNode; className?: string; plan?: PlanId }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        if (plan) {
          window.dispatchEvent(new CustomEvent<PlanId>('stand-plan-choice', { detail: plan }))
        }
        document.getElementById('stand-plans-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }}
    >
      {children}
    </button>
  )
}

const applicationEndpoint = import.meta.env.VITE_APPLICATION_API_URL || 'https://script.google.com/macros/s/AKfycbxcjVtIKr_xbpZ9zqNVrGWvh7C6q5HXyJWe_ThaxtUgRE2lCF6in4kweFCxVgL4UVKE/exec'

const applicationFairs = [
  { id: 'feria-navidena-2026', name: 'Feria Navideña 2026: 12 y 13 de diciembre' },
  { id: 'feria-veraniega-2027', name: 'Feria Veraniega 2027: 15 al 17 de enero' },
  { id: 'san-valentin-fest-2027', name: 'San Valentin Fest: 12 al 14 de febrero' },
]

const formPlanNames: Record<PlanId, string> = {
  basico: 'Stand básico',
  plus: 'Stand Plus',
  premium: 'Stand Premium',
}
const emptyApplication = { business: '', fullName: '', whatsapp: '', email: '', description: '' }

function ApplicationForm() {
  const [selectedPlan, setSelectedPlan] = useState<PlanId | ''>('')
  const [selectedFairId, setSelectedFairId] = useState(() => {
    const requestedId = new URLSearchParams(window.location.search).get('feria')
    return applicationFairs.find(fair => fair.id === requestedId)?.id || ''
  })
  const [feedback, setFeedback] = useState('')
  const [application, setApplication] = useState(emptyApplication)
  const [submitting, setSubmitting] = useState(false)
  const [website, setWebsite] = useState('')
  const [uncertain, setUncertain] = useState(false)

  useEffect(() => {
    const onPlanChoice = (event: Event) => {
      if (submitting || uncertain) return
      setSelectedPlan((event as CustomEvent<PlanId>).detail)
      setFeedback('')
    }
    window.addEventListener('stand-plan-choice', onPlanChoice)
    return () => window.removeEventListener('stand-plan-choice', onPlanChoice)
  }, [submitting, uncertain])

  const choosePlan = (plan: PlanId | '') => {
    setSelectedPlan(plan)
    setFeedback('')
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting || uncertain) return
    const feria = applicationFairs.find(fair => fair.id === selectedFairId)?.name
    if (!feria || website) {
      setFeedback('Comprueba los datos de tu postulación.')
      return
    }
    const payload = {
      feria,
      ...Object.fromEntries(Object.entries(application).map(([key, value]) => [key, value.trim()])),
      plan: selectedPlan ? formPlanNames[selectedPlan] : 'Aun no lo tengo definido',
    }
    if (Object.values(payload).some(value => !value)) {
      setFeedback('Completa los campos obligatorios.')
      return
    }
    setSubmitting(true)
    setFeedback('')
    try {
      const response = await fetch(applicationEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify(payload),
        credentials: 'omit',
        redirect: 'follow',
      })
      if (!response.ok) throw new Error('Respuesta no verificable')
      const result = await response.json()
      if (result.ok === false) {
        setFeedback('No se pudo registrar tu postulación. Comprueba los datos e inténtalo de nuevo.')
        return
      }
      if (result.ok !== true || !result.id) throw new Error('Registro no verificable')
      setFeedback('¡Tu postulación ha sido registrada! Nuestro equipo revisará tu propuesta.')
      setApplication(emptyApplication)
      setSelectedFairId('')
      setSelectedPlan('')
    } catch {
      setUncertain(true)
      setFeedback('No pudimos confirmar el registro. Es posible que tu postulación haya llegado. Contacta con nuestro equipo antes de volver a enviarla para evitar duplicados.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form id="stand-plans-form" className="plans-application-form" onSubmit={onSubmit} aria-busy={submitting}>
      <div className="plans-application-heading">
        <span className="plans-form-icon"><ClipboardList size={25} aria-hidden="true" /></span>
        <div><h3>Formulario de postulación</h3><p>Completa tus datos y da el primer paso para participar.</p></div>
      </div>
      <div className="plans-form-section-title">Datos de participación</div>
      <label>
        <span className="plans-field-label">Feria de interés <b aria-hidden="true">*</b></span>
        <span className="plans-select-wrap">
          <select
            required
            disabled={submitting || uncertain}
            value={selectedFairId}
            onChange={(event) => {
              setSelectedFairId(event.target.value)
              setFeedback('')
            }}
          >
            <option value="">Selecciona una feria</option>
            {applicationFairs.map((fair) => (
              <option key={fair.id} value={fair.id}>{fair.name}</option>
            ))}
          </select>
          <ChevronDown size={17} aria-hidden="true" />
        </span>
      </label>
      <div className="plans-form-section-title">Datos de tu emprendimiento</div>
      <label>
        <span className="plans-field-label">Nombre del emprendimiento <b aria-hidden="true">*</b></span>
        <input value={application.business} onChange={(event) => setApplication({ ...application, business: event.target.value })} required maxLength={100} placeholder="Nombre de tu marca" />
      </label>
      <label>
        <span className="plans-field-label">Tu nombre completo <b aria-hidden="true">*</b></span>
        <input value={application.fullName} onChange={(event) => setApplication({ ...application, fullName: event.target.value })} required maxLength={120} placeholder="Nombres y apellidos" autoComplete="name" />
      </label>
      <div className="plans-input-grid">
        <label>
          <span className="plans-field-label">WhatsApp <b aria-hidden="true">*</b></span>
          <input value={application.whatsapp} onChange={(event) => setApplication({ ...application, whatsapp: event.target.value })} required type="tel" inputMode="tel" pattern="[+0-9 \\(\\)\\-]{7,20}" placeholder="+51 987 654 321" autoComplete="tel" />
        </label>
        <label>
          <span className="plans-field-label">Correo electrónico <b aria-hidden="true">*</b></span>
          <input value={application.email} onChange={(event) => setApplication({ ...application, email: event.target.value })} required type="email" maxLength={254} placeholder="tuemail@ejemplo.com" autoComplete="email" />
        </label>
      </div>
      <label>
        <span className="plans-field-label">Cuéntanos sobre tu emprendimiento <b aria-hidden="true">*</b></span>
        <textarea value={application.description} onChange={(event) => setApplication({ ...application, description: event.target.value })} rows={3} maxLength={1000} required placeholder="¿Qué productos o servicios ofreces? ¿Cuál es tu propuesta de valor?" />
      </label>
      <div className="plans-form-section-title">Tu stand</div>
      <label>
        Plan de stand de interés
        <span className="plans-select-wrap">
          <select
            disabled={submitting || uncertain}
            value={selectedPlan}
            onChange={(event) => choosePlan(event.target.value as PlanId | '')}
          >
            <option value="">Aún no lo tengo definido</option>
            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>{plan.name} — S/ {plan.price}</option>
            ))}
          </select>
          <ChevronDown size={17} aria-hidden="true" />
        </span>
      </label>
      <div hidden aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.target.value)} /></label></div>
      <button type="submit" className="plans-submit" disabled={submitting || uncertain}>{submitting ? <span className="plans-submit-spinner" aria-hidden="true" /> : <Send size={17} aria-hidden="true" />} {submitting ? 'Enviando postulación…' : 'Enviar postulación'}</button>
      <p className="plans-form-note"><ShieldCheck size={15} aria-hidden="true" /> Usaremos tus datos para gestionar tu postulación.</p>
      {feedback && <p className={'plans-form-feedback' + (feedback.startsWith('¡Tu postulación') ? ' plans-form-feedback--success' : '')} role="status">{feedback}</p>}
    </form>
  )
}

export default function StandPlans() {
  return (
    <main className="stand-plans-page" id="stand-plans-page">
      <PageHero
        id="plans-main-title"
        variant="plans"
        eyebrow="ENCUENTRA TU ESPACIO"
        compactTitle
        hideDecorations
        title={<><span>Planes y</span><em>precios</em></>}
        description="Encuentra el espacio ideal para tu marca y elige cómo participar en nuestras ferias."
        imageFile="planes-portada.jpg"
        imageAlt="Emprendedores revisando los planes y la distribución de stands de la feria"
        actions={
          <>
            <JumpToForm className="page-hero__button page-hero__button--primary">Postula tu marca</JumpToForm>
            <button
              type="button"
              className="page-hero__button page-hero__button--secondary"
              onClick={() => document.getElementById('plans-comparison-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            >
              Comparar planes
            </button>
          </>
        }
      />

      <section className="plans-catalog" aria-labelledby="plans-catalog-title">
        <Heading
          eyebrow="ELIGE TU ESPACIO IDEAL"
          id="plans-catalog-title"
          description="Tres opciones pensadas para que tu marca crezca y se conecte con nuevos clientes."
        >Conoce nuestros planes</Heading>
        <div className="plans-card-grid">
          {plans.map((plan) => (
            <article className={`plans-card plans-card-${plan.id}`} key={plan.id}>
              {plan.id === 'plus' && <span className="plans-most-popular"><BadgeCheck size={15} aria-hidden="true" /> Más elegido</span>}
              <header className="plans-card-header">
                <span className="plans-card-icon"><Store size={38} strokeWidth={1.9} aria-hidden="true" /></span>
                <div><h3>{plan.name}</h3><p>{plan.tagline}</p></div>
              </header>
              <div className="plans-card-content">
                <StandPhoto file={plan.photo} alt={`Ejemplo visual de ${plan.name}`} className="plans-card-photo" />
                <ul>
                  {plan.features.map((feature) => <li key={feature}><Check size={17} strokeWidth={3} aria-hidden="true" />{feature}</li>)}
                </ul>
              </div>
              <JumpToForm className="plans-price" plan={plan.id}>S/ {plan.price} <span>por feria</span></JumpToForm>
            </article>
          ))}
        </div>
      </section>

      <section className="plans-compare" aria-labelledby="plans-comparison-title">
        <div className="plans-compare-intro">
          <div className="title-eyebrow-group">
            <SectionEyebrow>ENCUENTRA TU MEJOR OPCIÓN</SectionEyebrow>
            <div className="plans-accent-heading title-eyebrow-heading">
              <TitleRays side="left" />
              <h2 id="plans-comparison-title">Comparativa<br />de planes</h2>
              <TitleRays side="right" />
            </div>
          </div>
          <p>Elige fácilmente el plan que mejor se adapte a tus objetivos.</p>
        </div>
        <div className="plans-table-scroll">
          <table className="plans-table">
            <thead><tr><th scope="col">¿Qué incluye?</th><th scope="col">Básico</th><th scope="col">Plus</th><th scope="col">Premium</th></tr></thead>
            <tbody>
              {comparisonRows.map((row) => (
                <tr key={row.feature}>
                  <th scope="row">{row.feature}</th>
                  {row.values.map((value, index) => (
                    <td key={index} className={value === '—' ? 'plans-no' : 'plans-yes'}>
                      <span className="plans-cell-content">
                        {value.startsWith('✓') ? (
                          <>
                            <Check size={18} strokeWidth={3} aria-hidden="true" />
                            {value.slice(1).trim() && <span className="plans-cell-note">{value.slice(1).trim()}</span>}
                          </>
                        ) : value}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="plans-services" aria-labelledby="plans-services-title">
        <div className="plans-services-heading-block">
          <div className="title-eyebrow-group">
            <SectionEyebrow>TODO PARA HACERTE BRILLAR</SectionEyebrow>
            <div className="plans-accent-heading title-eyebrow-heading">
              <TitleRays side="left" />
              <h2 id="plans-services-title">Servicios que<br />potencian tu stand</h2>
              <TitleRays side="right" />
            </div>
          </div>
        </div>
        <div className="plans-services-grid">
          {services.map(({ title, text, icon: Icon, tone }) => (
            <article className="plans-service" key={title}>
              <span className={`plans-service-icon tone-${tone}`}><Icon size={31} strokeWidth={1.8} aria-hidden="true" /></span>
              <div><h3>{title}</h3><p>{text}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="plans-application" aria-labelledby="plans-apply-title">
        <header className="plans-apply-heading">
          <div className="title-eyebrow-group">
            <SectionEyebrow>EL PRIMER PASO ES AQUÍ</SectionEyebrow>
            <div className="plans-accent-heading title-eyebrow-heading">
              <TitleRays side="left" />
              <h2 id="plans-apply-title">Postula como expositor</h2>
              <TitleRays side="right" />
            </div>
          </div>
          <p className="plans-apply-intro">Es muy fácil. Completa el formulario y nuestro equipo revisará tu propuesta.</p>
        </header>
        <div className="plans-apply-layout">
          <div className="plans-apply-info">
            <ol className="plans-apply-steps">
              {applicationSteps.map(({ title, detail, icon: Icon }, index) => (
                <li key={title}>
                  <span className="plans-step-icon"><Icon size={28} strokeWidth={2} aria-hidden="true" /></span>
                  <span className="plans-step-number">{index + 1}</span>
                  <div><h3>{title}</h3><p>{detail}</p></div>
                  {index !== 2 && <ChevronRight className="plans-step-arrow" size={20} aria-hidden="true" />}
                </li>
              ))}
            </ol>
            <aside className="plans-apply-right">
              <div className="plans-selection-card">
                <BadgeCheck size={44} strokeWidth={1.8} aria-hidden="true" />
                <div>
                  <div className="title-eyebrow-group">
                    <SectionEyebrow>SELECCIÓN DE MARCAS</SectionEyebrow>
                    <h3>¿Cómo elegimos a los expositores?</h3>
                  </div>
                  <p>Buscamos emprendimientos auténticos, con productos o servicios de calidad, propuestas de valor claras y alineados con el espíritu de nuestras ferias: diversidad, creatividad, comunidad y experiencia positiva para los visitantes.</p>
                  <ul>
                    <li><Check size={15} /> Originalidad y calidad de la propuesta.</li>
                    <li><Check size={15} /> Alineación con la temática de la feria.</li>
                    <li><Check size={15} /> Variedad para ofrecer una experiencia diversa.</li>
                    <li><Check size={15} /> Compromiso y buena disposición para la feria.</li>
                  </ul>
                </div>
              </div>
            </aside>
          </div>
          <ApplicationForm />
        </div>
      </section>

    </main>
  )
}
