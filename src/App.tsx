import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ClipboardList, RotateCcw, Sparkles } from 'lucide-react'
import { questions } from './data/questions'
import { calculateResult, pillarInfo } from './engine'
import type { Answers, PillarId } from './types'

function App() {
  const [answers, setAnswers] = useState<Answers>({})
  const [step, setStep] = useState(-1)
  const [showResults, setShowResults] = useState(false)
  const result = useMemo(() => calculateResult(questions, answers), [answers])
  const answeredCount = Object.keys(answers).length
  const current = questions[step]
  const selected = current ? answers[current.id] : undefined
  const primary = result.primary
  const secondary = result.secondary

  const choose = (optionId: string) => {
    setAnswers(prev => ({ ...prev, [current.id]: optionId }))
  }
  const next = () => {
    if (!selected) return
    if (step === questions.length - 1) setShowResults(true)
    else setStep(s => s + 1)
  }
  const restart = () => {
    setAnswers({})
    setStep(-1)
    setShowResults(false)
  }

  if (showResults && primary) {
    return <main className="shell">
      <header className="topbar"><div className="brand-mark">CYM</div><div><strong>CREA Y MONETIZA</strong><span>Prediagnóstico estratégico</span></div></header>
      <section className="results">
        <div className="eyebrow"><Sparkles size={15}/> TU MAPA DE EVOLUCIÓN</div>
        <h1>Tu experiencia tiene más posibilidades de las que quizá estás aprovechando.</h1>
        <p className="lead">Estas respuestas nos ofrecen una primera lectura de tu momento profesional y de dónde conviene concentrar tus esfuerzos.</p>
        <div className="recommendation">
          <div className="recommendation-label">PILAR RECOMENDADO PARA EMPEZAR</div>
          <div className="pillar-number">{primary}</div>
          <h2>{pillarInfo[primary].name}</h2>
          <p>{pillarInfo[primary].description}</p>
        </div>
        {secondary && <div className="next-step"><span className="eyebrow">POSIBLE SIGUIENTE ETAPA</span><h3>{pillarInfo[secondary].name}</h3><p>Podría tener sentido abordarlo después, una vez confirmada la prioridad inicial y los avances del primer proceso.</p></div>}
        <div className="score-card">
          <div className="section-heading"><div><span className="eyebrow">LECTURA COMPARATIVA</span><h2> afinidad por pilar</h2></div><span className="confidence">Confianza {result.confidence}</span></div>
          {result.scores.map(item => <div className="score-row" key={item.pillar}>
            <div className="score-name"><span>{item.pillar} · {pillarInfo[item.pillar].short}</span><strong>{item.score}</strong></div>
            <div className="track"><div className="fill" style={{ width: item.score + '%' }}/></div>
          </div>)}
          <p className="fine-print">Los porcentajes expresan afinidad relativa según tus respuestas; no son una medición de tu capacidad profesional ni una promesa de resultados.</p>
        </div>
        {result.notes.length > 0 && <div className="insights"><h3>Aspectos que conviene profundizar</h3>{result.notes.map((note, i) => <p key={i}>{note}</p>)}</div>}
        <div className="closing">
          <h3>El siguiente paso es conversar sobre tu contexto.</h3>
          <p>Este prediagnóstico es orientativo. La recomendación debe confirmarse en un diagnóstico individual, revisando tu situación, tus objetivos y los detalles de implementación.</p>
          <div className="result-actions"><button className="button secondary" onClick={restart}><RotateCcw size={16}/> Volver a empezar</button><button className="button primary" onClick={() => window.print()}>Imprimir resultado</button></div>
        </div>
      </section>
      <footer>CREA Y MONETIZA® · Una metodología para convertir experiencia en activos y oportunidades.</footer>
    </main>
  }

  return <main className="shell">
    <header className="topbar"><div className="brand-mark">CYM</div><div><strong>CREA Y MONETIZA</strong><span>Prediagnóstico estratégico</span></div></header>
    {step === -1 ? <section className="intro">
      <div className="eyebrow"><Sparkles size={15}/> TU EXPERIENCIA ES UN CAPITAL</div>
      <h1>¿Qué puedes construir con todo lo que ya sabes?</h1>
      <p className="lead">Tu trayectoria reúne conocimientos, habilidades y aprendizajes que pueden convertirse en una propuesta profesional más clara, visible y estructurada.</p>
      <div className="intro-points">
        <div><span className="point-icon"><ClipboardList size={20}/></span><div><strong>14 preguntas para comprender tu momento</strong><p>No es un examen. Queremos conocer tu realidad profesional.</p></div></div>
        <div><span className="point-icon"><Sparkles size={20}/></span><div><strong>Una lectura estratégica de tus necesidades</strong><p>Identificaremos qué conviene trabajar primero y qué podría venir después.</p></div></div>
        <div><span className="point-icon"><Check size={20}/></span><div><strong>Una recomendación basada en contexto</strong><p>Contrastamos lo que deseas con las condiciones actuales de tu negocio.</p></div></div>
      </div>
      <div className="privacy-note">Tus respuestas se utilizan para generar esta lectura en pantalla. En esta versión inicial no se envían a ningún CRM ni se guardan en un servidor.</div>
      <button className="button primary start" onClick={() => setStep(0)}>Comenzar prediagnóstico <ArrowRight size={17}/></button>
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
        <button className="button primary" disabled={!selected} onClick={next}>{step === questions.length - 1 ? 'Ver mi resultado' : 'Continuar'} <ArrowRight size={16}/></button>
      </div>
      <p className="save-note">Tus respuestas permanecen en esta sesión del navegador y no se envían a terceros.</p>
    </section>}
    <footer>CREA Y MONETIZA® · Convierte tu experiencia en un activo.</footer>
  </main>
}

export default App