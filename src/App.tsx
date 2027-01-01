import {
  type ChangeEvent,
  lazy,
  type SubmitEvent,
  Suspense,
  useState
} from 'react'

import { GraphDialog } from '@/components/GraphDialog'
import { SearchPlayer } from '@/components/SearchPlayer'
import {
  type Algorithm,
  getLastStep,
  type Graph,
  search,
  type SearchResult
} from '@/lib/graph'
import { parseGraph } from '@/lib/parse-graph'

import placeholder from './placeholder.svg'

// O G6 é pesado e só é necessário depois que existe um grafo.
const GraphCanvas = lazy(() => import('@/components/GraphCanvas'))

const REPOSITORY = 'https://github.com/diasjoaovitor/graph-app'

const getMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Ocorreu um erro inesperado.'

const formatPath = (result: SearchResult | null) => {
  if (!result) return 'vazio'
  return result.path?.join(' → ') ?? 'não existe'
}

export const App = () => {
  const [graph, setGraph] = useState<Graph | null>(null)
  const [algorithm, setAlgorithm] = useState<Algorithm>('bfs')
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [result, setResult] = useState<SearchResult | null>(null)
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const changeGraph = (newGraph: Graph) => {
    setGraph(newGraph)
    setResult(null)
    setError('')
    setIsDialogOpen(false)
  }

  const handleFile = async ({ target }: ChangeEvent<HTMLInputElement>) => {
    const file = target.files?.[0]
    if (!file) return

    try {
      changeGraph(parseGraph(await file.text()))
    } catch (error) {
      setError(getMessage(error))
    } finally {
      // Permite carregar o mesmo arquivo novamente.
      target.value = ''
    }
  }

  const handleSearch = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setResult(null)
    setError('')

    if (!graph) return setError('Crie ou carregue um grafo primeiro.')

    try {
      const newResult = search(
        graph,
        algorithm,
        origin.trim(),
        destination.trim()
      )
      setResult(newResult)
      setStep(getLastStep(newResult))
    } catch (error) {
      setError(getMessage(error))
    }
  }

  return (
    <>
      <header>
        <div className="container">
          <h1>Graph App</h1>
          <a href={REPOSITORY} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </header>

      <main className="container">
        <div className="menu">
          <button type="button" onClick={() => setIsDialogOpen(true)}>
            {graph ? 'Editar Grafo' : 'Criar Grafo'}
          </button>
          <label className="button">
            Carregar Grafo
            <input
              className="visually-hidden"
              type="file"
              accept=".json,application/json"
              onChange={handleFile}
            />
          </label>
          <select
            aria-label="Algoritmo de busca"
            value={algorithm}
            onChange={(event) => {
              setAlgorithm(event.target.value as Algorithm)
              setResult(null)
              setError('')
            }}
          >
            <option value="bfs">BFS</option>
            <option value="dfs">DFS</option>
            <option value="dijkstra">Dijkstra</option>
          </select>
          <a href={`${REPOSITORY}#como-usar`} target="_blank" rel="noreferrer">
            Instruções
          </a>
        </div>

        <div className="panel">
          <div className="graph">
            {graph ? (
              <Suspense fallback={<p>Carregando…</p>}>
                <GraphCanvas graph={graph} result={result} step={step} />
              </Suspense>
            ) : (
              <img src={placeholder} alt="Nenhum grafo criado" />
            )}
          </div>

          <div>
            <form onSubmit={handleSearch}>
              <h2>Informe o Caminho</h2>
              <div className="fields">
                <input
                  required
                  aria-label="Origem"
                  placeholder="Origem"
                  value={origin}
                  onChange={(event) => setOrigin(event.target.value)}
                />
                <input
                  required
                  aria-label="Destino"
                  placeholder="Destino"
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                />
              </div>
              <button type="submit">Buscar</button>
              {error && <p role="alert">{error}</p>}
            </form>
            {result && (
              <SearchPlayer
                result={result}
                step={step}
                onStepChange={setStep}
              />
            )}
          </div>
        </div>

        <dl className="results" aria-live="polite">
          <div>
            <dt>Caminho:</dt>
            <dd>{formatPath(result)}</dd>
          </div>
          <div>
            <dt>Custo:</dt>
            <dd>{result?.totalCost ?? 0}</dd>
          </div>
          <div>
            <dt>Nós Expandidos:</dt>
            <dd>{result?.expandedNodes.join(' → ') ?? 'vazio'}</dd>
          </div>
        </dl>
      </main>

      {isDialogOpen && (
        <GraphDialog
          graph={graph}
          onSave={changeGraph}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </>
  )
}
