import { describe, expect, it } from 'vitest'

import { type Algorithm, getNodes, type Graph, search } from './graph'

const edges = [
  { source: 'A', target: 'B', cost: 1 },
  { source: 'A', target: 'C', cost: 2 },
  { source: 'B', target: 'D', cost: 3 },
  { source: 'C', target: 'D', cost: 4 },
  { source: 'D', target: 'E', cost: 5 },
  { source: 'F', target: 'G', cost: 6 }
]
const graph: Graph = { edges, directed: false }
const digraph: Graph = { edges, directed: true }

it('lista os nós sem repetição', () => {
  expect(getNodes(graph)).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G'])
})

describe.each<Algorithm>(['bfs', 'dfs'])('%s', (algorithm) => {
  it('encontra o caminho e soma os custos', () => {
    expect(search(digraph, algorithm, 'A', 'E')).toMatchObject({
      path: ['A', 'B', 'D', 'E'],
      totalCost: 9
    })
  })

  it('soma o custo de arestas percorridas no sentido inverso', () => {
    expect(search(graph, algorithm, 'E', 'A')).toMatchObject({
      path: ['E', 'D', 'B', 'A'],
      totalCost: 9
    })
  })

  it('respeita a direção das arestas', () => {
    expect(search(digraph, algorithm, 'E', 'A')).toEqual({
      expandedNodes: ['E'],
      path: null,
      totalCost: 0
    })
  })

  it('termina quando o destino é inalcançável em um grafo com ciclo', () => {
    const { path, expandedNodes } = search(graph, algorithm, 'A', 'G')
    expect(path).toBeNull()
    expect(expandedNodes).toHaveLength(5)
  })

  it('retorna apenas a origem quando ela é o destino', () => {
    expect(search(graph, algorithm, 'A', 'A')).toEqual({
      expandedNodes: ['A'],
      path: ['A'],
      totalCost: 0
    })
  })

  it('rejeita nós que não existem', () => {
    expect(() => search(graph, algorithm, 'X', 'A')).toThrow('"X" não existe')
    expect(() => search(graph, algorithm, 'A', 'X')).toThrow('"X" não existe')
  })
})

it('expande os nós em ordens diferentes em cada algoritmo', () => {
  expect(search(digraph, 'bfs', 'A', 'E').expandedNodes).toEqual([
    'A',
    'B',
    'C',
    'D',
    'E'
  ])
  expect(search(digraph, 'dfs', 'A', 'E').expandedNodes).toEqual([
    'A',
    'B',
    'D',
    'E'
  ])
})

it('BFS encontra o caminho com menos arestas, mesmo que DFS não encontre', () => {
  const shortcut: Graph = {
    directed: true,
    edges: [
      { source: 'A', target: 'B' },
      { source: 'B', target: 'C' },
      { source: 'A', target: 'C' }
    ]
  }

  expect(search(shortcut, 'bfs', 'A', 'C').path).toEqual(['A', 'C'])
  expect(search(shortcut, 'dfs', 'A', 'C').path).toEqual(['A', 'B', 'C'])
})
