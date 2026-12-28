// MCP server do Financial Process (transporte stdio).
// Nunca use console.log aqui: o stdout é o canal do protocolo. Depure com console.error.

import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { fileURLToPath } from "node:url";
import * as z from "zod/v4";
import { ErroDeUso, FORMATO_MES, lerCsvDoMes, resumir } from "./lancamentos.js";

// A pasta é decidida por quem inicia o server, nunca por quem chama a tool.
// DADOS_DIR existe para os testes usarem fixtures/ no lugar dos dados reais.
const PASTA_DADOS = process.env.DADOS_DIR ?? fileURLToPath(new URL("../../dados", import.meta.url));

const server = new McpServer({ name: "financial-process", version: "0.1.0" });

server.registerTool(
  "resumo_mensal",
  {
    description:
      "Calcula o resumo financeiro de um mês a partir do CSV de lançamentos do projeto: total de receitas " +
      "e despesas, saldo, gastos por categoria, maiores despesas e linhas com problema. Somente leitura. " +
      "Use quando a pessoa perguntar quanto gastou ou recebeu, qual o saldo ou como foi um mês. " +
      "Não registra nem corrige lançamentos.",
    inputSchema: z.strictObject({
      mes: z
        .string()
        .max(7)
        .regex(FORMATO_MES, "Use o formato MM/AAAA, ex.: 01/2026")
        .describe("Mês no formato MM/AAAA. Ex.: 01/2026"),
    }),
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  async ({ mes }) => {
    try {
      const resumo = resumir(await lerCsvDoMes(PASTA_DADOS, mes), mes);
      return { content: [{ type: "text", text: JSON.stringify(resumo, null, 2) }] };
    } catch (erro) {
      // Erro inesperado vai só para o stderr: pode conter caminho da máquina.
      if (!(erro instanceof ErroDeUso)) console.error(erro);
      const text = erro instanceof ErroDeUso ? erro.message : "Erro interno ao ler os lançamentos.";
      return { content: [{ type: "text", text }], isError: true };
    }
  },
);

await server.connect(new StdioServerTransport());
console.error("financial-process no ar (stdio)");
