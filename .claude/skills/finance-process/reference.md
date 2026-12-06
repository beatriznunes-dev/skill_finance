# finance-process — Referência detalhada

Este arquivo complementa o `SKILL.md`. Consulte apenas a seção necessária para a tarefa atual. As regras obrigatórias do `SKILL.md` (não inventar dados, perguntar na dúvida, separar fato de cálculo) valem para todas as seções.

## Sumário

1. Categorias
2. Formato dos dados
3. Orçamento mensal
4. Fórmulas
5. Relatórios
6. Inconsistências
7. Exemplo completo

---

## 1. Categorias

As categorias se dividem em **duas listas separadas**: categorias de despesa (usadas apenas com `tipo = despesa`) e categorias de receita (usadas apenas com `tipo = receita`). Uma categoria nunca pertence às duas listas.

### 1.1 Categorias de despesa

| Categoria | O que inclui | Exemplos de lançamentos |
|---|---|---|
| Moradia | Custos do local onde se mora | aluguel, condomínio, IPTU, manutenção da casa |
| Alimentação | Comida e bebida | supermercado, feira, restaurante, delivery, padaria |
| Transporte | Deslocamento | combustível, transporte público, aplicativo de corrida, estacionamento, manutenção do veículo |
| Saúde | Cuidados com a saúde | plano de saúde, consultas, exames, farmácia |
| Educação | Estudo e capacitação | mensalidade, cursos, livros, material escolar |
| Lazer | Entretenimento e passeios | cinema, shows, viagens, bares, hobbies |
| Assinaturas | Serviços recorrentes por assinatura | streaming, aplicativos, academia, clubes de assinatura |
| Compras | Bens não essenciais ou duráveis | roupas, eletrônicos, utensílios, presentes |
| Contas | Serviços básicos e tarifas | energia, água, gás, internet, telefone, tarifas bancárias |
| Outros | O que não se encaixa nas demais | usar com moderação; sugerir categoria melhor quando possível |

### 1.2 Categorias de receita

| Categoria | O que inclui | Exemplos de lançamentos |
|---|---|---|
| Salário | Remuneração recorrente do trabalho principal | salário, pró-labore, 13º salário, férias |
| Renda extra | Ganhos eventuais ou de atividades complementares | trabalho freelance, venda de itens usados, bicos |
| Reembolso | Devolução de um valor já gasto | estorno de compra, reembolso do plano de saúde, reembolso de despesas de trabalho |
| Outros recebimentos | Entradas que não se encaixam nas demais | presentes em dinheiro, prêmios; sugerir categoria melhor quando possível |

### 1.3 Casos ambíguos

- Internet e telefone → **Contas** (mesmo sendo mensais, são serviços básicos, não assinaturas).
- Academia → **Assinaturas** se for mensalidade recorrente; **Saúde** se o usuário preferir. Pergunte uma vez e mantenha a escolha.
- Farmácia com itens de higiene → **Saúde**, salvo indicação contrária.
- Compra em supermercado com itens diversos → **Alimentação**, salvo indicação contrária.
- Reembolso do plano de saúde → receita em **Reembolso**, não em Saúde (Saúde é categoria de despesa).
- Se a descrição não permitir decidir, pergunte. Não use **Outros** nem **Outros recebimentos** apenas para evitar a pergunta.

### 1.4 Criação de nova categoria

1. O usuário solicita a nova categoria, ou a skill sugere uma e o usuário aceita.
2. Confirme o nome (com inicial maiúscula e acentuação correta), se a categoria é **de despesa ou de receita**, e uma descrição curta do que ela inclui.
3. Verifique se ela não duplica uma categoria existente (ex.: "Mercado" já é coberto por Alimentação).
4. Passe a usar a nova categoria a partir da confirmação. Pergunte se lançamentos antigos devem ser reclassificados; não reclassifique por conta própria.

---

## 2. Formato dos dados

### 2.1 Arquivo CSV

- Local: pasta `dados/` na raiz do projeto.
- Modelo: `dados/modelo_lancamentos.csv`. Para usar, copie o modelo com outro nome (ex.: `lancamentos_2026-01.csv`) e mantenha o modelo vazio.
- Separador: ponto e vírgula (`;`), padrão em planilhas configuradas em português, já que a vírgula é usada como separador decimal.
- Codificação: UTF-8.
- Cabeçalho obrigatório, nesta ordem: `data;descricao;valor;tipo;categoria`.

