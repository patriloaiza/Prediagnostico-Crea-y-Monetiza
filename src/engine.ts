import type { Answers, AssessmentContext, AssessmentNote, AssessmentResult, FitAssessment, PillarId, Question, QuestionDimension, QuestionId } from './types'

export const pillarInfo: Record<PillarId, { name: string; short: string; description: string }> = {
  P1: { name: 'Estrategia de Negocio', short: 'Estrategia', description: 'Estructurar tu modelo de negocio, oferta, propuesta de valor, precios y proceso comercial.' },
  P2: { name: 'Marca de Autoridad', short: 'Autoridad', description: 'Hacer visible tu trayectoria, diferenciación y reputación profesional.' },
  P3: { name: 'Sistema de Contenido', short: 'Contenido', description: 'Diseñar un sistema de comunicación que conecte tu conocimiento con las personas adecuadas y genere oportunidades.' },
  P4: { name: 'Jornada de Negocio Digital', short: 'Jornada', description: 'Dedicar una jornada intensiva de 8 horas a analizar tu negocio, tomar decisiones y priorizar una ruta de evolución.' },
  P5: { name: 'Ecosistema Digital Llave en Mano', short: 'Ecosistema', description: 'Implementar durante una semana una infraestructura digital prediseñada: web, funnel, automatizaciones, WhatsApp, email y CRM.' },
}

const ids: PillarId[] = ['P1', 'P2', 'P3', 'P4', 'P5']
const dimensions: QuestionDimension[] = ['evidence', 'perception', 'orientation']
const essential: QuestionId[] = ['Q2', 'Q4', 'Q7', 'Q9']

function addNote(notes: AssessmentNote[], code: string, severity: AssessmentNote['severity'], message: string) {
  if (!notes.some(note => note.code === code)) notes.push({ code, severity, message })
}

function getOption(questions: Question[], questionId: QuestionId, answerId?: string) {
  return questions.find(question => question.id === questionId)?.options.find(option => option.id === answerId)
}

function hasPayingClients(answer?: string) {
  return ['few', 'some', 'many'].includes(answer ?? '')
}

function contextClientMismatch(context: AssessmentContext, q4Answer?: string) {
  const situation = context.clientSituation
  if (!situation || !q4Answer) return false
  if (situation === 'none') return hasPayingClients(q4Answer)
  if (situation === 'recurring') return ['none', 'transition'].includes(q4Answer)
  if (situation === 'demand_limited') return ['none', 'transition'].includes(q4Answer)
  if (situation === 'transition') return ['some', 'many'].includes(q4Answer)
  return false
}

/**
 * Califica el encaje comercial por separado de la afinidad con los pilares.
 * Un buen puntaje nunca neutraliza una condición de no encaje.
 */
