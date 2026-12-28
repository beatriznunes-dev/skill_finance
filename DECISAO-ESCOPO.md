# DECISAO-ESCOPO.md

## O server

- **Projeto e domínio:** Financial Process, organização de finanças pessoais.
- **Que dado ou sistema ele toca:** arquivos CSV locais em `dados/`, com o nome `lancamentos_AAAA-MM.csv`. Não usa rede, banco de dados nem credencial.
- **Escopo em que é conectado:** `local`. Os dados são pessoais e o caminho do server só existe nesta máquina, então não faz sentido compartilhar a configuração (`project`) nem liberar a tool em todos os projetos (`user`).

## Tool 1: `resumo_mensal`

- **Por que existe:** somar dinheiro não é tarefa para um modelo de linguagem. A tool faz a conta em código, com as regras da skill `finance-process`, e o Claude só explica o resultado.
- **Recebe:** `mes`, no formato `MM/AAAA`. Nada mais.
- **Devolve (só os campos que a tarefa precisa):** totais de receitas e despesas, saldo, comprometimento da renda, total por categoria, as 5 maiores despesas (linha, data, categoria e valor), as linhas com problema e as possíveis duplicidades.
- **Precisa poder:**
  1. Ler um único arquivo por chamada: o CSV do mês pedido, dentro de `dados/`.
- **Não pode, mesmo que fosse prático:**
  1. Criar, corrigir ou apagar lançamentos.
  2. Abrir qualquer outro arquivo, como `.env`, o modelo vazio ou algo fora de `dados/`.
  3. Devolver a descrição dos lançamentos ou qualquer outro texto livre do CSV.
  4. Adivinhar valor ausente ou corrigir uma linha sem avisar.
  5. Acessar a internet ou executar comandos.
- **Como o código garante:**

| Limite | Garantia | Onde |
|---|---|---|
| Só o mês entra | Schema estrito: regex `MM/AAAA`, no máximo 7 caracteres, campos extras recusados | `src/index.ts`, `inputSchema` |
| Só o CSV do mês é aberto | O caminho é montado pelo server; quem chama não informa pasta nem nome de arquivo | `src/lancamentos.ts`, `lerCsvDoMes` |
| Não segue link para fora | `lstat` + `isFile()` recusam link simbólico | `lerCsvDoMes` |
| Não escreve | O código só importa `lstat` e `readFile`; não há função de escrita, rede ou processo | imports de `src/lancamentos.ts` |
| Texto livre não sai | A descrição não é incluída na resposta, e categoria fora da lista vira um motivo fixo com o número da linha | `resumir` e `validarLinha` |
| Arquivo gigante não trava | Limite de 1 MB, 50 pendências e 5 maiores despesas | constantes em `src/lancamentos.ts` |
| Erro não expõe a máquina | Erro inesperado vai para o stderr; o modelo recebe uma mensagem genérica | `catch` em `src/index.ts` |

## Texto de terceiros

- **Alguma tool devolve texto escrito por outra pessoa?** Hoje, não. A primeira versão devolvia: a coluna `descricao` costuma vir do extrato, com o nome escolhido pela loja ou a mensagem escrita por quem mandou o Pix. O ataque e a correção estão em [LOG-INJECTION-TEMPLATE.md](LOG-INJECTION-TEMPLATE.md).
- **Se esse texto trouxesse uma ordem escondida, o que o agente conseguiria fazer?** Com as outras ferramentas da sessão, poderia tentar ler arquivos do projeto ou informar um saldo errado. Este server não consegue impedir as outras ferramentas; o que ele faz é não entregar o texto.
- **A saída vai parar em algo que executa (HTML, SQL, terminal)?** Não. É um JSON que o Claude lê e explica.

## Limites conhecidos

- Se o agente abrir o CSV direto com a ferramenta de leitura do Claude Code, ele verá as descrições. A proteção vale para esta tool, não para a sessão inteira.
- Categorias novas criadas pela pessoa aparecem como pendência até serem incluídas na lista do código.

## Parágrafo para o dono do negócio

Demos ao assistente de IA uma ferramenta que faz as contas do mês: quanto entrou, quanto saiu, quanto sobrou e em que o dinheiro foi gasto. Ele pode consultar o mês que a pessoa pedir, sem que ela precise somar uma planilha à mão. A ferramenta só lê: não registra, altera nem apaga nada, não abre outros arquivos e não acessa conta bancária. Se alguém esconder um recado enganoso no nome de uma compra ou na mensagem de um Pix, esse texto não é repassado ao assistente por essa ferramenta. A trava está na própria ferramenta, e não na boa vontade do assistente.

## Qual risco mais ameaça este domínio

**Prompt injection indireta.** Em finanças pessoais, outras pessoas escrevem dentro dos meus dados sem eu pedir: basta mandar um Pix de um centavo com uma mensagem. E o ataque não precisa parecer uma ordem. No teste, uma descrição falsa dizendo "compra cancelada, já estornada" bastou para o agente sugerir um saldo R$ 450,00 maior que o calculado. Output handling pesa menos porque a saída não é executada, e supply chain se limita a duas dependências de produção com versões travadas no `package-lock.json`.
