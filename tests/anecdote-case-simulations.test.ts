import { describe, expect, it } from 'vitest'
import { questions } from '../src/data/questions'
import { calculateResult } from '../src/engine'
import type { Answers, AssessmentContext, PillarId } from '../src/types'

type AnecdoteCase = {
  id: string
  title: string
  assumptions: string[]
  context: AssessmentContext
  answers: Answers
  expectedFit: 'review' | 'clear'
  expectedPrimary: PillarId
}

const cases: AnecdoteCase[] = [
  {
    id: 'foundation-commission',
    title: 'Fundación de maratones de meditación que propone pagar campañas solo con comisiones',
    assumptions: [
      'Se asume que la fundación ya tiene una actividad y un programa de meditación diseñado; tener el programa diseñado no demuestra por sí solo que la oferta esté validada comercialmente.',
      'No se conoce el número exacto de participantes pagadores; se usa una categoría intermedia solo para ejecutar la simulación.',
      'La solicitud incluye trabajo de campañas, no únicamente asesoría estratégica.',
    ],
    context: {
      businessModel: 'programs',
      clientSituation: 'occasional',
      expertiseBase: 'professional_knowledge',
      serviceExpectation: 'full_service',
      paymentModel: 'commission_only',
      outcomeExpectation: 'unsure',
      sectorFit: 'unsure',
      aiReadiness: 'unsure',
      implementationCommitment: 'unsure',
      budgetReadiness: 'unsure',
      visibilityPreference: 'unsure',
    },
    answers: {
      Q1: 'consolidated', Q2: 'defined', Q3: 'secure', Q4: 'some',
      Q5: 'private', Q6: 'no_leads', Q7: 'ready', Q8: 'assets',
      Q9: 'organized', Q10: 'p3', Q11: 'communication', Q12: 'consistency',
      Q13: 'social', Q14: 'content',
    },
    expectedFit: 'review',
    expectedPrimary: 'P3',
  },
  {
    id: 'products-ai-refusal',
    title: 'Profesional con productos existentes que rechaza modernizarlos con IA',
    assumptions: [
      'Se asume que ya tiene productos digitales diseñados y que han tenido alguna validación comercial.',
      'Se interpreta su miedo y negativa descritos como rechazo actual a utilizar IA, no solo desconocimiento.',
      'La necesidad de modernización se aproxima a infraestructura digital; no se afirma que el Pilar 5 pueda resolver por sí solo toda la modernización del producto. La modalidad de acompañamiento, presupuesto y nivel de visibilidad no se conocen.',
    ],
    context: {
      businessModel: 'digital_products',
      clientSituation: 'occasional',
      expertiseBase: 'professional_knowledge',
      serviceExpectation: 'unsure',
      paymentModel: 'unsure',
      outcomeExpectation: 'unsure',
      sectorFit: 'unsure',
      aiReadiness: 'refuses',
      implementationCommitment: 'unsure',
      budgetReadiness: 'unsure',
      visibilityPreference: 'unsure',
    },
    answers: {
      Q1: 'consolidated', Q2: 'defined', Q3: 'secure', Q4: 'some',
      Q5: 'visible', Q6: 'occasional', Q7: 'tools', Q8: 'assets',
      Q9: 'transferable', Q10: 'p5', Q11: 'infrastructure', Q12: 'systems',
      Q13: 'tools', Q14: 'ecosystem',
    },
    expectedFit: 'review',
    expectedPrimary: 'P5',
  },
  {
    id: 'aspiring-brand-no-commitment',
    title: 'Profesional que desea marca y productos, pero no asume ejecución ni inversión',
    assumptions: [
      'Se asume que todavía no tiene una oferta digital validada ni pagos recientes por ese producto.',
      'La frase “no quiere salir en cámara” se interpreta como preferencia por formatos alternativos, no como rechazo a toda visibilidad.',
      'La falta de compromiso se interpreta como no estar dispuesta a ejecutar tareas ni entregar insumos; la falta de presupuesto se registra como pendiente, no como falta moral o definitiva.',
    ],
    context: {
      businessModel: 'none',
      clientSituation: 'none',
      expertiseBase: 'professional_knowledge',
      serviceExpectation: 'unsure',
      paymentModel: 'unsure',
      outcomeExpectation: 'unsure',
      sectorFit: 'unsure',
      aiReadiness: 'unsure',
      implementationCommitment: 'unwilling',
      budgetReadiness: 'limited',
      visibilityPreference: 'alternatives_only',
    },
    answers: {
      Q1: 'experience', Q2: 'undefined', Q3: 'long', Q4: 'none',
      Q5: 'unclear', Q6: 'rare', Q7: 'not_defined', Q8: 'head',
      Q9: 'tacit', Q10: 'p2', Q11: 'authority', Q12: 'visibility',
      Q13: 'social', Q14: 'brand',
    },
    expectedFit: 'review',
    expectedPrimary: 'P1',
  },
]

describe('simulaciones basadas en las tres anécdotas aportadas por Patricia', () => {
  it.each(cases)('$id: $title', ({ answers, context, expectedFit, expectedPrimary }) => {
    const result = calculateResult(questions, answers, context)
    expect(result.answeredWeight).toBe(100)
    expect(result.primary).toBe(expectedPrimary)
    expect(result.fit.status).toBe(expectedFit)
    expect(result.fit.alerts.every(alert => alert.meetingQuestion.length > 0)).toBe(true)

    if (context.paymentModel === 'commission_only') {
      expect(result.fit.alerts.some(item => item.code === 'COMMISSION_ONLY_PROPOSAL')).toBe(true)
    }
    if (context.aiReadiness === 'refuses') {
      expect(result.fit.alerts.some(item => item.code === 'AI_RESISTANCE')).toBe(true)
    }
    if (context.implementationCommitment === 'unwilling') {
      expect(result.fit.alerts.some(item => item.code === 'IMPLEMENTATION_COMMITMENT')).toBe(true)
    }
    if (context.visibilityPreference === 'alternatives_only') {
      expect(result.fit.alerts.some(item => item.code === 'CAMERA_NOT_REQUIRED' && item.level === 'red')).toBe(false)
      expect(result.fit.alerts.some(item => item.code === 'CAMERA_NOT_REQUIRED' && item.level === 'info')).toBe(true)
    }
    if (context.budgetReadiness === 'no_budget' || context.budgetReadiness === 'limited') {
      expect(result.fit.alerts.some(item => item.code === 'LIMITED_BUDGET' || item.code === 'NO_CURRENT_BUDGET')).toBe(true)
    }
  })
})
