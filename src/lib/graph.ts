export type Edge = {
  source: string
  target: string
  cost?: number
}

export type Graph = {
  edges: Edge[]
  directed: boolean
}

export type Algorithm = 'bfs' | 'dfs'

export type SearchResult = {
  /** Nós na ordem em que foram descobertos. */
  expandedNodes: string[]
  /** `null` quando não existe caminho até o destino. */
  path: string[] | null
  totalCost: number
}

type Neighbor = { node: string; cost: number }
type AdjacencyList = Map<string, Neighbor[]>
/** Para cada nó descoberto, de onde ele foi alcançado e a que custo. */
type Discovered = Map<string, Neighbor | null>

export const getNodes = ({ edges }: Graph) => [
  ...new Set(edges.flatMap(({ source, target }) => [source, target]))
]

const createAdjacencyList = (graph: Graph): AdjacencyList => {
  const list: AdjacencyList = new Map(getNodes(graph).map((node) => [node, []]))

  for (const { source, target, cost = 0 } of graph.edges) {
    list.get(source)!.push({ node: target, cost })
    if (!graph.directed) list.get(target)!.push({ node: source, cost })
  }

  return list
}

const bfs = (list: AdjacencyList, origin: string, destination: string) => {
  const discovered: Discovered = new Map([[origin, null]])
  const queue = [origin]

  // O array cresce durante a iteração e funciona como fila.
  for (const current of queue) {
    if (discovered.has(destination)) break

    for (const { node, cost } of list.get(current)!) {
      if (discovered.has(node)) continue
      discovered.set(node, { node: current, cost })
      if (node === destination) break
      queue.push(node)
    }
  }

  return discovered
}

const dfs = (list: AdjacencyList, origin: string, destination: string) => {
  const discovered: Discovered = new Map([[origin, null]])

  const visit = (current: string) => {
    for (const { node, cost } of list.get(current)!) {
      if (discovered.has(destination)) return
      if (discovered.has(node)) continue
      discovered.set(node, { node: current, cost })
      visit(node)
    }
  }

  visit(origin)

  return discovered
}

const algorithms = { bfs, dfs }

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
    return { expandedNodes, path: null, totalCost: 0 }
  }

  const path = [destination]
  let totalCost = 0
  let previous = discovered.get(destination)

  while (previous) {
    path.unshift(previous.node)
    totalCost += previous.cost
    previous = discovered.get(previous.node)
  }

  return { expandedNodes, path, totalCost }
}
