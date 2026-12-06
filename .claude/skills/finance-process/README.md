# Skill `finance-process`

Skill do Claude Code para organizar e analisar finanças pessoais: receitas, despesas, categorias de gastos, orçamento mensal e relatórios financeiros.

## Arquivos

| Arquivo | Função | Quando é carregado |
|---|---|---|
| `SKILL.md` | Instruções essenciais: regras obrigatórias, campos, categorias e fluxo de trabalho | Sempre que a skill é ativada |
| `reference.md` | Detalhes: descrição das categorias, formato do CSV, orçamento, fórmulas, modelos de relatório, validação e exemplo | Somente a seção necessária, sob demanda |
| `README.md` | Documentação para pessoas (este arquivo) | Não é usado pela skill |

## Progressive Disclosure

A skill é organizada em camadas, para carregar no contexto apenas o necessário:

1. **Metadados** (`name` e `description` no frontmatter do `SKILL.md`): sempre visíveis; servem para o Claude decidir quando ativar a skill.
2. **Instruções essenciais** (corpo do `SKILL.md`): carregadas quando a skill é ativada.
3. **Referência detalhada** (`reference.md`): consultada apenas na seção indicada pelo `SKILL.md` conforme a tarefa.

## Como usar

1. Copie `dados/modelo_lancamentos.csv` com outro nome (ex.: `dados/lancamentos_2026-01.csv`) e preencha seus lançamentos, ou cole os lançamentos diretamente na conversa.
2. Peça ao Claude, por exemplo:
   - "Categorize os lançamentos de `dados/lancamentos_2026-01.csv`."
   - "Gere o resumo financeiro de janeiro."
   - "Meu orçamento para Alimentação é R$ 800,00. Como estou neste mês?"
   - "Crie a categoria Pets para gastos com animais de estimação."

## Princípios

- A skill trabalha **somente com dados fornecidos pelo usuário**; nunca inventa valores, datas ou orçamentos.
- Quando falta informação, a skill **pergunta** em vez de supor.
- Os relatórios separam **dados informados** de **valores calculados** e mostram os cálculos.
- A skill não faz recomendações de investimento nem solicita dados bancários, senhas ou documentos pessoais.

## Ferramentas permitidas

`allowed-tools: Read, Glob, Edit, Write`

- `Read` e `Glob`: localizar e ler os arquivos CSV em `dados/`.
- `Edit` e `Write`: registrar lançamentos confirmados e salvar relatórios quando o usuário pedir.

Não há acesso a `Bash` nem à web: a skill não executa comandos nem envia dados para fora do projeto.
