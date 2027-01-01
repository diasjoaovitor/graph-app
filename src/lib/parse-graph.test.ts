import { expect, it } from 'vitest'

import example from '../../examples/grafo.json?raw'
import { parseGraph } from './parse-graph'

it('converte o arquivo de exemplo', () => {
  const graph = parseGraph(example)
  expect(graph.directed).toBe(false)
  expect(graph.edges).toHaveLength(6)
  expect(graph.edges[0]).toEqual({ source: 'A', target: 'B', cost: 1 })
})

it('aceita grafos sem custo', () => {
  expect(parseGraph('{"routes":[["A","B"]],"digraph":true}')).toEqual({
    directed: true,
    edges: [{ source: 'A', target: 'B' }]
  })
})

it.each([
  ['texto', 'JSON válido'],
  ['null', '"routes"'],
  ['{"routes":[]}', '"routes"'],
  ['{"routes":[["A"]]}', '"routes"'],
  ['{"routes":[["A","B"]],"cost":[1,2]}', '"cost"'],
  ['{"routes":[["A","B"]],"cost":["1"]}', '"cost"'],
  ['{"routes":[["A","B"]],"cost":5}', '"cost"']
])('rejeita %s', (content, message) => {
  expect(() => parseGraph(content)).toThrow(message)
})
