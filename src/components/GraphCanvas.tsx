import { Graph as G6Graph, GraphEvent } from '@antv/g6'
import { useEffect, useRef } from 'react'

import {
  getLastStep,
  getNodes,
  type Graph,
  type SearchResult
} from '@/lib/graph'

type Props = {
  graph: Graph
  /** Busca destacada no desenho. */
  result: SearchResult | null
  /** Passo da busca, de 1 até `getLastStep(result)`. */
  step: number
}

// As mesmas cores estão na legenda, em `style.css`.
const HIGHLIGHT = '#c2410c'
const EXPANDED = '#1d4ed8'
const CURRENT = '#6b21a8'

const getEdgeId = (index: number) => `edge-${index}`

const GraphCanvas = ({ graph, result, step }: Props) => {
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
          expanded: { fill: EXPANDED },
          current: { fill: CURRENT, lineWidth: 4 },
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
          () => {
            // O `autoResize` muda o tamanho do canvas, mas não reenquadra.
            canvas.on(GraphEvent.AFTER_SIZE_CHANGE, () => {
              canvas.fitView().catch(console.error)
            })
            resolve(canvas)
          },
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

      const isFinished = result !== null && step === getLastStep(result)
      const expanded = new Set(result?.expandedNodes.slice(0, step))
      const path = new Set(isFinished ? result.path : null)
      const pathEdges = new Set(isFinished ? result.pathEdges : null)

      const getNodeState = (id: string) => {
        if (path.has(id)) return ['path']
        if (!isFinished && id === result?.expandedNodes[step - 1])
          return ['current']
        return expanded.has(id) ? ['expanded'] : []
      }

      await canvas.setElementState(
        Object.fromEntries([
          ...getNodes(graph).map((id) => [id, getNodeState(id)]),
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
  }, [graph, result, step])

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