export function assessConsultingFit(
  primary: PillarId | null,
  context: AssessmentContext,
  notes: AssessmentNote[] = [],
  hasMissingEssentials = false,
): FitAssessment {
  const blockers: string[] = []
  const pending: string[] = []

  if (context.expertiseBase === 'outside_scope') {
    blockers.push('El proyecto no está basado en conocimiento o experiencia profesional que corresponda al alcance de CREA Y MONETIZA.')
  }
  if (context.serviceExpectation === 'full_service') {
    blockers.push('Se busca una ejecución integral hecha por la consultora, más allá de la implementación tecnológica prediseñada del Pilar 5.')
  }
  if (context.serviceExpectation === 'ongoing_operations') {
    blockers.push('Se requieren tareas operativas internas o disponibilidad indefinida de la consultora.')
  }
  if (context.serviceExpectation === 'course') {
    blockers.push('Se está buscando un curso o formación, y CREA Y MONETIZA ofrece consultoría estratégica y una implementación tecnológica prediseñada, no cursos.')
  }
  if (context.paymentModel === 'commission_only') {
    blockers.push('La modalidad de pago propuesta es exclusivamente por comisión o resultados.')
  }
  if (context.outcomeExpectation === 'guaranteed_results') {
    blockers.push('Se esperan garantías de ventas, ingresos, seguidores, viralidad u otros resultados que no se pueden prometer.')
  }
  if (context.sectorFit === 'restricted') {
    blockers.push('La actividad declarada pertenece a un ámbito excluido de las condiciones de trabajo de la consultoría.')
  }

  if (context.aiReadiness === 'refuses') {
    blockers.push('La persona no está dispuesta a utilizar IA, aunque la metodología y la promesa de trabajo requieren apertura a explorarla como apoyo para potenciar su conocimiento.')
  }
  if (context.implementationCommitment === 'unwilling') {
    blockers.push('La persona no está dispuesta a comprometerse con las tareas, decisiones e implementación que corresponden a su lado del proceso.')
  }

  if (!primary) pending.push('Completar el prediagnóstico para identificar una prioridad de trabajo.')
  if (hasMissingEssentials) pending.push('Completar las respuestas esenciales sobre oferta, clientes, capacidad y procesos antes de confirmar el encaje.')
  if (!context.expertiseBase) pending.push('Confirmar que el proyecto se apoya en conocimiento o experiencia profesional.')
  else if (context.expertiseBase === 'developing') pending.push('Precisar la experiencia, el conocimiento y el problema profesional que se desea convertir en una oferta.')

  if (!context.serviceExpectation) pending.push('Aclarar qué tipo de acompañamiento se está buscando.')
  else if (context.serviceExpectation === 'unsure') pending.push('Aclarar si se busca trabajar la estrategia en conjunto o implementar el paquete tecnológico prediseñado.')
  else if (context.serviceExpectation === 'p5_implementation' && primary !== 'P5') {
    pending.push('La persona busca implementación tecnológica, pero las respuestas todavía no confirman que el Pilar 5 sea la prioridad adecuada.')
  } else if (context.serviceExpectation === 'collaborative' && primary === 'P5') {
    pending.push('La prioridad detectada es el Pilar 5, que incluye implementación prediseñada. Confirmar que la persona realmente necesita y desea ese alcance.')
  }

  if (!context.paymentModel || context.paymentModel === 'unsure') pending.push('Confirmar que existe disposición para contratar un proyecto con alcance y honorarios definidos.')
  if (!context.outcomeExpectation || context.outcomeExpectation === 'unsure') pending.push('Alinear las expectativas sobre resultados y límites de la consultoría.')
  if (!context.sectorFit || context.sectorFit === 'unsure') pending.push('Confirmar que la actividad no pertenece a los ámbitos excluidos.')
  if (!context.aiReadiness || context.aiReadiness === 'unsure') pending.push('Aclarar la disposición a explorar el uso de IA en el proceso.')
  else if (context.aiReadiness === 'cautious') pending.push('Conversar sobre los temores frente a la IA y acordar un uso gradual, práctico y bajo control de la persona.')
  if (!context.implementationCommitment || context.implementationCommitment === 'unsure') pending.push('Confirmar el compromiso para tomar decisiones, entregar insumos y ejecutar las tareas acordadas.')
  else if (context.implementationCommitment === 'limited') pending.push('Acordar de antemano el tiempo y la capacidad real para ejecutar las tareas entre sesiones.')
  if (!context.budgetReadiness || context.budgetReadiness === 'unsure') pending.push('Confirmar la disponibilidad de inversión para un proyecto con alcance y honorarios definidos.')
  else if (context.budgetReadiness === 'limited') pending.push('Definir un alcance realista y confirmar si existe presupuesto suficiente para contratarlo.')
  else if (context.budgetReadiness === 'no_budget') pending.push('La persona indica que actualmente no cuenta con presupuesto; no se debe preparar una propuesta hasta confirmar disponibilidad de inversión.')
  if (!context.visibilityPreference || context.visibilityPreference === 'unsure') pending.push('Aclarar qué nivel de visibilidad está dispuesta a asumir y qué formatos puede sostener.')
  else if (context.visibilityPreference === 'alternatives_only') pending.push('No desea salir en cámara; explorar formatos alternativos de visibilidad antes de recomendar Marca de Autoridad o Sistema de Contenido.')

  if (primary === 'P5') pending.push('Validar que el objetivo, los activos, los accesos y los procesos encajan con la solución prediseñada del Pilar 5.')
  if (primary === 'P4' && notes.some(note => note.code === 'CONTEXT_CLIENTS_MISMATCH')) {
    pending.push('Aclarar la contradicción sobre la situación actual de clientes antes de confirmar la Jornada de Negocio Digital.')
  }
  notes.filter(note => note.severity === 'alta' || note.severity === 'media').forEach(note => {
    pending.push('Revisar en conversación: ' + note.message)
  })

  return {
    status: blockers.length ? 'no_fit' : pending.length ? 'conditional' : 'clear',
    blockers,
    pending: [...new Set(pending)],
  }
}

