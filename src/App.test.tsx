import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'

import example from '../examples/grafo.json?raw'
import { App } from './App'

// O jsdom não implementa canvas; o desenho é verificado no navegador.
vi.mock('@/components/GraphCanvas', () => ({
  default: () => <div data-testid="canvas" />
}))

const searchPath = async (origin: string, destination: string) => {
  await userEvent.type(screen.getByLabelText('Origem'), origin)
  await userEvent.type(screen.getByLabelText('Destino'), destination)
  await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))
}

it('cria um grafo com custo e busca um caminho', async () => {
  render(<App />)

  await userEvent.click(screen.getByRole('button', { name: 'Criar Grafo' }))
  await userEvent.click(screen.getByLabelText('Custo'))
  await userEvent.type(screen.getByLabelText('Origem da rota 1'), 'A')
  await userEvent.type(screen.getByLabelText('Destino da rota 1'), 'B')
  await userEvent.type(screen.getByLabelText('Custo da rota 1'), '7')
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))

  expect(await screen.findByTestId('canvas')).toBeInTheDocument()

  await searchPath('B', 'A')

  expect(screen.getAllByText('B → A')).toHaveLength(2)
  expect(screen.getByText('7')).toBeInTheDocument()
})

it('não salva rotas incompletas', async () => {
  render(<App />)

  await userEvent.click(screen.getByRole('button', { name: 'Criar Grafo' }))
  await userEvent.type(screen.getByLabelText('Origem da rota 1'), 'A')
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))

  expect(screen.getByRole('alert')).toHaveTextContent('origem e o destino')
})

it('carrega um arquivo e informa quando não existe caminho', async () => {
  render(<App />)

  await userEvent.upload(
    screen.getByLabelText('Carregar Grafo'),
    new File([example], 'grafo.json', { type: 'application/json' })
  )
  expect(await screen.findByTestId('canvas')).toBeInTheDocument()

  await searchPath('A', 'G')

  expect(screen.getByText('não existe')).toBeInTheDocument()
})

it('mostra erros de arquivo inválido e de nó inexistente', async () => {
  render(<App />)
  const upload = screen.getByLabelText('Carregar Grafo')

  await userEvent.upload(
    upload,
    new File(['{}'], 'grafo.json', { type: 'application/json' })
  )
  expect(await screen.findByRole('alert')).toHaveTextContent('"routes"')

  await userEvent.upload(
    upload,
    new File([example], 'grafo.json', { type: 'application/json' })
  )
  await screen.findByTestId('canvas')
  await searchPath('X', 'A')

  expect(screen.getByRole('alert')).toHaveTextContent('"X" não existe')
})

it('busca com o Dijkstra e limpa o erro ao trocar de algoritmo', async () => {
  render(<App />)

  await userEvent.upload(
    screen.getByLabelText('Carregar Grafo'),
    new File(['{"routes":[["A","B"]],"cost":[-1]}'], 'grafo.json', {
      type: 'application/json'
    })
  )
  await screen.findByTestId('canvas')

  const select = screen.getByLabelText('Algoritmo de busca')
  await userEvent.selectOptions(select, 'Dijkstra')
  await searchPath('A', 'B')
  expect(screen.getByRole('alert')).toHaveTextContent('custos negativos')

  await userEvent.selectOptions(select, 'BFS')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})
