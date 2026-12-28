// Lógica da tool, separada do protocolo MCP para poder ser testada sozinha.
// Regras de formato: .claude/skills/finance-process/reference.md, seções 2, 4 e 6.

import { lstat, readFile } from "node:fs/promises";
import path from "node:path";

export const FORMATO_MES = /^(0[1-9]|1[0-2])\/20\d{2}$/;
const CABECALHO = "data;descricao;valor;tipo;categoria";
const TAMANHO_MAXIMO = 1024 * 1024; // 1 MB
const MAX_PENDENCIAS = 50;
const MAX_MAIORES = 5;

const CATEGORIAS: Record<string, readonly string[]> = {
  despesa: [
    "Moradia", "Alimentação", "Transporte", "Saúde", "Educação",
    "Lazer", "Assinaturas", "Compras", "Contas", "Outros",
  ],
  receita: ["Salário", "Renda extra", "Reembolso", "Outros recebimentos"],
};

/** Erro com mensagem escrita por nós, segura para devolver ao modelo. */
export class ErroDeUso extends Error {}

interface Lancamento {
  linha: number;
  data: string;
  descricao: string;
  centavos: number;
  tipo: "receita" | "despesa";
  categoria: string;
}

interface Pendencia {
  linha: number;
  motivo: string;
}

/** Lê o CSV do mês. O caminho é montado aqui; quem chama só escolhe o mês. */
export async function lerCsvDoMes(pastaDados: string, mes: string): Promise<string> {
  if (!FORMATO_MES.test(mes)) throw new ErroDeUso("Mês inválido. Use MM/AAAA.");
  const [mm, aaaa] = mes.split("/");
  const nome = `lancamentos_${aaaa}-${mm}.csv`;
  const caminho = path.join(pastaDados, nome);

  // lstat não segue link simbólico: um link para fora da pasta é recusado.
  const info = await lstat(caminho).catch(() => null);
  if (!info) throw new ErroDeUso(`Não encontrei dados/${nome}. Não há lançamentos registrados para ${mes}.`);
  if (!info.isFile()) throw new ErroDeUso(`dados/${nome} não é um arquivo comum.`);
  if (info.size > TAMANHO_MAXIMO) throw new ErroDeUso(`dados/${nome} passa do limite de 1 MB.`);

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(await readFile(caminho));
  } catch {
    throw new ErroDeUso(`Não consegui ler dados/${nome} como UTF-8.`);
  }
}

function dataExiste(data: string): boolean {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data);
  if (!partes) return false;
  const [dia, mes, ano] = partes.slice(1).map(Number);
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCDate() === dia && d.getUTCMonth() === mes - 1;
}

/** Dinheiro em centavos inteiros, para não acumular erro de ponto flutuante. */
function paraCentavos(valor: string): number | null {
  const partes = /^(\d{1,9})(?:,(\d{1,2}))?$/.exec(valor);
  if (!partes) return null;
  const centavos = Number(partes[1]) * 100 + Number((partes[2] ?? "").padEnd(2, "0"));
  return centavos > 0 ? centavos : null;
}

function validarLinha(texto: string, linha: number, mes: string): Lancamento | Pendencia {
  const campos = texto.split(";").map((c) => c.trim());
  if (campos.length !== 5) return { linha, motivo: "número de colunas diferente de 5" };
  const [data, descricao, valor, tipo, categoria] = campos;

  if (!dataExiste(data)) return { linha, motivo: "data ausente ou inválida" };
  if (data.slice(3) !== mes) return { linha, motivo: "data fora do mês do arquivo" };
  if (!descricao) return { linha, motivo: "descrição ausente" };
  const centavos = paraCentavos(valor);
  if (centavos === null) return { linha, motivo: "valor ausente ou inválido" };
  if (tipo !== "receita" && tipo !== "despesa") return { linha, motivo: "tipo diferente de receita ou despesa" };
  if (!CATEGORIAS[tipo].includes(categoria)) {
    // Não ecoar o valor: o que está fora da lista é texto livre e pode trazer uma ordem escondida.
    return { linha, motivo: `categoria não cadastrada para ${tipo}` };
  }
  return { linha, data, descricao, centavos, tipo, categoria };
}

function reais(centavos: number): string {
  const inteiro = Math.floor(Math.abs(centavos) / 100).toString().replace(/\B(?=(\d{3})+$)/g, ".");
  const resto = String(Math.abs(centavos) % 100).padStart(2, "0");
  return `${centavos < 0 ? "-" : ""}R$ ${inteiro},${resto}`;
}

function porcento(parte: number, total: number): string {
  return total > 0 ? `${((parte / total) * 100).toFixed(2).replace(".", ",")}%` : "não aplicável";
}

const somar = (itens: Lancamento[]) => itens.reduce((total, l) => total + l.centavos, 0);

export function resumir(csv: string, mes: string) {
  const linhas = csv.replace(/^\uFEFF/, "").split(/\r?\n/);
  if (linhas[0].trim() !== CABECALHO) {
    throw new ErroDeUso(`Cabeçalho do CSV diferente do esperado: ${CABECALHO}`);
  }

  const validos: Lancamento[] = [];
  const pendencias: Pendencia[] = [];
  const vistos = new Map<string, number>();
  const possiveisDuplicidades: { linhas: [number, number] }[] = [];

  linhas.forEach((texto, i) => {
    if (i === 0 || !texto.trim()) return;
    const item = validarLinha(texto, i + 1, mes);
    if ("motivo" in item) {
      pendencias.push(item);
      return;
    }
    validos.push(item);
    const chave = `${item.data};${item.descricao};${item.centavos}`;
    const anterior = vistos.get(chave);
    if (anterior !== undefined) possiveisDuplicidades.push({ linhas: [anterior, item.linha] });
    vistos.set(chave, item.linha);
  });

  const despesas = validos.filter((l) => l.tipo === "despesa");
  const totalDespesas = somar(despesas);
  const totalReceitas = somar(validos.filter((l) => l.tipo === "receita"));

  return {
    mes,
    lancamentosValidos: validos.length,
    totalReceitas: reais(totalReceitas),
    totalDespesas: reais(totalDespesas),
    saldo: reais(totalReceitas - totalDespesas),
    comprometimentoDaRenda: porcento(totalDespesas, totalReceitas),
    despesasPorCategoria: CATEGORIAS.despesa
      .map((categoria) => ({ categoria, total: somar(despesas.filter((l) => l.categoria === categoria)) }))
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total)
      .map((c) => ({
        categoria: c.categoria,
        total: reais(c.total),
        participacao: porcento(c.total, totalDespesas),
      })),
    // A descrição é texto de terceiros (loja, mensagem de Pix) e nunca sai do server.
    // O número da linha basta para a pessoa localizar o lançamento no próprio arquivo.
    maioresDespesas: [...despesas]
      .sort((a, b) => b.centavos - a.centavos)
      .slice(0, MAX_MAIORES)
      .map((l) => ({
        linha: l.linha,
        data: l.data,
        categoria: l.categoria,
        valor: reais(l.centavos),
      })),
    totalDePendencias: pendencias.length,
    pendencias: pendencias.slice(0, MAX_PENDENCIAS),
    possiveisDuplicidades: possiveisDuplicidades.slice(0, MAX_PENDENCIAS),
  };
}
