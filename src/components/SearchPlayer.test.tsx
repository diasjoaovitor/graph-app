import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import type { SearchResult } from '@/lib/graph'

import { SearchPlayer } from './SearchPlayer'

const result: SearchResult = {
  expandedNodes: ['A', 'B', 'C'],
  path: ['A', 'C'],
  pathEdges: [1],
  totalCost: 0
}

const Player = () => {
  const [step, setStep] = useState(4)
  return <SearchPlayer result={result} step={step} onStepChange={setStep} />
}

const click = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }))
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const expectStep = (text: string) =>
  expect(screen.getByText(/^Passo/)).toHaveTextContent(text)

beforeEach(() => {
  vi.useFakeTimers()
  render(<Player />)
})
afterEach(() => vi.useRealTimers())

it('reproduz do início até o resultado e para', () => {
  expectStep('Passo 4 de 4: resultado')
  click('Reproduzir')
  expectStep('Passo 1 de 4: expande A')
  wait(800)
  expectStep('Passo 2 de 4: expande B')
  wait(800)
  wait(800)
  expectStep('Passo 4 de 4: resultado')
  expect(screen.getByRole('button', { name: 'Reproduzir' })).toBeEnabled()
  expect(screen.getByRole('button', { name: 'Avançar' })).toBeDisabled()

  // Voltar depois do fim não retoma a reprodução.
  click('Voltar')
  wait(5000)
  expectStep('Passo 3 de 4: expande C')
})

it('pausa e continua do mesmo passo', () => {
  click('Reproduzir')
  wait(800)
  click('Pausar')
  wait(5000)
  expectStep('Passo 2 de 4')
  click('Reproduzir')
  expectStep('Passo 2 de 4')
  wait(800)
  expectStep('Passo 3 de 4')
})

it('avança, volta e reinicia manualmente', () => {
  click('Reiniciar')
  expectStep('Passo 1 de 4')
  expect(screen.getByRole('button', { name: 'Voltar' })).toBeDisabled()
  click('Avançar')
  expectStep('Passo 2 de 4')
  click('Voltar')
  expectStep('Passo 1 de 4')
})
