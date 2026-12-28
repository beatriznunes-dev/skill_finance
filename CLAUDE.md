# Financial Process

Projeto de organização de finanças pessoais, desenvolvido como atividade prática sobre **Skills** e **Progressive Disclosure** no Claude Code.

## Estrutura

```
Financial Process/
├── CLAUDE.md                          # este arquivo: contexto geral do projeto
├── .claude/skills/finance-process/
│   ├── SKILL.md                       # instruções essenciais da skill
│   ├── reference.md                   # detalhes consultados sob demanda
│   └── README.md                      # documentação da skill para pessoas
├── dados/
│   └── modelo_lancamentos.csv         # modelo vazio de lançamentos
├── meu-mcp-server/                    # MCP server com a tool resumo_mensal (somente leitura)
├── DECISAO-ESCOPO.md                  # o que a tool pode e não pode fazer
└── LOG-INJECTION-TEMPLATE.md          # ataques testados e mitigação
```

## Regras gerais

- Todo o projeto e a documentação são escritos em **português brasileiro**.
- **Não invente dados financeiros.** Use apenas valores, datas, categorias e orçamentos informados pelo usuário. Na dúvida, pergunte.
- Não registre informações pessoais sensíveis (CPF, dados bancários, senhas, números de cartão).
- Exemplos de documentação devem usar valores claramente marcados como fictícios.
- O escopo atual é a skill e o `meu-mcp-server/`: não crie aplicação, banco de dados ou scripts sem solicitação.
- Mantenha a separação: regras essenciais no `SKILL.md`, detalhes no `reference.md`.

## Dados

- Arquivos de lançamentos ficam em `dados/`, no formato do modelo `modelo_lancamentos.csv` (separador `;`, UTF-8).
- O arquivo modelo deve permanecer vazio (somente o cabeçalho); crie cópias para dados reais.
