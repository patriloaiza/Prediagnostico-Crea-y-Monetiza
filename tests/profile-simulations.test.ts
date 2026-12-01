import { describe, expect, it } from 'vitest'
import { questions } from '../src/data/questions'
import { calculateResult } from '../src/engine'
import type { Answers, AssessmentContext, PillarId } from '../src/types'

type Profile = {
  name: string
  answers: Answers
  context: AssessmentContext
  expectedPrimary: PillarId
  expectedScores: Record<PillarId, number>
  expectedConfidence: 'alta' | 'media' | 'baja'
}

const profiles: Profile[] = [
  {
    name: 'P1 - experiencia sin oferta estructurada',
    answers: {
      Q1: 'experience', Q2: 'undefined', Q3: 'price', Q4: 'none',
      Q5: 'unclear', Q6: 'rare', Q7: 'not_defined', Q8: 'head',
      Q9: 'tacit', Q10: 'p1', Q11: 'offer', Q12: 'ideas',
      Q13: 'direction', Q14: 'business',
    },
    context: { businessModel: 'services', clientSituation: 'none', expertiseBase: 'professional_knowledge', serviceExpectation: 'collaborative', paymentModel: 'project_fee', outcomeExpectation: 'realistic', sectorFit: 'compatible', aiReadiness: 'open', implementationCommitment: 'ready', budgetReadiness: 'allocated', visibilityPreference: 'on_camera' },
    expectedPrimary: 'P1',
    expectedScores: { P1: 98, P2: 39, P3: 13, P4: 18, P5: 5 },
    expectedConfidence: 'alta',
  },
  {
    name: 'P2 - experiencia con baja visibilidad y diferenciación',
    answers: {
      Q1: 'experience', Q2: 'defined', Q3: 'different', Q4: 'some',
      Q5: 'unclear', Q6: 'rare', Q7: 'ready', Q8: 'assets',
      Q9: 'organized', Q10: 'p2', Q11: 'authority', Q12: 'visibility',
      Q13: 'none', Q14: 'brand',
    },
    context: { businessModel: 'services', clientSituation: 'occasional', expertiseBase: 'professional_knowledge', serviceExpectation: 'collaborative', paymentModel: 'project_fee', outcomeExpectation: 'realistic', sectorFit: 'compatible', aiReadiness: 'open', implementationCommitment: 'ready', budgetReadiness: 'allocated', visibilityPreference: 'on_camera' },
    expectedPrimary: 'P2',
    expectedScores: { P1: 33, P2: 90, P3: 64, P4: 22, P5: 29 },
    expectedConfidence: 'alta',
  },
  {
    name: 'P3 - oferta clara sin sistema de contenido',
    answers: {
      Q1: 'experience', Q2: 'defined', Q3: 'long', Q4: 'some',
      Q5: 'visible', Q6: 'rare', Q7: 'ready', Q8: 'assets',
      Q9: 'organized', Q10: 'p3', Q11: 'communication',
      Q12: 'consistency', Q13: 'social', Q14: 'content',
    },
    context: { businessModel: 'services', clientSituation: 'occasional', expertiseBase: 'professional_knowledge', serviceExpectation: 'collaborative', paymentModel: 'project_fee', outcomeExpectation: 'realistic', sectorFit: 'compatible', aiReadiness: 'open', implementationCommitment: 'ready', budgetReadiness: 'allocated', visibilityPreference: 'on_camera' },
    expectedPrimary: 'P3',
    expectedScores: { P1: 34, P2: 55, P3: 89, P4: 24, P5: 30 },
    expectedConfidence: 'alta',
  },
  {
    name: 'P4 - negocio consolidado con decisiones y capacidad por resolver',
    answers: {
      Q1: 'consolidated', Q2: 'defined', Q3: 'secure', Q4: 'some',
      Q5: 'authority', Q6: 'system', Q7: 'overload', Q8: 'method',
      Q9: 'teach', Q10: 'p4', Q11: 'capacity', Q12: 'time',
      Q13: 'clients', Q14: 'evolution',
    },
    context: { businessModel: 'services', clientSituation: 'recurring', expertiseBase: 'professional_knowledge', serviceExpectation: 'collaborative', paymentModel: 'project_fee', outcomeExpectation: 'realistic', sectorFit: 'compatible', aiReadiness: 'open', implementationCommitment: 'ready', budgetReadiness: 'allocated', visibilityPreference: 'on_camera' },
    expectedPrimary: 'P4',
    expectedScores: { P1: 20, P2: 31, P3: 47, P4: 83, P5: 42 },
    expectedConfidence: 'alta',
  },
  {
    name: 'P5 - negocio activo con necesidad tecnológica concreta',
    answers: {
      Q1: 'time', Q2: 'validated', Q3: 'different', Q4: 'some',
      Q5: 'authority', Q6: 'system', Q7: 'tools', Q8: 'assets',
      Q9: 'organized', Q10: 'p5', Q11: 'infrastructure',
      Q12: 'systems', Q13: 'tools', Q14: 'ecosystem',
    },
    context: { businessModel: 'services', clientSituation: 'demand_limited', expertiseBase: 'professional_knowledge', serviceExpectation: 'p5_implementation', paymentModel: 'project_fee', outcomeExpectation: 'realistic', sectorFit: 'compatible', aiReadiness: 'open', implementationCommitment: 'ready', budgetReadiness: 'allocated', visibilityPreference: 'alternatives_only' },
    expectedPrimary: 'P5',
    expectedScores: { P1: 10, P2: 57, P3: 60, P4: 52, P5: 86 },
    expectedConfidence: 'alta',
  },
  {
    name: 'Contradicción - declara no tener clientes, pero informa pagos recientes',
    answers: {
      Q1: 'consolidated', Q2: 'defined', Q3: 'secure', Q4: 'some',
      Q5: 'authority', Q6: 'system', Q7: 'overload', Q8: 'method',
      Q9: 'teach', Q10: 'p4', Q11: 'capacity', Q12: 'time',
      Q13: 'clients', Q14: 'evolution',
    },
    context: { businessModel: 'services', clientSituation: 'none', expertiseBase: 'professional_knowledge', serviceExpectation: 'collaborative', paymentModel: 'project_fee', outcomeExpectation: 'realistic', sectorFit: 'compatible', aiReadiness: 'open', implementationCommitment: 'ready', budgetReadiness: 'allocated', visibilityPreference: 'on_camera' },
    expectedPrimary: 'P3',
    expectedScores: { P1: 20, P2: 31, P3: 47, P4: 83, P5: 42 },
    expectedConfidence: 'baja',
  },
]

