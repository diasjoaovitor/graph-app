import { useEffect, useState } from 'react'

import { getLastStep, type SearchResult } from '@/lib/graph'

type Props = {
  result: SearchResult
  step: number
  onStepChange: (step: number) => void
}

const INTERVAL = 800

/** Controla a reprodução passo a passo de uma busca. */
export const SearchPlayer = ({ result, step, onStepChange }: Props) => {
  const [hasStarted, setHasStarted] = useState(false)
  const lastStep = getLastStep(result)
  const isFinished = step === lastStep
  const isPlaying = hasStarted && !isFinished

  useEffect(() => {
    if (!isPlaying) return
    const timer = setTimeout(() => onStepChange(step + 1), INTERVAL)
    return () => clearTimeout(timer)
  }, [isPlaying, step, onStepChange])

  const goTo = (newStep: number) => {
    setHasStarted(false)
    onStepChange(newStep)
  }

  const togglePlay = () => {
    if (isFinished) onStepChange(1)
    setHasStarted(!isPlaying)
  }

  return (
    <section className="player" aria-label="Passo a passo da busca">
      <p>
        Passo {step} de {lastStep}:{' '}
        {isFinished ? 'resultado' : `expande ${result.expandedNodes[step - 1]}`}
      </p>
      <button type="button" onClick={togglePlay}>
        {isPlaying ? 'Pausar' : 'Reproduzir'}
      </button>
      <button type="button" disabled={step === 1} onClick={() => goTo(1)}>
        Reiniciar
      </button>
      <button
        type="button"
        disabled={step === 1}
        onClick={() => goTo(step - 1)}
      >
        Voltar
      </button>
      <button
        type="button"
        disabled={isFinished}
        onClick={() => goTo(step + 1)}
      >
        Avançar
      </button>
      <ul>
        <li className="current">Nó atual</li>
        <li className="expanded">Expandido</li>
        <li className="path">Caminho</li>
      </ul>
    </section>
  )
}
