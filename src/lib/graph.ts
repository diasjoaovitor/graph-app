export type Edge = {
  source: string
  target: string
  cost?: number
}

export type Graph = {
  edges: Edge[]
  directed: boolean
}

export type Algorithm = 'bfs' | 'dfs' | 'dijkstra'

export type SearchResult = {
  /** Nós na ordem em que foram descobertos ou, no Dijkstra, finalizados. */
  expandedNodes: string[]
  /** `null` quando não existe caminho até o destino. */
  path: string[] | null
  /** Índices, em `Graph.edges`, das arestas do caminho. */
  pathEdges: number[]
  totalCost: number
}

/** Um passo para cada nó expandido e mais um para o resultado. */
export const getLastStep = ({ expandedNodes }: SearchResult) =>
  expandedNodes.length + 1

type Neighbor = { node: string; cost: number; edge: number }
type AdjacencyList = Map<string, Neighbor[]>
/** Para cada nó descoberto, de onde ele foi alcançado e a que custo. */
type Discovered = Map<string, Neighbor | null>

export const getNodes = ({ edges }: Graph) => [
  ...new Set(edges.flatMap(({ source, target }) => [source, target]))
]

const createAdjacencyList = (graph: Graph): AdjacencyList => {
  const list: AdjacencyList = new Map(getNodes(graph).map((node) => [node, []]))

  for (const [edge, { source, target, cost = 0 }] of graph.edges.entries()) {
    list.get(source)!.push({ node: target, cost, edge })
    if (!graph.directed) list.get(target)!.push({ node: source, cost, edge })
  }

  return list
}

const bfs = (list: AdjacencyList, origin: string, destination: string) => {
  const discovered: Discovered = new Map([[origin, null]])
  const queue = [origin]

  // O array cresce durante a iteração e funciona como fila.
  for (const current of queue) {
    if (discovered.has(destination)) break

    for (const { node, cost, edge } of list.get(current)!) {
      if (discovered.has(node)) continue
      discovered.set(node, { node: current, cost, edge })
      if (node === destination) break
      queue.push(node)
    }
  }

  return discovered
}

const dfs = (list: AdjacencyList, origin: string, destination: string) => {
  const discovered: Discovered = new Map([[origin, null]])

  const visit = (current: string) => {
    for (const { node, cost, edge } of list.get(current)!) {
      if (discovered.has(destination)) return
      if (discovered.has(node)) continue
      discovered.set(node, { node: current, cost, edge })
      visit(node)
    }
  }

  visit(origin)

  return discovered
}

const dijkstra = (list: AdjacencyList, origin: string, destination: string) => {
  if ([...list.values()].flat().some(({ cost }) => cost < 0)) {
    throw new Error('O Dijkstra não aceita custos negativos.')
  }

  const discovered: Discovered = new Map()
  /** Nós alcançados cujo menor custo ainda não é definitivo. */
  const frontier = new Map<
    string,
    { previous: Neighbor | null; total: number }
  >([[origin, { previous: null, total: 0 }]])

  while (frontier.size) {
    // Em caso de empate, fica o nó que foi alcançado primeiro.
    const [current, { previous, total }] = [...frontier].reduce((a, b) =>
      b[1].total < a[1].total ? b : a
    )
    frontier.delete(current)
    discovered.set(current, previous)
    if (current === destination) break

    for (const { node, cost, edge } of list.get(current)!) {
      if (discovered.has(node)) continue
      const known = frontier.get(node)
      if (known && known.total <= total + cost) continue
      frontier.set(node, {
        previous: { node: current, cost, edge },
        total: total + cost
      })
    }
  }

  return discovered
}

const algorithms = { bfs, dfs, dijkstra }

export const search = (
  graph: Graph,
  algorithm: Algorithm,
  origin: string,
  destination: string
): SearchResult => {
  const list = createAdjacencyList(graph)

  for (const node of [origin, destination]) {
    if (!list.has(node)) throw new Error(`O nó "${node}" não existe no grafo.`)
  }

  const discovered = algorithms[algorithm](list, origin, destination)
  const expandedNodes = [...discovered.keys()]

  if (!discovered.has(destination)) {
    return { expandedNodes, path: null, pathEdges: [], totalCost: 0 }
  }

  const path = [destination]
  const pathEdges: number[] = []
  let totalCost = 0
  let previous = discovered.get(destination)

  while (previous) {
    path.unshift(previous.node)
    pathEdges.unshift(previous.edge)
    totalCost += previous.cost
    previous = discovered.get(previous.node)
  }

  return { expandedNodes, path, pathEdges, totalCost }
}
