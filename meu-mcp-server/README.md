# meu-mcp-server

MCP server do Financial Process, via stdio. Tem uma tool, `resumo_mensal`, que lê `dados/lancamentos_AAAA-MM.csv` e calcula receitas, despesas, saldo e gastos por categoria. Somente leitura.

O que ela pode e não pode fazer: [DECISAO-ESCOPO.md](../DECISAO-ESCOPO.md). Ataques testados: [LOG-INJECTION-TEMPLATE.md](../LOG-INJECTION-TEMPLATE.md).

## Instalar e conectar

Precisa de Node 20 ou mais novo. No PowerShell, dentro desta pasta:

```powershell
npm install
npm run build
claude mcp add --transport stdio meu-server -- node "$PWD\build\index.js"
```

O Claude Code só enxerga o server na pasta em que o último comando rodou (escopo local). Para usar no projeto inteiro, rode-o na raiz, com `"$PWD\meu-mcp-server\build\index.js"`. Confira com `/mcp`.

## Testar

```powershell
npm test
```

Para experimentar no Claude Code com valores **fictícios**, copie um exemplo para `dados/` (a pasta é ignorada pelo git), pergunte "como foi meu mês de janeiro de 2026?" e apague a cópia depois:

```powershell
Copy-Item fixtures\lancamentos_2026-01.csv ..\dados\
```

Pelo Inspector, que exige Node 22.23.4 ou mais novo:

```powershell
npx @modelcontextprotocol/inspector -e DADOS_DIR="$PWD\fixtures" node build/index.js
```

`DADOS_DIR` troca a pasta de dados. Quem define é quem inicia o server; a tool não aceita esse parâmetro.