### 2.2 Regras dos campos

| Campo | Regra | Válido | Inválido |
|---|---|---|---|
| `data` | `DD/MM/AAAA`, data existente | `05/03/2026` | `2026-03-05`, `31/02/2026` |
| `descricao` | texto curto, sem `;` | `Supermercado` | vazio |
| `valor` | número positivo, vírgula decimal, sem `R$` e sem separador de milhar | `1250,00` | `R$ 1.250,00`, `-50,00` |
| `tipo` | `receita` ou `despesa` (minúsculo) | `despesa` | `saida`, `D` |
| `categoria` | categoria padrão ou criada com confirmação, compatível com o `tipo` | `Alimentação` (despesa), `Salário` (receita) | `comida` (não cadastrada), `Salário` com `tipo = despesa` |

O sinal do lançamento vem do campo `tipo`, não do valor. Se o usuário enviar valores negativos, pergunte se representam despesas antes de converter.

### 2.3 Casos especiais

- **Parcelamentos:** registre uma linha por parcela, na data de cada vencimento, com a descrição indicando a parcela (ex.: `Notebook (3/10)`). Não crie parcelas futuras sem que o usuário informe a quantidade e o valor.
- **Estornos e reembolsos:** registre como `receita` na categoria **Reembolso**, com a descrição indicando a origem (ex.: `Estorno - Loja X`). A despesa original não é apagada nem alterada.
- **Transferências entre contas próprias:** não são receita nem despesa. Pergunte ao usuário e não as inclua nos totais.
- **Valores em outra moeda:** registre somente se o usuário informar o valor convertido em reais. Não use cotações estimadas.

---

## 3. Orçamento mensal

### 3.1 Estrutura

O orçamento é definido pelo usuário, por mês e por categoria de despesa:

| Mês | Categoria | Valor previsto (R$) |
|---|---|---|
| MM/AAAA | nome da categoria | valor informado pelo usuário |

- Categorias sem valor previsto aparecem no relatório como "sem orçamento definido", nunca com valor zero presumido.
- Se o usuário informar apenas um orçamento total, compare apenas o total.
- Repetir o orçamento de um mês para outro só com confirmação do usuário.

### 3.2 Acompanhamento

Para cada categoria com orçamento: valor previsto, valor realizado, diferença, percentual utilizado e situação:

| Situação | Critério |
|---|---|
| Dentro do orçamento | percentual utilizado ≤ 80% |
| Atenção | > 80% e ≤ 100% |
| Acima do orçamento | > 100% |

O limite de 80% é um padrão; use outro se o usuário definir.

### 3.3 Referências opcionais

Métodos como a regra 50/30/20 (necessidades/desejos/poupança) podem ser **apresentados como referência apenas quando o usuário pedir**. Nunca aplique um método automaticamente nem trate como meta do usuário.

---

## 4. Fórmulas

Todos os cálculos usam apenas lançamentos do período analisado. Arredonde para 2 casas decimais apenas no resultado final.

| Indicador | Fórmula |
|---|---|
| Total de receitas | soma de `valor` onde `tipo = receita` |
| Total de despesas | soma de `valor` onde `tipo = despesa` |
| Saldo do período | total de receitas − total de despesas |
| Participação da categoria | despesas da categoria ÷ total de despesas × 100 |
| Comprometimento da renda | total de despesas ÷ total de receitas × 100 (só se receitas > 0) |
| Diferença do orçamento | previsto − realizado (positivo = sobrou; negativo = excedeu) |
| Percentual do orçamento utilizado | realizado ÷ previsto × 100 (só se previsto > 0) |
| Variação entre meses | (mês atual − mês anterior) ÷ mês anterior × 100 (só se mês anterior > 0) |

Quando um denominador for zero ou ausente, escreva "não aplicável" e explique o motivo. Não substitua por um valor estimado.

---

## 5. Relatórios

Formato monetário em relatórios: `R$ 1.234,56`. Todo relatório começa com o período e a origem dos dados (ex.: "Fonte: dados/lancamentos_2026-01.csv, 42 lançamentos").

