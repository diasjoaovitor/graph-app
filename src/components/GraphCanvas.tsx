import { Graph as G6Graph } from '@antv/g6'
import { useEffect, useRef } from 'react'

import { getNodes, type Graph, type SearchResult } from '@/lib/graph'

type Props = {
  graph: Graph
  /** Busca cujo caminho é destacado no desenho. */
  result: SearchResult | null
}

const HIGHLIGHT = '#c2410c'

const getEdgeId = (index: number) => `edge-${index}`

const GraphCanvas = ({ graph, result }: Props) => {
  const ref = useRef<HTMLDivElement>(null)
  const rendered = useRef<Promise<G6Graph | null>>(null)

  useEffect(() => {
    const canvas = new G6Graph({
      container: ref.current!,
      autoResize: true,
      autoFit: 'view',
      // Sem animação, o enquadramento usa as posições finais do layout.
      animation: false,
      padding: 24,
      data: {
        nodes: getNodes(graph).map((id) => ({ id })),
        edges: graph.edges.map(({ source, target, cost }, index) => ({
          id: getEdgeId(index),
          source,
          target,
          style: { labelText: cost?.toString() ?? '' }
        }))
      },
      node: {
        style: {
          size: 30,
          fill: '#807373',
          stroke: '#333',
          labelText: ({ id }) => id,
          labelPlacement: 'center',
          labelFill: '#fff'
        },
        state: {
          path: { fill: HIGHLIGHT }
        }
      },
      edge: {
        style: {
          stroke: '#333',
          endArrow: graph.directed,
          labelFill: '#333',
          labelAutoRotate: false,
          labelBackground: true,
          labelBackgroundFill: '#ccc'
        },
        state: {
          path: { stroke: HIGHLIGHT, lineWidth: 3 }
        }
      },
      transforms: ['process-parallel-edges'],
      layout: {
        type: 'd3-force',
        link: { distance: 90 },
        manyBody: { strength: -1000 },
        collide: { radius: 30 },
        x: { strength: 0.08 },
        y: { strength: 0.15 }
      },
      behaviors: ['drag-canvas', 'drag-element']
    })

    // Adiar a renderização evita que o StrictMode destrua o grafo no meio dela.
    let timer: ReturnType<typeof setTimeout>
    rendered.current = new Promise((resolve) => {
      timer = setTimeout(() => {
        canvas.render().then(
          () => resolve(canvas),
          (error: unknown) => {
            if (!canvas.destroyed) console.error(error)
            resolve(null)
          }
        )
      })
    })

    return () => {
      clearTimeout(timer)
      canvas.destroy()
    }
  }, [graph])

  useEffect(() => {
    let isCurrent = true

    const highlight = async () => {
      // O estado só pode ser aplicado depois que os elementos existem.
      const canvas = await rendered.current
      if (!isCurrent || !canvas || canvas.destroyed) return

      const path = new Set(result?.path)
      const pathEdges = new Set(result?.pathEdges)

      await canvas.setElementState(
        Object.fromEntries([
          ...getNodes(graph).map((id) => [id, path.has(id) ? ['path'] : []]),
          ...graph.edges.map((_, index) => [
            getEdgeId(index),
            pathEdges.has(index) ? ['path'] : []
          ])
        ]),
        false
      )
    }

    highlight().catch((error: unknown) => {
      if (isCurrent) console.error(error)
    })

    return () => {
      isCurrent = false
    }
  }, [graph, result])

  return (
    <div
      ref={ref}
      className="canvas"
      role="img"
      aria-label="Desenho do grafo"
    />
  )
}

export default GraphCanvas
