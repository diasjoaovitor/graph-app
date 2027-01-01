import type { Graph } from './graph'

const isRoute = (route: unknown): route is [string, string] =>
  Array.isArray(route) &&
  route.length === 2 &&
  route.every((node) => typeof node === 'string' && node.trim() !== '')

/** Converte o conteúdo de um arquivo JSON (veja `examples/grafo.json`). */
export const parseGraph = (content: string): Graph => {
  let data: unknown

  try {
    data = JSON.parse(content)
  } catch {
    throw new Error('O arquivo não contém um JSON válido.')
  }

  const { routes, cost, digraph } = (data ?? {}) as Record<string, unknown>

  if (!Array.isArray(routes) || !routes.length || !routes.every(isRoute)) {
    throw new Error('"routes" deve ser uma lista de pares [origem, destino].')
  }

  const hasCost = Array.isArray(cost) && cost.length > 0

  if (
    (cost != null && !Array.isArray(cost)) ||
    (hasCost && (cost.length !== routes.length || !cost.every(Number.isFinite)))
  ) {
    throw new Error('"cost" deve ter um número para cada rota.')
  }

  return {
    directed: digraph === true,
    edges: routes.map(([source, target], index) => ({
      source: source.trim(),
      target: target.trim(),
      ...(hasCost && { cost: cost[index] as number })
    }))
  }
}
