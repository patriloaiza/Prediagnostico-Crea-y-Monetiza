import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ClipboardList, RotateCcw, Sparkles, Target, Eye, Layers3, AlertCircle, ShieldCheck } from 'lucide-react'
import { questions } from './data/questions'
import { calculateResult, pillarInfo } from './engine'
import type { Answers, AssessmentContext, PillarId } from './types'

const optionLabel = (questionId: string, answerId: string) =>
  questions.find(q => q.id === questionId)?.options.find(o => o.id === answerId)?.label ?? ''

const contextLabels: Record<string, string> = {
  services: 'Servicios individuales o consultoría',
  programs: 'Programas, talleres o cursos',
  digital_products: 'Productos o recursos digitales',
  combined: 'Combinación de servicios y productos',
  none: 'Aún no comercializo una oferta',
  other: 'Otro modelo',
  occasional: 'Clientes esporádicos o irregulares',
  recurring: 'Clientes de manera recurrente',
  demand_limited: 'Tengo demanda, pero mi capacidad es limitada',
  transition: 'Estoy en transición o redefiniendo mi actividad',
  professional_knowledge: 'Mi proyecto parte de mi conocimiento y experiencia profesional',
  developing: 'Estoy definiendo cómo convertir mi experiencia en una propuesta concreta',
  outside_scope: 'Mi proyecto no parte de conocimiento o experiencia profesional',
  collaborative: 'Consultoría estratégica: trabajamos juntos y yo o mi equipo implementa',
  p5_implementation: 'Implementación de los activos digitales prediseñados del Pilar 5',
  full_service: 'Quiero que la consultora haga toda la estrategia y toda la ejecución',
  ongoing_operations: 'Necesito tareas operativas internas de manera continua o indefinida',
  course: 'Busco un curso, capacitación o programa de formación',
  unsure: 'Todavía no tengo claro qué tipo de acompañamiento necesito',
  project_fee: 'Estoy dispuesto/a a contratar un proyecto con alcance y honorarios definidos',
  commission_only: 'Busco pagar exclusivamente con comisiones o según resultados',
  realistic: 'Busco estrategia y orientación, sin garantías de resultados comerciales',
  guaranteed_results: 'Necesito garantías de ventas, ingresos, seguidores o viralidad',
  compatible: 'No; mi actividad no pertenece a esos ámbitos',
  restricted: 'Sí; mi actividad está relacionada con alguno de esos ámbitos',
  open: 'Tengo disposición para explorar el uso de IA',
  cautious: 'Me genera dudas o temor, pero podría explorarla gradualmente',
  refuses: 'No deseo utilizar IA en mi proceso',
  ready: 'Estoy dispuesto/a a tomar decisiones, entregar insumos y ejecutar tareas',
  limited: 'Tengo disposición, pero mi tiempo o capacidad son limitados',
  unwilling: 'No puedo comprometerme con las tareas ni con la ejecución',
  allocated: 'Tengo presupuesto para contratar un proyecto',
  no_budget: 'Actualmente no cuento con presupuesto para invertir',
  on_camera: 'Estoy dispuesto/a a aparecer en cámara',
  alternatives_only: 'Prefiero formatos en los que no tenga que aparecer en cámara',
  no_public_visibility: 'No deseo hacer visible públicamente mi marca o experiencia',
}
const contextLabel = (value?: string) => value ? contextLabels[value] ?? value : 'No especificado'