export function calculateResult(
  questions: Question[],
  answers: Answers,
  context: AssessmentContext = {},
): AssessmentResult {
  const answered = questions.filter(question => !!answers[question.id] && !!getOption(questions, question.id, answers[question.id]))
  const answeredWeight = answered.reduce((sum, question) => sum + question.weight, 0)
  const totalWeight = questions.reduce((sum, question) => sum + question.weight, 0)
  const missingEssentials = essential.filter(id => !answers[id])
  const contextMismatch = contextClientMismatch(context, answers.Q4)
  const notes: AssessmentNote[] = []

  // Cada dimensión conserva su peso metodológico (60 % evidencia, 25 % percepción, 15 % orientación).
  // Dentro de cada dimensión, cada pilar se normaliza contra su propio techo posible.
  const scores = ids.map(pillar => {
    let normalizedScore = 0
    let directPoints = 0

    for (const dimension of dimensions) {
      const dimensionQuestions = answered.filter(question => question.dimension === dimension)
      const dimensionWeight = dimensionQuestions.reduce((sum, question) => sum + question.weight, 0)
      if (!dimensionWeight || !answeredWeight) continue

      const points = dimensionQuestions.reduce((sum, question) => {
        const option = getOption(questions, question.id, answers[question.id])
        return sum + (option ? question.weight * (option.affinity[pillar] / 5) : 0)
      }, 0)
      const maximumPoints = dimensionQuestions.reduce((sum, question) => {
        const maximumAffinity = Math.max(...question.options.map(option => option.affinity[pillar]))
        return sum + question.weight * (maximumAffinity / 5)
      }, 0)

      if (maximumPoints > 0) {
        normalizedScore += (dimensionWeight / answeredWeight) * (points / maximumPoints) * 100
      }
      directPoints += points
    }

    return {
      pillar,
      score: Math.round(normalizedScore),
      directScore: answeredWeight ? Math.round((directPoints / answeredWeight) * 100) : 0,
    }
  }).sort((a, b) => b.score - a.score)

  if (!answeredWeight) {
    return {
      scores, primary: null, secondary: null, confidence: 'baja',
      answeredWeight, totalWeight, missingEssentials, notes,
      fit: assessConsultingFit(null, context, notes, missingEssentials.length > 0),
    }
  }

  const hasStrategicDecisionSignal =
    ['capacity', 'priorities'].includes(answers.Q11 ?? '') ||
    ['time', 'systems'].includes(answers.Q12 ?? '') ||
    answers.Q13 === 'clients' ||
    answers.Q14 === 'evolution'

  const p4Eligible =
    ['time', 'consolidated'].includes(answers.Q1 ?? '') &&
    ['defined', 'validated'].includes(answers.Q2 ?? '') &&
    ['some', 'many'].includes(answers.Q4 ?? '') &&
    hasStrategicDecisionSignal &&
    !contextMismatch

  const p3Eligible = ['defined', 'validated'].includes(answers.Q2 ?? '')

  // P5 requiere una señal tecnológica concreta; la preferencia declarada por sí sola no habilita el pilar.
  const p5Intent = answers.Q7 === 'tools' ||
    answers.Q11 === 'infrastructure' ||
    answers.Q12 === 'systems' ||
    answers.Q14 === 'ecosystem'

  if (answers.Q2 === 'defined' && answers.Q4 === 'none') {
    addNote(notes, 'OFFER_NEEDS_VALIDATION', 'informativa',
      'Tienes una oferta definida, pero no reportas pagos recientes. Esto no invalida la oferta; indica que conviene comprobar cómo responde el mercado antes de darla por validada.')
  }
  if (answers.Q2 === 'validated' && ['none', 'transition'].includes(answers.Q4 ?? '')) {
    addNote(notes, 'VALIDATED_OFFER_NO_RECENT_CLIENTS', 'media',
      'Indicas que tu oferta fue validada por clientes, pero no registras pagos recientes. Conviene confirmar cuándo ocurrió esa validación y si la oferta sigue respondiendo a la demanda actual.')
  }
  if (answers.Q1 === 'consolidated' && ['none', 'few', 'transition'].includes(answers.Q4 ?? '')) {
    addNote(notes, 'CONSOLIDATED_ACTIVITY_LOW_RECENT_SALES', 'media',
      'Describes una actividad profesional consolidada, aunque los pagos recientes parecen limitados. Es importante comprender si atraviesas una pausa, transición o cambio de modelo.')
  }
  if (answers.Q7 === 'ready' && answers.Q9 === 'tacit') {
    addNote(notes, 'CAPACITY_VS_UNDOCUMENTED_PROCESS', 'media',
      'Percibes capacidad para crecer, aunque tus procesos todavía dependen de conocimiento no documentado. Conviene comprobar qué tan transferible es realmente la operación.')
  }
  if (answers.Q5 === 'authority' && answers.Q12 === 'visibility') {
    addNote(notes, 'AUTHORITY_VS_VISIBILITY', 'media',
      'Tu posicionamiento parece claro, pero también identificas dificultad para mostrar tu experiencia. Puede tratarse de una diferencia entre reputación y visibilidad activa.')
  }
  if (contextMismatch) {
    addNote(notes, 'CONTEXT_CLIENTS_MISMATCH', 'alta',
      'La situación con clientes que compartiste al inicio no coincide con la respuesta sobre pagos de los últimos seis meses. Antes de confirmar la recomendación, necesitamos aclarar cuál describe mejor tu actividad actual.')
  }
  if (context.businessModel === 'none' && ['defined', 'validated'].includes(answers.Q2 ?? '')) {
    addNote(notes, 'BUSINESS_MODEL_VS_OFFER', 'media',
      'Indicas que todavía no comercializas una oferta, pero también describes una oferta definida o validada. Puede que estés preparando un modelo nuevo o que la respuesta inicial necesite precisarse.')
  }

  const eligibleScores = scores.filter(item => {
    if (item.pillar === 'P3') return p3Eligible
    if (item.pillar === 'P4') return p4Eligible
    if (item.pillar === 'P5') return p5Intent
    return true
  })
  const ranked = [...eligibleScores].sort((a, b) => b.score - a.score)
  const primary = ranked[0]?.pillar ?? null

  let secondary: PillarId | null = ranked[1]?.pillar ?? null
  if (primary === 'P1' && p3Eligible && answers.Q10 === 'p3') secondary = 'P3'
  if (primary === 'P2' && p3Eligible && ['rare', 'occasional', 'no_leads'].includes(answers.Q6 ?? '')) secondary = 'P3'

  if (primary === 'P5') {
    addNote(notes, 'P5_SCOPE_CONFIRMATION', 'informativa',
      'Antes de confirmar el alcance, será necesario validar que la solución prediseñada responda a tu objetivo y revisar insumos, contenidos, accesos y disponibilidad de una subcuenta GHL o alternativa. Estos pendientes se pueden preparar; no son un bloqueo automático.')
  }

  const fit = assessConsultingFit(primary, context, notes, missingEssentials.length > 0)
  const diff = ranked.length > 1 ? ranked[0].score - ranked[1].score : 100
  let confidence: AssessmentResult['confidence'] = 'alta'
  if (missingEssentials.length >= 2 || notes.some(note => note.severity === 'alta')) confidence = 'baja'
  else if (missingEssentials.length === 1 || diff < 10 || notes.some(note => note.severity === 'media')) confidence = 'media'

  return {
    scores, primary, secondary, confidence, answeredWeight,
    totalWeight, missingEssentials, notes, fit,
  }
}
