import { describe, expect, it } from 'vitest'
import { questions } from '../src/data/questions'
import { calculateResult } from '../src/engine'
import type { Answers, PillarId } from '../src/types'

const choose = (id: string, option: string, answers: Answers) => { answers[id] = option }
const base = (): Answers => ({
  Q1: 'experience', Q2: 'undefined', Q3: 'price', Q4: 'none',
  Q5: 'unclear', Q6: 'rare', Q7: 'not_defined', Q8: 'head',
  Q9: 'tacit', Q10: 'p1', Q11: 'offer', Q12: 'ideas',
  Q13: 'direction', Q14: 'business',
})
const score = (answers: Answers, pillar: PillarId) =>
  calculateResult(questions, answers).scores.find(item => item.pillar === pillar)!.score

describe('motor de prediagnóstico CREA Y MONETIZA', () => {
  it('mantiene la puntuación normalizada entre 0 y 100', () => {
    const result = calculateResult(questions, base())
    expect(result.scores).toHaveLength(5)
    expect(result.scores.every(item => item.score >= 0 && item.score <= 100)).toBe(true)
    expect(result.answeredWeight).toBe(100)
  })

  it('no recomienda Pilar 4 a quien aún no tiene oferta ni clientes', () => {
    const answers = base()
    const result = calculateResult(questions, answers)
    expect(result.primary).not.toBe('P4')
    expect(result.secondary).not.toBe('P4')
  })

  it('permite Pilar 3 cuando existe oferta definida aunque no esté validada plenamente', () => {
    const answers: Answers = { Q2: 'defined', Q6: 'rare', Q10: 'p3', Q14: 'content' }
    const result = calculateResult(questions, answers)
    expect(result.primary === 'P3' || result.secondary === 'P3').toBe(true)
  })

  it('no habilita Pilar 3 cuando la oferta sigue indefinida', () => {
    const answers = base()
    choose('Q10', 'p3', answers)
    choose('Q14', 'content', answers)
    const result = calculateResult(questions, answers)
    expect(result.primary).not.toBe('P3')
    expect(result.secondary).not.toBe('P3')
  })

  it('permite considerar Pilar 4 con negocio activo, oferta definida y clientes de pago', () => {
    const answers = base()
    choose('Q1', 'consolidated', answers)
    choose('Q2', 'defined', answers)
    choose('Q4', 'some', answers)
    choose('Q7', 'overload', answers)
    choose('Q8', 'method', answers)
    choose('Q9', 'teach', answers)
    choose('Q3', 'secure', answers)
    choose('Q5', 'authority', answers)
    choose('Q6', 'system', answers)
    choose('Q12', 'time', answers)
    choose('Q13', 'clients', answers)
    choose('Q10', 'p4', answers)
    choose('Q11', 'capacity', answers)
    choose('Q14', 'evolution', answers)
    const result = calculateResult(questions, answers)
    expect(result.primary).toBe('P4')
  })

  it('puede priorizar Pilar 5 cuando hay necesidad tecnológica concreta', () => {
    const answers = base()
    choose('Q1', 'time', answers)
    choose('Q2', 'validated', answers)
    choose('Q4', 'some', answers)
    choose('Q7', 'tools', answers)
    choose('Q9', 'organized', answers)
    choose('Q10', 'p5', answers)
    choose('Q11', 'infrastructure', answers)
    choose('Q12', 'systems', answers)
    choose('Q14', 'ecosystem', answers)
    const result = calculateResult(questions, answers)
    expect(result.primary).toBe('P5')
  })

  it('normaliza cuando faltan respuestas e informa las evidencias esenciales pendientes', () => {
    const answers: Answers = { Q1: 'experience', Q2: 'undefined', Q10: 'p1' }
    const result = calculateResult(questions, answers)
    expect(result.answeredWeight).toBe(23)
    expect(result.missingEssentials).toEqual(['Q4', 'Q7', 'Q9'])
    expect(result.confidence).toBe('baja')
  })
})
