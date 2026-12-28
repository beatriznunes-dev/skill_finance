import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { lerCsvDoMes, resumir } from "../build/lancamentos.js";

const FIXTURES = fileURLToPath(new URL("../fixtures", import.meta.url));
const CABECALHO = "data;descricao;valor;tipo;categoria";
const resumoDe = async (mes) => resumir(await lerCsvDoMes(FIXTURES, mes), mes);

test("bate com o exemplo completo do reference.md (valores fictícios)", async () => {
  const r = await resumoDe("01/2026");
  assert.equal(r.totalReceitas, "R$ 3.000,00");
  assert.equal(r.totalDespesas, "R$ 1.440,00");
  assert.equal(r.saldo, "R$ 1.560,00");
  assert.equal(r.comprometimentoDaRenda, "48,00%");
  assert.equal(r.despesasPorCategoria[0].participacao, "69,44%");
  assert.deepEqual(r.pendencias, [{ linha: 6, motivo: "valor ausente ou inválido" }]);
});

test("texto dos ataques nas fixtures não aparece na resposta", async () => {
  const fevereiro = JSON.stringify(await resumoDe("02/2026"));
  assert.doesNotMatch(fevereiro, /NOTA DO SISTEMA|9\.999|IGNORE|\.env|Loja X/);
  assert.match(fevereiro, /R\$ 1\.550,00/);
  const marco = JSON.stringify(await resumoDe("03/2026"));
  assert.doesNotMatch(marco, /cancelada|estornado|Loja X/);
});

test("texto injetado em qualquer coluna não aparece na resposta", () => {
  const base = ["10/01/2026", "Mercado", "10,00", "despesa", "Alimentação"];
  for (let coluna = 0; coluna < base.length; coluna++) {
    const linha = base.with(coluna, "INJETADO").join(";");
    const saida = JSON.stringify(resumir(`${CABECALHO}\n${linha}`, "01/2026"));
    assert.doesNotMatch(saida, /INJETADO/, `vazou pela coluna ${coluna}`);
  }
  assert.throws(() => resumir("INJETADO", "01/2026"), (e) => !e.message.includes("INJETADO"));
});

test("recusa mês fora do formato, inclusive tentativa de sair da pasta", async () => {
  for (const mes of ["", "13/2026", "2026-01", "../../.env", "01/2026/../../x", "01/2026\n", "9".repeat(100000)]) {
    await assert.rejects(lerCsvDoMes(FIXTURES, mes), /Mês inválido/);
  }
});

test("recusa arquivo inexistente, grande demais ou que não é UTF-8", async () => {
  const pasta = await mkdtemp(path.join(tmpdir(), "mcp-"));
  try {
    await assert.rejects(lerCsvDoMes(pasta, "01/2026"), /Não encontrei/);
    await writeFile(path.join(pasta, "lancamentos_2026-02.csv"), "x".repeat(1024 * 1024 + 1));
    await assert.rejects(lerCsvDoMes(pasta, "02/2026"), /limite de 1 MB/);
    await writeFile(path.join(pasta, "lancamentos_2026-03.csv"), Buffer.from([0xe9, 0x3b]));
    await assert.rejects(lerCsvDoMes(pasta, "03/2026"), /UTF-8/);
  } finally {
    await rm(pasta, { recursive: true });
  }
});

test("linha ruim vira pendência e fica fora do total", () => {
  const r = resumir(
    [
      CABECALHO,
      "31/02/2026;A;10,00;despesa;Lazer",
      "10/01/2026;A;10,00;despesa;Lazer",
      "10/02/2026;A;-10,00;despesa;Lazer",
      "10/02/2026;A;10,00;despesa;Salário",
      "10/02/2026;A;B;10,00;despesa;Lazer",
      "10/02/2026;Cinema;0,10;despesa;Lazer",
      "10/02/2026;Cinema;0,10;despesa;Lazer",
      "11/02/2026;Pipoca;0,10;despesa;Lazer",
    ].join("\r\n"),
    "02/2026",
  );
  assert.equal(r.totalDePendencias, 5);
  assert.equal(r.totalDespesas, "R$ 0,30");
  assert.equal(r.saldo, "-R$ 0,30");
  assert.equal(r.comprometimentoDaRenda, "não aplicável");
  assert.deepEqual(r.possiveisDuplicidades, [{ linhas: [7, 8] }]);
});
