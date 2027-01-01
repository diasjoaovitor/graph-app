import { describe, expect, it } from 'vitest'

import example from '../../examples/menor-custo.json?raw'
import { type Algorithm, getNodes, type Graph, search } from './graph'
import { parseGraph } from './parse-graph'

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

describe.each<Algorithm>(['bfs', 'dfs', 'dijkstra'])('%s', (algorithm) => {
  it('encontra o caminho e soma os custos', () => {
    expect(search(digraph, algorithm, 'A', 'E')).toMatchObject({
      path: ['A', 'B', 'D', 'E'],
      pathEdges: [0, 2, 4],
      totalCost: 9
    })
  })

  it('soma o custo de arestas percorridas no sentido inverso', () => {
    expect(search(graph, algorithm, 'E', 'A')).toMatchObject({
      path: ['E', 'D', 'B', 'A'],
      pathEdges: [4, 2, 0],
      totalCost: 9
    })
  })

  it('respeita a direção das arestas', () => {
    expect(search(digraph, algorithm, 'E', 'A')).toEqual({
      expandedNodes: ['E'],
      path: null,
      pathEdges: [],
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
      pathEdges: [],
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

it.each<[Algorithm, string[], number]>([
  ['bfs', ['A', 'D'], 10],
  ['dfs', ['A', 'B', 'C', 'D'], 11],
  ['dijkstra', ['A', 'B', 'D'], 5]
])('%s no exemplo de menor custo', (algorithm, path, totalCost) => {
  expect(search(parseGraph(example), algorithm, 'A', 'D')).toMatchObject({
    path,
    totalCost
  })
})

it('Dijkstra expande os nós do menor para o maior custo', () => {
  expect(
    search(parseGraph(example), 'dijkstra', 'A', 'C').expandedNodes
  ).toEqual(['A', 'B', 'D', 'C'])
})

it('Dijkstra escolhe a rota mais barata entre os mesmos nós', () => {
  const parallel: Graph = {
    directed: false,
    edges: [
      { source: 'A', target: 'B', cost: 5 },
      { source: 'A', target: 'B', cost: 2 }
    ]
  }

  expect(search(parallel, 'dijkstra', 'A', 'B')).toMatchObject({
    pathEdges: [1],
    totalCost: 2
  })
})

it('Dijkstra encontra o caminho com menos arestas em grafos sem custo', () => {
  const unweighted: Graph = {
    directed: true,
    edges: [
      { source: 'A', target: 'B' },
      { source: 'B', target: 'C' },
      { source: 'C', target: 'E' },
      { source: 'A', target: 'D' },
      { source: 'D', target: 'E' }
    ]
  }

  expect(search(unweighted, 'dijkstra', 'A', 'E').path).toEqual(['A', 'D', 'E'])
})

it('somente o Dijkstra rejeita custos negativos', () => {
  const negative: Graph = {
    directed: true,
    edges: [{ source: 'A', target: 'B', cost: -1 }]
  }

  expect(() => search(negative, 'dijkstra', 'A', 'B')).toThrow('negativos')
  expect(search(negative, 'bfs', 'A', 'B').totalCost).toBe(-1)
  expect(search(negative, 'dfs', 'A', 'B').totalCost).toBe(-1)
})