describe('simulaciones de perfiles completos del prediagnóstico', () => {
  it.each(profiles)('$name', ({ answers, context, expectedPrimary, expectedScores, expectedConfidence, name }) => {
    const result = calculateResult(questions, answers, context)
    const scores = Object.fromEntries(result.scores.map(item => [item.pillar, item.score])) as Record<PillarId, number>

    expect(result.answeredWeight).toBe(100)
    expect(result.primary).toBe(expectedPrimary)
    expect(scores).toEqual(expectedScores)
    expect(result.confidence).toBe(expectedConfidence)
    if (name.startsWith('P1') || name.startsWith('P2') || name.startsWith('P3') || name.startsWith('P4')) expect(result.fit.status).toBe('clear')
    if (name.startsWith('P5')) expect(result.fit.status).toBe('conditional')

    if (name.startsWith('P2')) expect(result.secondary).toBe('P3')
    if (name.startsWith('P5')) expect(result.notes.some(note => note.code === 'P5_SCOPE_CONFIRMATION')).toBe(true)
    if (name.startsWith('Contradicción')) {
      expect(result.primary).not.toBe('P4')
      expect(result.notes.some(note => note.code === 'CONTEXT_CLIENTS_MISMATCH' && note.severity === 'alta')).toBe(true)
    }
  })
})