function App() {
  const [answers, setAnswers] = useState<Answers>({})
  const [step, setStep] = useState(-2)
  const [showResults, setShowResults] = useState(false)
  const [context, setContext] = useState({
    name: '', profession: '', audience: '', businessModel: '', clientSituation: '', brand: '', role: '',
    expertiseBase: '' as AssessmentContext['expertiseBase'] | '',
    serviceExpectation: '' as AssessmentContext['serviceExpectation'] | '',
    paymentModel: '' as AssessmentContext['paymentModel'] | '',
    outcomeExpectation: '' as AssessmentContext['outcomeExpectation'] | '',
    sectorFit: '' as AssessmentContext['sectorFit'] | '',
    aiReadiness: '',
    implementationCommitment: '',
    budgetReadiness: '',
    visibilityPreference: '',
  })
  const [contextError, setContextError] = useState('')
  const bookingUrl = (import.meta as any).env?.VITE_BOOKING_URL ?? ''
  const result = useMemo(() => calculateResult(questions, answers, {
    businessModel: context.businessModel,
    clientSituation: context.clientSituation,
    expertiseBase: context.expertiseBase,
    serviceExpectation: context.serviceExpectation,
    paymentModel: context.paymentModel,
    outcomeExpectation: context.outcomeExpectation,
    sectorFit: context.sectorFit,
    aiReadiness: context.aiReadiness,
    implementationCommitment: context.implementationCommitment,
    budgetReadiness: context.budgetReadiness,
    visibilityPreference: context.visibilityPreference,
  }), [answers, context.businessModel, context.clientSituation, context.expertiseBase, context.serviceExpectation, context.paymentModel, context.outcomeExpectation, context.sectorFit, context.aiReadiness, context.implementationCommitment, context.budgetReadiness, context.visibilityPreference])
  const answeredCount = Object.keys(answers).length
  const current = questions[step]
  const selected = current ? answers[current.id] : undefined
  const primary = result.primary
  const secondary = result.secondary

  const choose = (optionId: string) => setAnswers(prev => ({ ...prev, [current.id]: optionId }))
  const next = () => {
    if (!selected) return
    if (step === questions.length - 1) setShowResults(true)
    else setStep(s => s + 1)
  }
  const restart = () => {
    setAnswers({})
    setStep(-2)
    setShowResults(false)
  }

  const hasRecentClients = ['few', 'some', 'many'].includes(answers.Q4 ?? '')
  const hasContextClientMismatch = result.notes.some(note => note.code === 'CONTEXT_CLIENTS_MISMATCH')
  const confirmedPayingClients = hasRecentClients && !hasContextClientMismatch
  const profile = hasContextClientMismatch
    ? 'Situación comercial por confirmar antes de definir tu etapa actual'
    : answers.Q1 === 'consolidated' && confirmedPayingClients
    ? 'Profesional con actividad consolidada en etapa de evolución'
    : answers.Q1 === 'time' && confirmedPayingClients
      ? 'Profesional con actividad comercial cuya entrega depende en gran medida de su tiempo'
      : answers.Q1 === 'transition'
        ? 'Profesional en transición o exploración de una nueva dirección'
        : !hasRecentClients
          ? 'Profesional con experiencia que está estructurando o validando su actividad comercial'
          : answers.Q1 === 'experience'
            ? 'Profesional con experiencia por estructurar en una oferta'
            : 'Situación profesional por profundizar'

  const evidence = primary ? questions
    .filter(q => ['Q2','Q3','Q4','Q5','Q6','Q7','Q8','Q9','Q11','Q12'].includes(q.id))
    .map(q => ({ question: q, option: q.options.find(o => o.id === answers[q.id]) }))
    .filter(item => item.option && item.option.affinity[primary] >= 4)
    .slice(0, 4) : []

  const findings = [
    { title: 'Oferta y modelo', text: answers.Q2 ? optionLabel('Q2', answers.Q2) : 'Información pendiente', active: !!answers.Q2 },
    { title: 'Validación comercial', text: answers.Q4 ? optionLabel('Q4', answers.Q4) : 'Información pendiente', active: !!answers.Q4 },
    { title: 'Visibilidad y comunicación', text: answers.Q5 ? optionLabel('Q5', answers.Q5) : 'Información pendiente', active: !!answers.Q5 },
    { title: 'Capacidad y operación', text: answers.Q7 ? optionLabel('Q7', answers.Q7) : 'Información pendiente', active: !!answers.Q7 },
    { title: 'Método y activos', text: answers.Q8 ? optionLabel('Q8', answers.Q8) : 'Información pendiente', active: !!answers.Q8 },
    { title: 'Organización de procesos', text: answers.Q9 ? optionLabel('Q9', answers.Q9) : 'Información pendiente', active: !!answers.Q9 },
  ]

  const rationale: Record<PillarId, string> = {
    P1: 'Las respuestas apuntan a que conviene ordenar primero la base del negocio: qué ofreces, a quién ayudas, qué valor entregas, cómo estructuras tus precios y cómo se contrata tu servicio. Sin esa claridad, otras acciones pueden quedar desconectadas.',
    P2: 'La principal oportunidad está en hacer visible y comprensible tu trayectoria. El trabajo debe ayudar a expresar tu diferencial, fortalecer tu posicionamiento y conectar tu experiencia con una percepción clara de autoridad.',
    P3: 'La oferta tiene una base suficientemente definida para trabajar la comunicación. La prioridad es organizar un sistema de contenido con intención, consistencia y conexión con las oportunidades que deseas generar.',
    P4: 'Tus respuestas muestran señales de una actividad en marcha que necesita decisiones de evolución. La jornada permite analizar el modelo actual, identificar dependencias, decidir prioridades y construir una hoja de ruta. No incluye implementación ni seguimiento.',
    P5: 'La necesidad identificada apunta a infraestructura digital. El ecosistema prediseñado puede conectar los activos y procesos definidos mediante web, funnel, automatizaciones, WhatsApp, email y CRM. Antes de confirmar, se valida el encaje del alcance y los insumos disponibles.',
  }

  const firstAction: Record<PillarId, string> = {
    P1: 'Clarificar la oferta principal, su transformación, alcance, diferenciación, precio y proceso de contratación.',
    P2: 'Definir el posicionamiento, los atributos de autoridad y los mensajes que hacen reconocible tu experiencia.',
    P3: 'Diseñar los pilares editoriales, los formatos, la frecuencia sostenible y el recorrido del contenido hacia una conversación comercial.',
    P4: 'Preparar la información del negocio y las decisiones que necesitas resolver para aprovechar la jornada estratégica de 8 horas.',
    P5: 'Confirmar que el objetivo y los procesos encajan con la solución prediseñada; después reunir textos, imágenes, datos y accesos necesarios.',
  }

  const psychologicalInsight: Record<PillarId, { pattern: string; reframe: string; reflection: string }> = {
    P1: {
      pattern: 'Cuando hay muchas ideas, experiencia acumulada y dificultad para explicar con precisión qué se ofrece, puede aparecer una sensación de dispersión. A veces se intenta resolverla haciendo más cosas, cambiando el mensaje o bajando el precio, sin haber definido todavía una propuesta central.',
      reframe: 'Esto no significa que te falte conocimiento o capacidad. Puede significar que todavía necesitas convertir lo que sabes en una oferta concreta que otras personas puedan comprender, valorar y contratar.',
      reflection: '¿Qué cambiaría si dejaras de intentar ofrecerlo todo y eligieras una transformación principal que puedas explicar con seguridad?'
    },
    P2: {
      pattern: 'Es posible tener una trayectoria sólida y, aun así, sentir que las personas que no te conocen no alcanzan a percibir lo que te diferencia. En ese escenario, la experiencia existe, pero no siempre se traduce en señales visibles de autoridad.',
      reframe: 'No necesitas convertirte en alguien distinto ni exponerte de una manera que no te represente. Necesitas hacer comprensible el valor de tu recorrido y mostrar pruebas relevantes de tu criterio y experiencia.',
      reflection: '¿Qué parte de tu experiencia das por obvia, pero una persona que todavía no te conoce necesitaría ver para confiar en tu trabajo?'
    },
    P3: {
      pattern: 'Cuando sabes qué haces, pero comunicarlo de forma constante se vuelve difícil, el problema no siempre es falta de disciplina. Puede faltar una estructura que conecte tus ideas con las preguntas reales de tu audiencia y con la oferta que deseas dar a conocer.',
      reframe: 'No necesitas publicar por publicar ni estar presente en todas las plataformas. Necesitas un sistema sostenible que convierta tu conocimiento en mensajes útiles y conectados con una intención.',
      reflection: '¿Qué conversación importante con tus clientes podrías empezar a liderar si tu contenido tuviera una dirección clara?'
    },
    P4: {
      pattern: 'Cuando una actividad profesional depende demasiado de tu presencia, es posible que el crecimiento se perciba al mismo tiempo como oportunidad y como amenaza de sobrecarga. Seguir haciendo más de lo mismo puede aumentar el esfuerzo sin resolver la dependencia.',
      reframe: 'La siguiente etapa quizá no consista en trabajar más horas, sino en tomar decisiones sobre el modelo, las prioridades y la forma en que se organiza el valor que entregas.',
      reflection: 'Si tu negocio creciera durante los próximos meses, ¿qué parte de la forma actual de trabajar dejaría de ser sostenible?'
    },
    P5: {
      pattern: 'Cuando se siente que faltan herramientas, automatizaciones o plataformas, puede aparecer la tentación de sumar tecnología para recuperar el control. Pero una herramienta por sí sola no resuelve un proceso que todavía no está definido.',
      reframe: 'La tecnología debe quitar fricción a un recorrido que ya tiene sentido. No necesitas más complejidad: necesitas una infraestructura coherente con el objetivo y con la experiencia que quieres ofrecer.',
      reflection: '¿Qué proceso concreto te gustaría que funcionara con menos intervención manual y qué tendría que estar claro antes de automatizarlo?'
    }
  }

  const behavioralInsights = (() => {
    const items: { title: string; observation: string; possiblePattern: string; reframe: string; action: string }[] = []
    if (answers.Q3 === 'price') items.push({
      title: 'Dificultad para comunicar tus honorarios',
      observation: 'Has señalado que dudas al comunicar tus precios, los justificas o recurres a descuentos.',
      possiblePattern: 'La conversación sobre el precio podría convertirse en una búsqueda de aprobación, en lugar de una explicación clara del alcance y el valor. Es una hipótesis para explorar, no una conclusión sobre tu autoestima.',
      reframe: 'Comunicar un precio con claridad no exige convencer a todo el mundo. Exige comprender qué transformación ofreces, qué incluye tu trabajo y para quién tiene sentido.',
      action: 'Antes de modificar tus precios, define el resultado, el alcance, los límites y los criterios de tu oferta.'
    })
    if (answers.Q12 === 'ideas' || answers.Q13 === 'direction') items.push({
      title: 'Dispersión ante demasiadas posibilidades',
      observation: 'Tus respuestas indican que tienes varias ideas o alternativas y te cuesta elegir una dirección.',
      possiblePattern: 'Explorar opciones puede dar sensación de avance y protegerte de tomar una decisión que cierre otras posibilidades. El costo aparece cuando la exploración se prolonga y ninguna alternativa llega a probarse.',
      reframe: 'Elegir una prioridad no significa renunciar para siempre a tus otras capacidades. Significa crear un orden para convertir una de ellas en un resultado concreto.',
      action: 'Selecciona una audiencia, un problema prioritario y una oferta inicial para validar antes de abrir nuevas líneas.'
    })
    if (answers.Q13 === 'training') items.push({
      title: 'Aprendizaje que aún no se convierte en acción',
      observation: 'Has invertido en formación, pero reconoces que no siempre se convirtió en una estrategia aplicada.',
      possiblePattern: 'Seguir aprendiendo puede ser útil, aunque también puede aplazar decisiones más expuestas: elegir una oferta, presentarla, recibir retroalimentación y ajustar.',
      reframe: 'Tu siguiente avance quizá no dependa de saber más, sino de aplicar deliberadamente lo que ya has aprendido.',
      action: 'Elige un aprendizaje que ya tienes y conviértelo en una oferta, una conversación con clientes o un activo concreto.'
    })
    if (answers.Q5 === 'unclear' || answers.Q5 === 'private' || answers.Q12 === 'visibility') items.push({
      title: 'Experiencia poco visible para quienes todavía no te conocen',
      observation: 'Tu trayectoria parece tener más presencia en tu círculo cercano que en una propuesta pública fácil de reconocer.',
      possiblePattern: 'Cuando no hay un mensaje claro o no se encuentra una forma cómoda de mostrarse, la experiencia puede permanecer dentro de relaciones conocidas y recomendaciones.',
      reframe: 'Hacer visible tu experiencia no significa convertirte en influencer. Significa facilitar que las personas adecuadas comprendan qué sabes resolver y por qué confiar en tu criterio.',
      action: 'Prepara una explicación sencilla de a quién ayudas, qué problema abordas y qué experiencia respalda tu enfoque.'
    })
    if (answers.Q6 === 'rare' || answers.Q6 === 'occasional' || answers.Q6 === 'no_leads' || answers.Q12 === 'consistency') items.push({
      title: 'Comunicación sin un sistema sostenible',
      observation: 'Has indicado que publicas poco, de manera irregular o sin atraer conversaciones relevantes.',
      possiblePattern: 'Cuando cada publicación requiere empezar desde cero, la comunicación depende de la motivación del momento y compite con otras responsabilidades.',
      reframe: 'La constancia no tiene que depender de exigirte más. Puede apoyarse en una estructura que reutilice tus conocimientos y responda a preguntas reales de tu audiencia.',
      action: 'Define tres temas recurrentes conectados con tu oferta y una frecuencia que puedas mantener.'
    })
    if (answers.Q1 === 'time' || answers.Q7 === 'overload' || answers.Q12 === 'time') items.push({
      title: 'Dependencia de tu tiempo y energía',
      observation: 'Tus respuestas muestran que una parte importante de la entrega y los ingresos depende de tu intervención directa.',
      possiblePattern: 'La responsabilidad por mantener la calidad puede llevarte a conservar tareas y decisiones que solo tú realizas, incluso cuando algunas podrían organizarse o documentarse.',
      reframe: 'Crecer no necesariamente significa atender más personas. Puede significar revisar qué valor debe seguir dependiendo de ti y qué procesos necesitan otra estructura.',
      action: 'Identifica una tarea repetitiva que consuma tiempo y documenta cómo se realiza antes de pensar en delegarla o automatizarla.'
    })
    if (answers.Q7 === 'tools' || answers.Q12 === 'systems' || answers.Q13 === 'tools') items.push({
      title: 'Tecnología antes de ordenar el proceso',
      observation: 'Has señalado dificultades con herramientas, automatizaciones o procesos digitales.',
      possiblePattern: 'Cuando los pasos de una experiencia comercial no están definidos, incorporar herramientas puede aumentar la complejidad en lugar de reducirla.',
      reframe: 'La tecnología es más útil cuando sirve a un proceso claro y a una necesidad concreta.',
      action: 'Dibuja el recorrido desde el primer contacto hasta la entrega del servicio e identifica el punto específico que necesita apoyo.'
    })
    return items.slice(0, 3)
  })()

  const coreProblem = primary === 'P1'
    ? 'La oferta y el modelo comercial todavía necesitan estructura para que tu experiencia se convierta en una propuesta clara y contratable.'
    : primary === 'P2'
      ? 'Tu trayectoria y tu diferencial todavía no son suficientemente visibles o comprensibles para las personas que no te conocen.'
      : primary === 'P3'
        ? 'Tu comunicación necesita un sistema que conecte el conocimiento que compartes con tu oferta y con oportunidades reales.'
        : primary === 'P4'
          ? 'Tu actividad está en marcha, pero la forma actual de operar puede limitar su evolución y aumentar tu dependencia del tiempo.'
          : 'Hay una necesidad de infraestructura digital que debe responder a un proceso y objetivo comercial concretos.'

  const impactIfUnchanged: Record<PillarId, string> = {
    P1: 'Si esta base sigue sin definirse, puedes continuar invirtiendo esfuerzo en comunicación, herramientas o nuevas ideas sin que todas esas acciones conduzcan a una oferta fácil de comprender y contratar.',
    P2: 'Si tu diferencial permanece poco visible, las personas que no te conocen pueden tener dificultades para reconocer por qué tu experiencia es relevante para su situación.',
    P3: 'Si la comunicación continúa dependiendo de impulsos aislados, puede ser difícil sostener conversaciones con las personas adecuadas y conectar el contenido con tu propuesta.',
    P4: 'Si la operación continúa dependiendo de tu intervención en casi todo, aumentar la demanda puede traducirse en más carga personal en lugar de una evolución sostenible.',
    P5: 'Si los procesos digitales siguen desconectados, puedes mantener tareas manuales y fricciones que dificultan una experiencia ordenada para ti y para tus clientes.'
  }
  const declaredPriority = answers.Q10 ? optionLabel('Q10', answers.Q10) : ''
  const priorityDiffers = !!answers.Q10 && ((answers.Q10 === 'p1' && primary !== 'P1') || (answers.Q10 === 'p2' && primary !== 'P2') || (answers.Q10 === 'p3' && primary !== 'P3') || (answers.Q10 === 'p4' && primary !== 'P4') || (answers.Q10 === 'p5' && primary !== 'P5'))

  const notFirst = primary === 'P1'
    ? 'No comenzar invirtiendo en más contenido, publicidad o automatizaciones antes de aclarar la oferta y el proceso comercial.'
    : primary === 'P2'
      ? 'No aumentar el volumen de publicaciones sin antes hacer reconocible tu diferencial y tu posicionamiento.'
      : primary === 'P3'
        ? 'No producir contenido de forma aislada ni publicar por obligación: primero debe existir un sistema conectado con la oferta.'
        : primary === 'P4'
          ? 'No añadir herramientas o automatizaciones antes de decidir qué debe cambiar en el modelo y en la operación.'
          : 'No contratar herramientas por separado ni empezar una implementación sin validar el alcance, los responsables y los insumos.'

  if (showResults && primary) {
    return <main className="shell">
      <header className="topbar"><div className="brand-mark">PL</div><div><strong>PATRICIA LOAIZA <span className="brand-divider">|</span> CREA Y MONETIZA®</strong><span>Prediagnóstico estratégico</span></div></header>
      <section className="results">
        <div className="eyebrow"><Sparkles size={15}/> TU LECTURA ESTRATÉGICA</div>
        <h1>{context.name ? context.name + ', esto es lo que tus respuestas nos permiten comprender.' : 'Esto es lo que tus respuestas nos permiten comprender.'}</h1>
        <p className="lead">No es una etiqueta ni una evaluación de tu capacidad. Es una lectura inicial para reconocer dónde estás, qué necesita atención y cuál podría ser el primer paso.</p>

        <section className="profile-panel">
          <span className="section-label">TU MOMENTO PROFESIONAL</span>
          <h2>{profile}</h2>
          <p>Esta lectura combina tu etapa actual, la situación de tu oferta, la actividad comercial, tu comunicación y la forma en que organizas tu conocimiento.</p>
        </section>

        <section className="context-summary">
          <span className="section-label">CONTEXTO QUE NOS COMPARTISTE</span>
          <div className="context-summary-grid">
            <div><strong>Profesión</strong><p>{context.profession}</p></div>
            <div><strong>A quién ayudas</strong><p>{context.audience}</p></div>
            {context.businessModel && <div><strong>Modelo comercial</strong><p>{contextLabel(context.businessModel)}</p></div>}
            <div><strong>Situación con clientes</strong><p>{contextLabel(context.clientSituation)}</p></div>
            <div><strong>Base del proyecto</strong><p>{contextLabel(context.expertiseBase)}</p></div>
            <div><strong>Tipo de acompañamiento</strong><p>{contextLabel(context.serviceExpectation)}</p></div>
            <div><strong>Modalidad de pago</strong><p>{contextLabel(context.paymentModel)}</p></div>
            <div><strong>Expectativas de resultados</strong><p>{contextLabel(context.outcomeExpectation)}</p></div>
            <div><strong>Ámbito de actividad</strong><p>{contextLabel(context.sectorFit)}</p></div>
            <div><strong>Disposición frente a IA</strong><p>{contextLabel(context.aiReadiness)}</p></div>
            <div><strong>Compromiso de ejecución</strong><p>{contextLabel(context.implementationCommitment)}</p></div>
            <div><strong>Disponibilidad de inversión</strong><p>{contextLabel(context.budgetReadiness)}</p></div>
            <div><strong>Preferencia de visibilidad</strong><p>{contextLabel(context.visibilityPreference)}</p></div>
            {context.brand && <div><strong>Marca / empresa</strong><p>{context.brand}</p></div>}
            {context.role && <div><strong>Rol</strong><p>{context.role}</p></div>}
          </div>
        </section>

        <section className={'fit-panel fit-' + result.fit.status}>
          <span className="section-label">ENCAJE CON LA CONSULTORÍA CREA Y MONETIZA</span>
          <h2>{result.fit.status === 'clear' ? 'Encaje claro' : result.fit.status === 'conditional' ? 'Encaje condicionado: falta validar algunos puntos' : 'No encaja con las condiciones actuales de la consultoría'}</h2>
          <p>{result.fit.status === 'clear'
            ? 'Tus respuestas muestran compatibilidad con el tipo de consultoría, la forma de trabajo y los límites del servicio. La sesión individual permitirá confirmar el alcance concreto.'
            : result.fit.status === 'conditional'
              ? 'Hay una posible correspondencia, pero todavía no debemos confirmar una propuesta ni dar por hecho que el servicio es adecuado.'
              : 'Una o más condiciones que has declarado están fuera del alcance o de las reglas de trabajo de esta consultoría. Por eso no se recomienda avanzar a una propuesta comercial.'}</p>
          {result.fit.blockers.length > 0 && <div className="fit-reasons"><strong>Condiciones incompatibles detectadas</strong><ul>{result.fit.blockers.map(item => <li key={item}>{item}</li>)}</ul></div>}
          {result.fit.pending.length > 0 && <div className="fit-reasons"><strong>Aspectos que debemos confirmar</strong><ul>{result.fit.pending.map(item => <li key={item}>{item}</li>)}</ul></div>}
        </section>

        <section className="analysis-section core-problem">
          <div className="section-title"><Target size={18}/><div><span className="section-label">EL OBSTÁCULO CENTRAL</span><h2>Qué está limitando tu siguiente etapa</h2></div></div>
          <p className="core-problem-text">{coreProblem}</p>
          <p className="muted">Esta conclusión se formula a partir de tus respuestas y debe contrastarse con tu contexto real. No define tu capacidad ni tu potencial.</p>
        </section>

        <div className="recommendation">
          <div className="recommendation-label">{result.fit.status === 'no_fit' ? 'MAYOR AFINIDAD DETECTADA · NO ES UNA PROPUESTA' : result.fit.status === 'conditional' ? 'PRIORIDAD PRELIMINAR · SUJETA A VALIDACIÓN' : 'PRIORIDAD RECOMENDADA'}</div>
          <div className="pillar-number">{primary}</div>
          <h2>{pillarInfo[primary].name}</h2>
          <p>{rationale[primary]}</p>
          <div className="recommendation-action"><Target size={17}/><span><strong>Primer foco de trabajo</strong>{firstAction[primary]}</span></div>
        </div>

        <section className="analysis-section consequence-panel">
          <div className="section-title"><AlertCircle size={18}/><div><span className="section-label">SI TODO SIGUE IGUAL</span><h2>El costo de no atender esta prioridad</h2></div></div>
          <p className="core-problem-text">{impactIfUnchanged[primary]}</p>
        </section>
        {priorityDiffers && <section className="analysis-section priority-contrast">
          <div className="section-title"><Eye size={18}/><div><span className="section-label">DESEO Y NECESIDAD</span><h2>Lo que quieres resolver y lo que conviene revisar primero</h2></div></div>
          <p><strong>Tu prioridad declarada:</strong> {declaredPriority}</p>
          <p><strong>Lo que muestran las demás respuestas:</strong> Antes de abordar esa prioridad, los datos apuntan a trabajar {pillarInfo[primary].name.toLowerCase()}.</p>
          <p className="muted">No significa que tu prioridad esté equivocada. Puede ser una meta válida que necesita una base previa. Lo confirmaremos en la sesión de claridad.</p>
        </section>}

        <section className="analysis-section psych-section">
          <div className="section-title"><Sparkles size={18}/><div><span className="section-label">LECTURA PSICOLÓGICA Y CONDUCTUAL</span><h2>Patrones que conviene observar</h2></div></div>
          <p className="psych-intro">No buscamos etiquetarte ni atribuirte motivos que no has expresado. Estas observaciones conectan tus respuestas con posibles patrones de decisión y comportamiento que puedes revisar.</p>
          {behavioralInsights.length ? <div className="behavioral-list">{behavioralInsights.map((item, index) => <article className="behavioral-card" key={item.title}>
            <span className="behavioral-index">0{index + 1}</span><h3>{item.title}</h3>
            <p><strong>Lo que muestran tus respuestas</strong>{item.observation}</p>
            <p><strong>Un patrón posible para explorar</strong>{item.possiblePattern}</p>
            <p><strong>Una nueva perspectiva</strong>{item.reframe}</p>
            <div className="behavioral-action"><strong>Acción inicial sugerida</strong>{item.action}</div>
          </article>)}</div> : <div className="reflection-question"><strong>Una pregunta para reflexionar</strong><p>{psychologicalInsight[primary].reflection}</p></div>}
          <p className="psych-disclaimer">Esta lectura es educativa y orientativa. No constituye evaluación psicológica ni diagnóstico clínico. Las hipótesis deben conversarse y no sustituyen la comprensión de tu historia y contexto.</p>
        </section>

        <section className="analysis-section">
          <div className="section-title"><Eye size={18}/><div><span className="section-label">LO QUE OBSERVAMOS</span><h2>Hallazgos de tu situación</h2></div></div>
          <div className="finding-grid">
            {findings.filter(f => f.active).map(f => <article className="finding" key={f.title}><strong>{f.title}</strong><p>{f.text}</p></article>)}
          </div>
        </section>

        <section className="analysis-section">
          <div className="section-title"><ShieldCheck size={18}/><div><span className="section-label">RESPUESTAS QUE SUSTENTAN LA LECTURA</span><h2>Evidencias principales</h2></div></div>
          {evidence.length ? <div className="evidence-list">{evidence.map(({question,option}) => <article className="evidence-item" key={question.id}><span>{question.id}</span><div><strong>{question.title}</strong><p>{option?.label}</p></div></article>)}</div> : <p className="muted">No hay suficientes respuestas específicas para destacar evidencias concluyentes. Conviene profundizar en el diagnóstico individual.</p>}
        </section>

        {result.notes.length > 0 && <section className="analysis-section caution">
          <div className="section-title"><AlertCircle size={18}/><div><span className="section-label">PUNTOS POR CONFIRMAR</span><h2>Aspectos que requieren conversación</h2></div></div>
          {result.notes.map(note => <p className={'note note-' + note.severity} key={note.code}><strong>{note.code.replace(/_/g, ' ')}</strong>{note.message}</p>)}
        </section>}

        <section className="analysis-section">
          <div className="section-title"><Layers3 size={18}/><div><span className="section-label">SECUENCIA POSIBLE</span><h2>Qué podría venir después</h2></div></div>
          {secondary ? <div className="next-step"><span className="next-code">{secondary}</span><div><h3>{pillarInfo[secondary].name}</h3><p>Podría abordarse después de trabajar la prioridad inicial y comprobar que esta siguiente necesidad sigue siendo relevante. No es una contratación automática.</p></div></div> : <p className="muted">Con la información actual no recomendamos fijar un segundo pilar. Primero conviene avanzar y confirmar qué necesidad aparece después.</p>}
        </section>

        <section className="analysis-section">
          <div className="section-title"><Target size={18}/><div><span className="section-label">ORDEN DE PRIORIDADES</span><h2>Qué no conviene hacer primero</h2></div></div>
          <p className="not-first">{notFirst}</p>
        </section>

        <section className="score-card">
          <div className="section-heading"><div><span className="section-label">COMPARACIÓN DE AFINIDAD</span><h2>Lectura de los cinco pilares</h2></div><span className={'confidence confidence-' + result.confidence}>Confianza {result.confidence}</span></div>
          {result.scores.map(item => <div className="score-row" key={item.pillar}>
            <div className="score-name"><span>{item.pillar} · {pillarInfo[item.pillar].name}<small>Apoyo directo: {item.directScore}/100</small></span><strong>{item.score}</strong></div>
            <div className="track"><div className="fill" style={{ width: item.score + '%' }}/></div>
          </div>)}
          <p className="fine-print">Los valores representan afinidad relativa según las respuestas y no una probabilidad de éxito, una calificación personal ni una promesa de resultados.</p>
        </section>

        <section className="clarity-cta">
          <span className="section-label">TU SIGUIENTE PASO</span>
          <h2>{result.fit.status === 'no_fit' ? 'Esta consultoría no es la solución adecuada para lo que estás buscando.' : 'No tienes que resolverlo todo por tu cuenta.'}</h2>
          {result.fit.status === 'no_fit'
            ? <p>Con la información declarada no recomendamos agendar una sesión comercial ni preparar una propuesta. La lectura del pilar se conserva únicamente como referencia de la necesidad que parece tener mayor afinidad con tus respuestas.</p>
            : <><p>{result.fit.status === 'conditional'
              ? 'La sesión de claridad servirá para revisar los puntos pendientes y comprobar si existe un alcance que podamos atender. No implica aceptar el proyecto.'
              : 'En una sesión de claridad revisaremos el alcance concreto, confirmaremos la prioridad y definiremos si corresponde avanzar a un diagnóstico individual.'}</p>
              <ul><li>Comprenderemos el principal obstáculo que necesitas resolver.</li><li>Revisaremos si la recomendación corresponde a tu realidad y a las condiciones del servicio.</li><li>Definiremos si existe un siguiente paso adecuado, sin compromiso de contratación.</li></ul>
              {bookingUrl ? <a className="button primary booking-button" href={bookingUrl} target="_blank" rel="noreferrer">SOLICITAR SESIÓN DE CLARIDAD <ArrowRight size={17}/></a> : <div className="booking-pending">El enlace de agenda se habilitará cuando conectemos tu calendario. En esta versión de prueba no se realizan reservas.</div>}
              <p className="cta-reassurance">Conversación de orientación, sin compromiso de contratación.</p></>}
        </section>
        <section className="closing">
          <h2>Una primera lectura para tomar mejores decisiones.</h2>
          <p>La recomendación es orientativa. En el diagnóstico individual confirmaremos el contexto, resolveremos contradicciones y validaremos el orden de trabajo. No implica contratar un servicio.</p>
          <div className="result-actions"><button className="button secondary" onClick={restart}><RotateCcw size={16}/> Volver a empezar</button><button className="button primary" onClick={() => window.print()}>Guardar / imprimir resultado</button></div>
        </section>
      </section>
      <footer>PATRICIA LOAIZA · CREA Y MONETIZA® · Tu experiencia. Tu método. Tu legado.</footer>
    </main>
  }

  return <main className="shell">
    <header className="topbar"><div className="brand-mark">PL</div><div><strong>PATRICIA LOAIZA <span className="brand-divider">|</span> CREA Y MONETIZA®</strong><span>Prediagnóstico estratégico</span></div></header>
    {step === -2 ? <section className="intro">
      <div className="eyebrow"><Sparkles size={15}/> CREA Y MONETIZA® · PREDIAGNÓSTICO ESTRATÉGICO</div>
      <h1>Tu experiencia tiene un valor que quizá todavía no estás aprovechando.</h1>
      <p className="lead">Tener experiencia y saber convertirla en una propuesta profesional visible, estructurada y comercializable son dos cosas diferentes. Este ejercicio te ayudará a comprender qué puede estar frenando tu siguiente etapa y qué conviene resolver primero.</p>
      <div className="intro-points">
        <div><span className="point-icon"><ClipboardList size={20}/></span><div><strong>14 preguntas para comprender tu momento</strong><p>Además de tu contexto profesional, comercial y de encaje con la consultoría.</p></div></div>
        <div><span className="point-icon"><Sparkles size={20}/></span><div><strong>Una lectura psicológica y estratégica</strong><p>Reconoceremos posibles patrones, barreras y oportunidades sin etiquetarte.</p></div></div>
        <div><span className="point-icon"><Check size={20}/></span><div><strong>Una ruta de solución priorizada</strong><p>Comprenderás qué trabajar primero y qué puede venir después.</p></div></div>
      </div>
      <div className="privacy-note">Versión de prueba: tus respuestas se procesan en esta sesión del navegador. No se envían a GHL, no se envían correos y no se guardan en un servidor.</div>
      <button className="button primary start" onClick={() => setStep(-1)}>Comenzar mi reflexión <ArrowRight size={17}/></button>
    </section> : step === -1 ? <section className="context-form">
      <div className="question-kicker">PASO INICIAL · CONTEXTO PROFESIONAL Y COMERCIAL</div>
      <h1>Antes de comenzar, cuéntanos un poco sobre tu actividad.</h1>
      <p className="question-prompt">Estas respuestas nos ayudan a interpretar tu situación real y no solo tus percepciones.</p>
      <div className="context-grid">
        <label>Nombre completo<input value={context.name} onChange={e=>setContext(v=>({...v,name:e.target.value}))} placeholder="Tu nombre"/></label>
        <label>Profesión o área de conocimiento<input value={context.profession} onChange={e=>setContext(v=>({...v,profession:e.target.value}))} placeholder="Ej. Psicología, consultoría, medicina"/></label>
        <label>¿A quién ayudas y con qué?<textarea value={context.audience} onChange={e=>setContext(v=>({...v,audience:e.target.value}))} placeholder="Describe brevemente a quién ayudas y qué situación resuelves."/></label>
        <label>¿Cómo comercializas actualmente tu conocimiento o servicios?<select value={context.businessModel} onChange={e=>setContext(v=>({...v,businessModel:e.target.value}))}><option value="">Selecciona una opción</option><option value="services">Servicios individuales o consultoría</option><option value="programs">Programas, talleres o cursos</option><option value="digital_products">Productos o recursos digitales</option><option value="combined">Combinación de servicios y productos</option><option value="none">Aún no comercializo una oferta</option><option value="other">Otro modelo</option></select></label>
        <label>¿Cómo describirías tu situación actual con clientes de pago?<select value={context.clientSituation} onChange={e=>setContext(v=>({...v,clientSituation:e.target.value}))}><option value="">Selecciona una opción</option><option value="none">Aún no tengo clientes de pago</option><option value="occasional">Clientes esporádicos o irregulares</option><option value="recurring">Clientes de manera recurrente</option><option value="demand_limited">Tengo demanda, pero mi capacidad es limitada</option><option value="transition">Estoy en transición o redefiniendo mi actividad</option></select></label>
        <label>¿Qué deseas convertir en una oferta o negocio?<select value={context.expertiseBase} onChange={e=>setContext(v=>({...v,expertiseBase:e.target.value}))}><option value="">Selecciona una opción</option><option value="professional_knowledge">Mi conocimiento y experiencia profesional</option><option value="developing">Estoy definiendo cómo convertir mi experiencia en una propuesta concreta</option><option value="outside_scope">Un proyecto que no parte de conocimiento o experiencia profesional</option></select></label>
        <label>¿Qué tipo de acompañamiento estás buscando?<select value={context.serviceExpectation} onChange={e=>setContext(v=>({...v,serviceExpectation:e.target.value}))}><option value="">Selecciona una opción</option><option value="collaborative">Consultoría estratégica: trabajamos juntos y yo o mi equipo implementa</option><option value="p5_implementation">Implementación de activos digitales prediseñados del Pilar 5</option><option value="full_service">Quiero que la consultora haga toda la estrategia y toda la ejecución</option><option value="ongoing_operations">Necesito tareas operativas internas de manera continua o indefinida</option><option value="course">Busco un curso, capacitación o programa de formación</option><option value="unsure">Todavía no tengo claro qué tipo de acompañamiento necesito</option></select></label>
        <label>¿Cómo estás considerando pagar el proyecto?<select value={context.paymentModel} onChange={e=>setContext(v=>({...v,paymentModel:e.target.value}))}><option value="">Selecciona una opción</option><option value="project_fee">Estoy dispuesto/a a contratar un proyecto con alcance y honorarios definidos</option><option value="commission_only">Busco pagar exclusivamente con comisiones o según resultados</option><option value="unsure">Todavía no lo he definido</option></select></label>
        <label>¿Qué esperas de los resultados de la consultoría?<select value={context.outcomeExpectation} onChange={e=>setContext(v=>({...v,outcomeExpectation:e.target.value}))}><option value="">Selecciona una opción</option><option value="realistic">Busco estrategia y orientación, sin garantías de resultados comerciales</option><option value="guaranteed_results">Necesito garantías de ventas, ingresos, seguidores o viralidad</option><option value="unsure">Necesito conversar para aclarar mis expectativas</option></select></label>
        <label>¿Tu actividad está relacionada con alguno de estos ámbitos excluidos?<small>Por ejemplo: brujería o ciencias ocultas, prácticas para dañar a terceros, apuestas o juegos de azar, alcohol o contenido sexual/pornográfico.</small><select value={context.sectorFit} onChange={e=>setContext(v=>({...v,sectorFit:e.target.value}))}><option value="">Selecciona una opción</option><option value="compatible">No, mi actividad no pertenece a esos ámbitos</option><option value="restricted">Sí, está relacionada con alguno de esos ámbitos</option><option value="unsure">No estoy seguro/a</option></select></label>
        <label>¿Qué disposición tienes frente al uso de inteligencia artificial?<small>La IA se utiliza como herramienta de apoyo para organizar, potenciar y convertir tu conocimiento en activos y procesos. No reemplaza tu criterio profesional.</small><select value={context.aiReadiness} onChange={e=>setContext(v=>({...v,aiReadiness:e.target.value}))}><option value="">Selecciona una opción</option><option value="open">Estoy dispuesto/a a explorar su uso</option><option value="cautious">Me genera dudas o temor, pero podría explorarla gradualmente</option><option value="refuses">No deseo utilizar IA en mi proceso</option><option value="unsure">Necesito comprender primero cómo se utilizaría</option></select></label>
        <label>¿Qué compromiso puedes asumir durante el proyecto?<small>La consultoría estratégica se trabaja en conjunto y la implementación queda a cargo tuyo o de tu equipo, salvo el alcance prediseñado del Pilar 5.</small><select value={context.implementationCommitment} onChange={e=>setContext(v=>({...v,implementationCommitment:e.target.value}))}><option value="">Selecciona una opción</option><option value="ready">Puedo tomar decisiones, entregar insumos y ejecutar las tareas acordadas</option><option value="limited">Tengo disposición, pero mi tiempo o capacidad son limitados</option><option value="unwilling">No puedo comprometerme con las tareas ni con la ejecución</option><option value="unsure">Necesito conocer el alcance para saberlo</option></select></label>
        <label>¿Cómo está tu disponibilidad de inversión para un proyecto?<select value={context.budgetReadiness} onChange={e=>setContext(v=>({...v,budgetReadiness:e.target.value}))}><option value="">Selecciona una opción</option><option value="allocated">Tengo presupuesto para contratar un proyecto</option><option value="limited">Tengo un presupuesto limitado y necesitaría revisar el alcance</option><option value="no_budget">Actualmente no cuento con presupuesto para invertir</option><option value="unsure">Todavía no he definido mi presupuesto</option></select></label>
        <label>¿Cómo te sientes frente a la visibilidad de tu marca?<small>No es obligatorio aparecer en cámara. También se pueden explorar formatos escritos, audio, presentaciones u otros recursos.</small><select value={context.visibilityPreference} onChange={e=>setContext(v=>({...v,visibilityPreference:e.target.value}))}><option value="">Selecciona una opción</option><option value="on_camera">Estoy dispuesto/a a aparecer en cámara</option><option value="alternatives_only">Prefiero formatos en los que no tenga que aparecer en cámara</option><option value="no_public_visibility">No deseo hacer visible públicamente mi marca o experiencia</option><option value="unsure">Todavía no lo tengo claro</option></select></label>
        <label>Nombre de tu marca o empresa (opcional)<input value={context.brand} onChange={e=>setContext(v=>({...v,brand:e.target.value}))} placeholder="Nombre comercial"/></label>
        <label>Tu cargo o rol (opcional)<input value={context.role} onChange={e=>setContext(v=>({...v,role:e.target.value}))} placeholder="Ej. Fundadora, terapeuta, consultor"/></label>
      </div>
      {contextError && <p className="context-error">{contextError}</p>}
      <div className="question-nav"><button className="button secondary" onClick={()=>setStep(-2)}><ArrowLeft size={16}/> Anterior</button><button className="button primary" onClick={()=>{if(!context.name.trim()||!context.profession.trim()||!context.audience.trim()||!context.clientSituation||!context.expertiseBase||!context.serviceExpectation||!context.paymentModel||!context.outcomeExpectation||!context.sectorFit||!context.aiReadiness||!context.implementationCommitment||!context.budgetReadiness||!context.visibilityPreference){setContextError('Completa los datos de contexto y encaje para continuar.');return} setContextError('');setStep(0)}}>Continuar a las 14 preguntas <ArrowRight size={16}/></button></div>
      <p className="save-note">En esta prueba tus respuestas se procesan en esta sesión del navegador. No se envían a GHL ni se guardan en un servidor. No necesitamos tu correo electrónico para mostrarte el resultado.</p>
    </section> : <section className="questionnaire">
      <div className="progress-meta"><span>PREGUNTA {step + 1} DE {questions.length}</span><span>{Math.round((answeredCount / questions.length) * 100)}% completado</span></div>
      <div className="progress-track"><div className="progress-fill" style={{ width: ((step + 1) / questions.length * 100) + '%' }}/></div>
      <div className="question-card">
        <div className="question-kicker">PREGUNTA {String(current.number).padStart(2, '0')}</div>
        <h1>{current.title}</h1>
        <p className="question-prompt">{current.prompt}</p>
        {current.helper && <p className="helper">{current.helper}</p>}
        <div className="options">
          {current.options.map((option, index) => <button key={option.id} className={'option ' + (selected === option.id ? 'selected' : '')} onClick={() => choose(option.id)}>
            <span className="option-letter">{String.fromCharCode(65 + index)}</span>
            <span className="option-copy"><strong>{option.label}</strong>{option.description && <small>{option.description}</small>}</span>
            <span className="option-check">{selected === option.id && <Check size={16}/>}</span>
          </button>)}
        </div>
      </div>
      <div className="question-nav">
        <button className="button secondary" onClick={() => setStep(s => Math.max(-1, s - 1))}><ArrowLeft size={16}/> Anterior</button>
        <button className="button primary" disabled={!selected} onClick={next}>{step === questions.length - 1 ? 'Ver mi lectura' : 'Continuar'} <ArrowRight size={16}/></button>
      </div>
      <p className="save-note">Tus respuestas permanecen en esta sesión del navegador y no se envían a terceros.</p>
    </section>}
    <footer>PATRICIA LOAIZA · CREA Y MONETIZA® · Tu experiencia. Tu método. Tu legado.</footer>
  </main>
}

export default App