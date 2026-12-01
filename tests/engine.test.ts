import { describe, expect, it } from 'vitest'
import { questions } from '../src/data/questions'
import { assessConsultingFit, calculateResult } from '../src/engine'
import type { Answers, AssessmentContext, PillarId } from '../src/types'

const choose = (id: keyof Answers, option: string, answers: Answers) => { answers[id] = option }
const base = (): Answers => ({
  Q1: 'experience', Q2: 'undefined', Q3: 'price', Q4: 'none',
  Q5: 'unclear', Q6: 'rare', Q7: 'not_defined', Q8: 'head',
  Q9: 'tacit', Q10: 'p1', Q11: 'offer', Q12: 'ideas',
  Q13: 'direction', Q14: 'business',
})
const score = (answers: Answers, pillar: PillarId) =>
  calculateResult(questions, answers).scores.find(item => item.pillar === pillar)!.score
const complete = (answers: Answers) => ({ ...base(), ...answers })

describe('motor de prediagnóstico CREA Y MONETIZA', () => {
  it('mantiene las cinco afinidades comparativas y directas entre 0 y 100', () => {
    const result = calculateResult(questions, base())
    expect(result.scores).toHaveLength(5)
    expect(result.scores.every(item =>
      item.score >= 0 && item.score <= 100 && item.directScore >= 0 && item.directScore <= 100
    )).toBe(true)
    expect(result.answeredWeight).toBe(100)
  })

  it('devuelve ausencia de recomendación cuando no existen respuestas', () => {
    const result = calculateResult(questions, {})
    expect(result.primary).toBeNull()
    expect(result.secondary).toBeNull()
    expect(result.scores.every(item => item.score === 0 && item.directScore === 0)).toBe(true)
    expect(result.confidence).toBe('baja')
  })

  it('prioriza P1 cuando la oferta aún no está estructurada', () => {
    const result = calculateResult(questions, base())
    expect(result.primary).toBe('P1')
    expect(result.primary).not.toBe('P4')
  })

  it('puede priorizar P2 cuando la necesidad principal es autoridad y diferenciación', () => {
    const answers = complete({
      Q1: 'experience', Q2: 'defined', Q3: 'different', Q4: 'some',
      Q5: 'unclear', Q6: 'rare', Q7: 'ready', Q8: 'assets',
      Q9: 'organized', Q10: 'p2', Q11: 'authority', Q12: 'visibility',
      Q13: 'none', Q14: 'brand',
    })
    expect(calculateResult(questions, answers).primary).toBe('P2')
  })

  it('puede priorizar P3 cuando hay oferta suficientemente clara y falta un sistema de contenido', () => {
    const answers = complete({
      Q1: 'experience', Q2: 'defined', Q3: 'long', Q4: 'some',
      Q5: 'visible', Q6: 'rare', Q7: 'ready', Q8: 'assets',
      Q9: 'organized', Q10: 'p3', Q11: 'communication', Q12: 'consistency',
      Q13: 'social', Q14: 'content',
    })
    expect(calculateResult(questions, answers).primary).toBe('P3')
  })

  it('no habilita P3 cuando la oferta sigue indefinida', () => {
    const answers = base()
    choose('Q10', 'p3', answers)
    choose('Q14', 'content', answers)
    const result = calculateResult(questions, answers)
    expect(result.primary).not.toBe('P3')
    expect(result.secondary).not.toBe('P3')
  })

  it('exige negocio activo, oferta definida y clientes para habilitar P4', () => {
    const answers = complete({
      Q1: 'consolidated', Q2: 'defined', Q4: 'some', Q7: 'overload',
      Q8: 'method', Q9: 'teach', Q3: 'secure', Q5: 'authority',
      Q6: 'system', Q12: 'time', Q13: 'clients', Q10: 'p4',
      Q11: 'capacity', Q14: 'evolution',
    })
    expect(calculateResult(questions, answers).primary).toBe('P4')
  })

  it('no habilita P4 cuando el contexto contradice la evidencia de pagos', () => {
    const answers = complete({
      Q1: 'consolidated', Q2: 'validated', Q4: 'some', Q7: 'overload',
      Q8: 'method', Q9: 'teach', Q10: 'p4', Q11: 'capacity',
      Q12: 'time', Q14: 'evolution',
    })
    const result = calculateResult(questions, answers, { clientSituation: 'none' })
    expect(result.primary).not.toBe('P4')
    expect(result.notes.some(note => note.code === 'CONTEXT_CLIENTS_MISMATCH' && note.severity === 'alta')).toBe(true)
    expect(result.confidence).toBe('baja')
  })

  it('puede priorizar P5 con señales tecnológicas concretas sin exigir elegibilidad para P4', () => {
    const answers = complete({
      Q1: 'time', Q2: 'validated', Q4: 'some', Q7: 'tools',
      Q9: 'organized', Q10: 'p5', Q11: 'infrastructure',
      Q12: 'systems', Q14: 'ecosystem',
    })
    const result = calculateResult(questions, answers)
    expect(result.primary).toBe('P5')
  })

  it('no habilita P5 únicamente porque la persona lo declara como prioridad', () => {
    const answers = complete({ Q10: 'p5', Q2: 'undefined', Q4: 'none', Q7: 'not_defined', Q11: 'offer', Q12: 'ideas', Q14: 'business' })
    const result = calculateResult(questions, answers)
    expect(result.primary).not.toBe('P5')
    expect(result.secondary).not.toBe('P5')
  })

  it('distingue una oferta definida pendiente de validación de una oferta validada sin pagos recientes', () => {
    const defined = calculateResult(questions, complete({ Q2: 'defined', Q4: 'none' }))
    const validated = calculateResult(questions, complete({ Q2: 'validated', Q4: 'none' }))
    expect(defined.notes.some(note => note.code === 'OFFER_NEEDS_VALIDATION')).toBe(true)
    expect(defined.notes.some(note => note.code === 'VALIDATED_OFFER_NO_RECENT_CLIENTS')).toBe(false)
    expect(validated.notes.some(note => note.code === 'VALIDATED_OFFER_NO_RECENT_CLIENTS')).toBe(true)
  })

  it('mantiene Pilar 3 como posible paso posterior a P1 cuando la oferta ya está definida', () => {
    const answers = complete({ Q2: 'defined', Q6: 'rare', Q10: 'p3', Q14: 'content' })
    const result = calculateResult(questions, answers)
    expect(result.primary === 'P3' || result.secondary === 'P3').toBe(true)
  })

  it('mantiene las evidencias esenciales pendientes y baja la confianza con información parcial', () => {
    const answers: Answers = { Q1: 'experience', Q2: 'undefined', Q10: 'p1' }
    const result = calculateResult(questions, answers)
    expect(result.answeredWeight).toBe(23)
    expect(result.missingEssentials).toEqual(['Q4', 'Q7', 'Q9'])
    expect(result.confidence).toBe('baja')
  })

  it('no elimina automáticamente un segundo pilar válido cuando P5 es prioridad', () => {
    const answers = complete({
      Q1: 'experience', Q2: 'validated', Q3: 'different', Q4: 'some',
      Q5: 'unclear', Q6: 'rare', Q7: 'tools', Q8: 'assets',
      Q9: 'organized', Q10: 'p5', Q11: 'infrastructure', Q12: 'systems',
      Q13: 'design', Q14: 'ecosystem',
    })
    const result = calculateResult(questions, answers)
    expect(result.primary).toBe('P5')
    expect(result.secondary).not.toBeNull()
    expect(result.secondary).not.toBe('P4')
  })

  it('clasifica como encaje claro cuando el proyecto, la forma de trabajo y las condiciones son compatibles', () => {
    const fit = assessConsultingFit('P1', {
      expertiseBase: 'professional_knowledge',
      serviceExpectation: 'collaborative',
      paymentModel: 'project_fee',
      outcomeExpectation: 'realistic',
      sectorFit: 'compatible',
      aiReadiness: 'open',
      implementationCommitment: 'ready',
      budgetReadiness: 'allocated',
      visibilityPreference: 'on_camera',
    })
    expect(fit.status).toBe('clear')
    expect(fit.alerts.filter(alert => alert.level !== 'info')).toHaveLength(0)
    expect(fit.pending).toHaveLength(0)
  })

  it('genera alertas de validación cuando faltan precisiones o requisitos del Pilar 5', () => {
    const fit = assessConsultingFit('P5', {
      expertiseBase: 'professional_knowledge',
      serviceExpectation: 'p5_implementation',
      paymentModel: 'project_fee',
      outcomeExpectation: 'realistic',
      sectorFit: 'compatible',
    })
    expect(fit.status).toBe('review')
    expect(fit.alerts.some(alert => alert.code === 'P5_SCOPE_VALIDATION')).toBe(true)
  })

  it('genera alertas para conversar cuando aparecen condiciones comerciales o de alcance incompatibles', () => {
    const fit = assessConsultingFit('P1', {
      expertiseBase: 'professional_knowledge',
      serviceExpectation: 'ongoing_operations',
      paymentModel: 'commission_only',
      outcomeExpectation: 'guaranteed_results',
      sectorFit: 'restricted',
    })
    expect(fit.status).toBe('review')
    expect(fit.alerts.length).toBeGreaterThanOrEqual(4)
    expect(fit.alerts.every(alert => alert.meetingQuestion.length > 0)).toBe(true)
  })

  it('no habilita P4 si hay negocio y clientes pero no aparece una decisión estratégica que justifique la jornada', () => {
    const answers = complete({
      Q1: 'consolidated', Q2: 'defined', Q4: 'some',
      Q5: 'visible', Q6: 'system', Q7: 'ready',
      Q11: 'authority', Q12: 'visibility', Q13: 'none', Q14: 'brand',
    })
    const result = calculateResult(questions, answers)
    expect(result.primary).not.toBe('P4')
  })


  it.each([
    ['formación o cursos', { serviceExpectation: 'course' }],
    ['ejecución integral fuera del alcance', { serviceExpectation: 'full_service' }],
    ['operación indefinida', { serviceExpectation: 'ongoing_operations' }],
    ['pago solo por comisión', { paymentModel: 'commission_only' }],
    ['garantías comerciales', { outcomeExpectation: 'guaranteed_results' }],
    ['ámbito excluido', { sectorFit: 'restricted' }],
    ['proyecto ajeno a experiencia profesional', { expertiseBase: 'outside_scope' }],
  ] as Array<[string, Partial<AssessmentContext>]>)('genera una alerta conversable cuando se declara %s', (_label, override) => {
    const fit = assessConsultingFit('P1', {
      expertiseBase: 'professional_knowledge',
      serviceExpectation: 'collaborative',
      paymentModel: 'project_fee',
      outcomeExpectation: 'realistic',
      sectorFit: 'compatible',
      ...override,
    })
    expect(fit.status).toBe('review')
    expect(fit.alerts.length).toBeGreaterThan(0)
  })


  it('mantiene la prioridad diagnóstica y alerta sin descartar por una condición comercial', () => {
    const result = calculateResult(questions, base(), {
      expertiseBase: 'professional_knowledge',
      serviceExpectation: 'collaborative',
      paymentModel: 'commission_only',
      outcomeExpectation: 'realistic',
      sectorFit: 'compatible',
    })
    expect(result.primary).toBe('P1')
    expect(result.scores.find(item => item.pillar === 'P1')!.score).toBeGreaterThan(80)
    expect(result.fit.status).toBe('review')
    expect(result.fit.alerts.some(alert => alert.code === 'COMMISSION_ONLY_PROPOSAL')).toBe(true)
  })

  it('genera alerta de reunión cuando el prediagnóstico tiene datos esenciales incompletos', () => {
    const result = calculateResult(questions, { Q1: 'experience', Q2: 'undefined', Q10: 'p1' }, {
      expertiseBase: 'professional_knowledge',
      serviceExpectation: 'collaborative',
      paymentModel: 'project_fee',
      outcomeExpectation: 'realistic',
      sectorFit: 'compatible',
    })
    expect(result.fit.status).toBe('review')
    expect(result.fit.alerts.some(alert => alert.code === 'INCOMPLETE_DIAGNOSTIC')).toBe(true)
  })

})
