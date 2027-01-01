import { type SubmitEvent, useEffect, useRef, useState } from 'react'

import type { Graph } from '@/lib/graph'

type Row = { source: string; target: string; cost: string }

type Props = {
  graph: Graph | null
  onSave: (graph: Graph) => void
  onClose: () => void
}

const emptyRow: Row = { source: '', target: '', cost: '' }

const isEmpty = (row: Row) => !row.source && !row.target && !row.cost

const toRows = (graph: Graph | null): Row[] => [
  ...(graph?.edges ?? []).map(({ source, target, cost }) => ({
    source,
    target,
    cost: cost?.toString() ?? ''
  })),
  emptyRow
]

export const GraphDialog = ({ graph, onSave, onClose }: Props) => {
  const ref = useRef<HTMLDialogElement>(null)
  const [rows, setRows] = useState(() => toRows(graph))
  const [directed, setDirected] = useState(graph?.directed ?? false)
  const [hasCost, setHasCost] = useState(
    () => graph?.edges.some(({ cost }) => cost !== undefined) ?? false
  )
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
  }, [])

  const updateRow = (index: number, field: keyof Row, value: string) => {
    const next = rows.map((row, i) =>
      i === index ? { ...row, [field]: value } : row
    )
    // Mantém sempre uma linha vazia no final para a próxima rota.
    setRows(isEmpty(next[next.length - 1]) ? next : [...next, emptyRow])
  }

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()

    const filled = rows
      .map(({ source, target, cost }) => ({
        source: source.trim(),
        target: target.trim(),
        cost: hasCost ? cost.trim() : ''
      }))
      .filter((row) => !isEmpty(row))

    if (!filled.length) return setError('Informe ao menos uma rota.')
    if (filled.some(({ source, target }) => !source || !target))
      return setError('Preencha a origem e o destino de cada rota.')
    if (hasCost && filled.some(({ cost }) => !cost))
      return setError('Informe o custo de cada rota.')

    onSave({
      directed,
      edges: filled.map(({ source, target, cost }) => ({
        source,
        target,
        ...(hasCost && { cost: Number(cost) })
      }))
    })
  }

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="dialog-title">
      <form onSubmit={handleSubmit}>
        <h2 id="dialog-title">Informe as Rotas</h2>

        <div className="dialog-content">
          <div className="options">
            <label>
              Dígrafo
              <input
                type="checkbox"
                checked={directed}
                onChange={(event) => setDirected(event.target.checked)}
              />
            </label>
            <label>
              Custo
              <input
                type="checkbox"
                checked={hasCost}
                onChange={(event) => setHasCost(event.target.checked)}
              />
            </label>
          </div>

          {rows.map((row, index) => (
            <div className="fields" key={index}>
              <input
                aria-label={`Origem da rota ${index + 1}`}
                placeholder="Origem"
                value={row.source}
                onChange={(e) => updateRow(index, 'source', e.target.value)}
              />
              <input
                aria-label={`Destino da rota ${index + 1}`}
                placeholder="Destino"
                value={row.target}
                onChange={(e) => updateRow(index, 'target', e.target.value)}
              />
              {hasCost && (
                <input
                  type="number"
                  step="any"
                  aria-label={`Custo da rota ${index + 1}`}
                  placeholder="Custo"
                  value={row.cost}
                  onChange={(e) => updateRow(index, 'cost', e.target.value)}
                />
              )}
            </div>
          ))}

          {error && <p role="alert">{error}</p>}

          <button type="submit">Salvar</button>
          <button type="button" className="secondary" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </dialog>
  )
}
