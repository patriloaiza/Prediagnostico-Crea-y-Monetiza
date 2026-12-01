export type PillarId = 'P1' | 'P2' | 'P3' | 'P4' | 'P5'
export type QuestionId = 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'Q5' | 'Q6' | 'Q7' | 'Q8' | 'Q9' | 'Q10' | 'Q11' | 'Q12' | 'Q13' | 'Q14'
export type QuestionDimension = 'evidence' | 'perception' | 'orientation'
export type FitStatus = 'clear' | 'conditional' | 'no_fit'

export interface AnswerOption {
  id: string
  label: string
  description?: string
  affinity: Record<PillarId, number>
  tags?: string[]
}

export interface Question {
  id: QuestionId
  number: number
  title: string
  prompt: string
  helper?: string
  dimension: QuestionDimension
  weight: number
  required: boolean
  options: AnswerOption[]
}

export type Answers = Partial<Record<QuestionId, string>>

export interface AssessmentContext {
  businessModel?: string
  clientSituation?: string
  expertiseBase?: 'professional_knowledge' | 'developing' | 'outside_scope' | ''
  serviceExpectation?: 'collaborative' | 'p5_implementation' | 'full_service' | 'ongoing_operations' | 'course' | 'unsure' | ''
  paymentModel?: 'project_fee' | 'commission_only' | 'unsure' | ''
  outcomeExpectation?: 'realistic' | 'guaranteed_results' | 'unsure' | ''
  sectorFit?: 'compatible' | 'restricted' | 'unsure' | ''
}

export interface FitAssessment {
  status: FitStatus
  blockers: string[]
  pending: string[]
}

export interface PillarScore {
  pillar: PillarId
  /** Puntuación comparativa con normalización por dimensión y techo de afinidad. */
  score: number
  /** Afinidad directa sin corregir el techo desigual entre pilares. */
  directScore: number
}

export interface AssessmentNote {
  code: string
  severity: 'alta' | 'media' | 'informativa'
  message: string
}

export interface AssessmentResult {
  scores: PillarScore[]
  primary: PillarId | null
  secondary: PillarId | null
  confidence: 'alta' | 'media' | 'baja'
  answeredWeight: number
  totalWeight: number
  missingEssentials: QuestionId[]
  notes: AssessmentNote[]
  fit: FitAssessment
}
