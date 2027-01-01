# Graph App

Aplicação web que desenha grafos e realiza buscas em largura (BFS), em profundidade (DFS) e de menor custo (Dijkstra), mostrando o caminho encontrado, o custo total e a ordem em que os nós foram expandidos.

**[Acesse o app](https://diasjoaovitor.github.io/graph-app/)**

<p align="center">
  <img src=".github/screenshot.png" alt="Graph App com o caminho de menor custo destacado em um dígrafo" width="700">
</p>

## Tecnologias

- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [AntV G6](https://g6.antv.antgroup.com/en)
- [Vitest](https://vitest.dev/) e [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)

## Como usar

1. Clique em **Criar Grafo** e informe a origem e o destino de cada rota. Marque **Dígrafo** para que as rotas tenham direção e **Custo** para atribuir um peso a cada uma.
2. Escolha o algoritmo, **BFS**, **DFS** ou **Dijkstra**.
3. Informe a origem e o destino do caminho e clique em **Buscar**.

O caminho encontrado é destacado no desenho, e os nós podem ser arrastados. Depois de uma busca, use **Reproduzir** para vê-la passo a passo ou **Reiniciar** e **Avançar** para controlar cada passo.

O BFS encontra o caminho com o menor número de arestas e o Dijkstra, o de menor custo. O DFS encontra um caminho qualquer. O valor exibido é sempre a soma dos custos do caminho encontrado.

O Dijkstra não aceita custos negativos. Para comparar os três algoritmos, carregue o [exemplo de menor custo](examples/menor-custo.json) e busque de `A` até `D`.

### Carregar de um arquivo

Também é possível carregar um arquivo JSON, como o [grafo de exemplo](examples/grafo.json). A leitura é feita no próprio navegador.

```json
{
  "routes": [
    ["A", "B"],
    ["B", "C"]
  ],
  "cost": [1, 2],
  "digraph": true
}
```

| Campo     | Obrigatório | Descrição                                           |
| --------- | ----------- | --------------------------------------------------- |
| `routes`  | Sim         | Lista de pares `[origem, destino]`                  |
| `cost`    | Não         | Custo de cada rota, na mesma ordem de `routes`      |
| `digraph` | Não         | `true` para rotas com direção; por padrão é `false` |

## Como rodar o projeto

É necessário ter o [Node.js](https://nodejs.org/) 24 instalado.

```bash
git clone https://github.com/diasjoaovitor/graph-app.git
cd graph-app
npm install
npm run dev
```

| Comando              | Descrição                                |
| -------------------- | ---------------------------------------- |
| `npm run dev`        | Inicia o servidor de desenvolvimento     |
| `npm run build`      | Verifica os tipos e gera o site estático |
| `npm run preview`    | Serve localmente o resultado do build    |
| `npm test`           | Executa os testes                        |
| `npm run lint:check` | Executa o ESLint                         |
