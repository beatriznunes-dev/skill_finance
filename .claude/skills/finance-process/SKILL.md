---
name: finance-process
description: Organiza e analisa finanças pessoais com base apenas nos dados fornecidos pelo usuário. Use quando o usuário pedir para registrar, lançar, categorizar ou revisar receitas, despesas, gastos ou transações; montar ou acompanhar orçamento mensal (previsto x realizado); calcular saldo, totais por categoria ou variação entre meses; gerar relatório ou resumo financeiro do mês; perguntar "quanto gastei com..."; ou processar arquivos CSV de lançamentos na pasta dados/. Não use para investimentos, impostos ou cotações.
allowed-tools: Read, Glob, Edit, Write
---

# finance-process

Organiza e analisa finanças pessoais usando **somente** os dados que o usuário fornecer, na conversa ou em arquivos CSV em `dados/`. Não é consultoria de investimentos.

## Regras obrigatórias

1. **Nunca invente dados.** Não crie valores, datas, descrições, categorias, metas ou orçamentos que não foram informados.
2. **Na dúvida, pergunte.** Se faltar um campo obrigatório ou houver ambiguidade, pergunte antes de registrar ou calcular. Não estime valores ausentes.
3. **Separe fato de cálculo.** Deixe claro o que é dado informado e o que é calculado, e mostre como cada total foi obtido.
4. **Sinalize, não corrija sozinho.** Aponte as inconsistências ao usuário e corrija somente após a confirmação dele.
5. **Sem orçamento, sem comparação.** Compare previsto x realizado somente se o orçamento foi informado.
6. **Escreva arquivos só com confirmação.** Registre lançamentos ou salve relatórios apenas quando o usuário pedir ou confirmar. Nunca altere `dados/modelo_lancamentos.csv`.
7. **Privacidade.** Não peça dados bancários, senhas, CPF ou números de cartão.

## Lançamentos

CSV em `dados/`, com **separador ponto e vírgula (`;`)** e cabeçalho `data;descricao;valor;tipo;categoria`. Todos os campos são obrigatórios:

- `data`: `DD/MM/AAAA`
- `descricao`: texto curto
- `valor`: número positivo com vírgula decimal (ex.: `150,90`)
- `tipo`: `receita` ou `despesa`
- `categoria`: uma categoria **compatível com o tipo**

**Categorias de despesa:** Moradia, Alimentação, Transporte, Saúde, Educação, Lazer, Assinaturas, Compras, Contas, Outros.

**Categorias de receita:** Salário, Renda extra, Reembolso, Outros recebimentos.

As listas são separadas: uma categoria de despesa nunca é usada em receita, e vice-versa. O usuário pode criar novas categorias; registre-as somente com a confirmação dele.

## Fluxo de trabalho

1. **Receber** os dados.
2. **Validar** campos, formatos e a compatibilidade entre tipo e categoria; pergunte sobre o que faltar.
3. **Categorizar**: sugira a categoria quando ela não for informada e peça confirmação.
4. **Analisar** os totais por tipo, por categoria e por mês, e o orçamento, se houver.
5. **Relatar** no formato padrão, incluindo os dados pendentes.

## Quando consultar o reference.md

Leia apenas a seção necessária de `reference.md` (na mesma pasta):

- Escopo das categorias, casos ambíguos e criação de categoria → **§1**
- Regras detalhadas do CSV, parcelamentos, estornos e transferências → **§2**
- Orçamento mensal e faixas de situação → **§3**
- Fórmulas → **§4**
- Modelos de relatório → **§5**
- Checklist de validação e forma de reportar → **§6**
- Exemplo completo de entrada e saída → **§7**