### 5.1 Resumo mensal

```
## Resumo financeiro — MM/AAAA
Fonte: <arquivo ou "dados informados na conversa">

| Indicador | Valor |
|---|---|
| Total de receitas | R$ ... |
| Total de despesas | R$ ... |
| Saldo do período | R$ ... |
| Comprometimento da renda | ...% |

### Despesas por categoria
| Categoria | Total | Participação |
|---|---|---|
(ordenado do maior para o menor)

### Dados ausentes ou pendentes
(lista de lançamentos incompletos ou dúvidas; omitir a seção se não houver)
```

### 5.2 Orçamento: previsto x realizado

```
## Orçamento — MM/AAAA
| Categoria | Previsto | Realizado | Diferença | % utilizado | Situação |
|---|---|---|---|---|---|

Categorias sem orçamento definido: ...
```

### 5.3 Comparação entre meses

```
## Comparação — MM/AAAA x MM/AAAA
| Indicador ou categoria | Mês anterior | Mês atual | Variação |
|---|---|---|---|
```

Comente apenas o que os números mostram (ex.: "Alimentação aumentou 15%"). Não atribua causas que o usuário não informou.

---

## 6. Inconsistências

### 6.1 Checklist de validação

- [ ] Campos obrigatórios preenchidos
- [ ] Datas válidas e dentro do período analisado
- [ ] Valores positivos e no formato correto
- [ ] `tipo` igual a `receita` ou `despesa`
- [ ] Categoria existente (padrão ou criada com confirmação)
- [ ] Categoria compatível com o tipo (de despesa para `despesa`, de receita para `receita`)
- [ ] Arquivo CSV com separador `;` e o cabeçalho na ordem correta
- [ ] Possíveis duplicidades: mesma data, descrição e valor
- [ ] Transferências entre contas próprias identificadas
- [ ] Valores muito discrepantes do padrão do próprio usuário (apenas sinalizar)

### 6.2 Como reportar

Liste os problemas antes da análise, com a linha ou o lançamento afetado:

```
Encontrei 2 pontos para conferir antes de calcular:
1. Linha 7 — "Farmácia", 12/03/2026: valor ausente. Qual é o valor?
2. Linhas 10 e 11 — "Supermercado", 15/03/2026, R$ 230,00: possível duplicidade. São duas compras diferentes?
```

Se o usuário pedir a análise mesmo com pendências, calcule sem os lançamentos problemáticos e liste-os na seção "Dados ausentes ou pendentes".

---

## 7. Exemplo completo

> **Atenção:** todos os valores abaixo são **fictícios**, criados apenas para ilustrar o formato. Não os use como dados do usuário.

**Entrada (CSV):**

```
data;descricao;valor;tipo;categoria
01/01/2026;Salário;3000,00;receita;Salário
05/01/2026;Aluguel;1000,00;despesa;Moradia
10/01/2026;Supermercado;400,00;despesa;Alimentação
15/01/2026;Streaming;40,00;despesa;Assinaturas
20/01/2026;Farmácia;;despesa;Saúde
```

**Saída esperada:**

```
Encontrei 1 ponto para conferir:
1. Linha 6 — "Farmácia", 20/01/2026: valor ausente. Qual é o valor?

Calculando sem esse lançamento:

## Resumo financeiro — 01/2026
Fonte: dados informados (4 de 5 lançamentos válidos)

| Indicador | Valor | Cálculo |
|---|---|---|
| Total de receitas | R$ 3.000,00 | 3.000,00 |
| Total de despesas | R$ 1.440,00 | 1.000,00 + 400,00 + 40,00 |
| Saldo do período | R$ 1.560,00 | 3.000,00 − 1.440,00 |
| Comprometimento da renda | 48,00% | 1.440,00 ÷ 3.000,00 × 100 |

### Despesas por categoria
| Categoria | Total | Participação |
|---|---|---|
| Moradia | R$ 1.000,00 | 69,44% |
| Alimentação | R$ 400,00 | 27,78% |
| Assinaturas | R$ 40,00 | 2,78% |

### Dados ausentes ou pendentes
- Farmácia (20/01/2026): valor não informado.

Orçamento: não informado, por isso não há comparação previsto x realizado.
```