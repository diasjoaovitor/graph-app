import { Graph as G6Graph } from '@antv/g6'
import { useEffect, useRef } from 'react'

import { getNodes, type Graph } from '@/lib/graph'

type Props = { graph: Graph }

const GraphCanvas = ({ graph }: Props) => {
  const ref = useRef<HTMLDivElement>(null)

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
          id: `edge-${index}`,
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
    const timer = setTimeout(() => {
      canvas.render().catch((error: unknown) => {
        if (!canvas.destroyed) console.error(error)
      })
    })

    return () => {
      clearTimeout(timer)
      canvas.destroy()
    }
  }, [graph])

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
