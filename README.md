# EVOLUÇÃO — Meu Projeto de Vida

Sistema de gestão pessoal, metas, produtividade e desenvolvimento pessoal
de **Mateus Mota Oliveira**, para 2027. **Fase 1 — Estrutura essencial.**

> Status: estrutura pronta e verificada na planilha. O backend (`Code.gs`)
> está escrito e revisado, mas **ainda não foi publicado como Web App** —
> a publicação é um passo do Mateus (ou com autorização dele), conforme
> abaixo. Não há repositório GitHub criado nesta fase.

## 1. O que foi entregue na Fase 1

### Planilha (banco de dados)

- **Nome:** EVOLUÇÃO — Meu Projeto de Vida
- **ID:** `13WJZSUXDfbv4TGQPcTRWs4q__Yvh6NnoFyvOSYF9qm8`
- **Link:** https://docs.google.com/spreadsheets/d/13WJZSUXDfbv4TGQPcTRWs4q__Yvh6NnoFyvOSYF9qm8/edit
- **Fuso:** America/Sao_Paulo | **Moeda:** BRL | **Ano:** 2027

Abas criadas (17), todas com cabeçalho em pt-BR e coluna `id` única:

| Aba | Conteúdo | Linhas iniciais |
|---|---|---|
| Config | usuário, ano, fuso, moeda, índice 0–100, 3 prioridades de foco, 4 ciclos trimestrais, id da planilha de gastos (referência) | 16 |
| Areas | 6 áreas da vida | 6 |
| Metas | 48 metas iniciais de 2027 (sugestões editáveis) | 48 |
| HistoricoMetas | histórico de atualizações de metas | só cabeçalho |
| Habitos | 8 hábitos iniciais | 8 |
| RegistrosHabitos | registros diários de hábitos | só cabeçalho |
| Financas | lançamentos financeiros do EVOLUÇÃO | só cabeçalho |
| Dividas | dívidas e parcelamentos | só cabeçalho |
| IndicadoresEmpresa | indicadores mensais da MM iPhones | só cabeçalho |
| Saude | peso, medidas, sono, disposição | só cabeçalho |
| Diario | diário pessoal e conquistas | só cabeçalho |
| Projetos | 4 ciclos trimestrais + Estacionamento de Ideias | 5 |
| Tarefas | 3 tarefas da Central de Foco | 3 |
| Conquistas | linha do tempo de conquistas | só cabeçalho |
| Alertas | alertas gerados pelo sistema | só cabeçalho |
| Relatorios | histórico de relatórios mensais | só cabeçalho |
| Logs | log de operações do backend | só cabeçalho |

**Verificação feita em 2026-12-11:** planilha lida de volta após a escrita —
17 abas confirmadas; aba Metas com 49 linhas (cabeçalho + 48 metas);
todas as 48 metas com status `não avaliada`; Config, Habitos, Projetos,
Areas e Tarefas conferidos linha a linha.

### Metas cadastradas (48)

- **Financeiro pessoal (8):** quitar dívidas de consumo; reserva de
  R$ 10.000; guardar todos os meses; controlar entradas e saídas;
  recuperar crédito; evitar novas dívidas; aumentar patrimônio líquido;
  separar finanças pessoais das empresariais.
- **MM iPhones (11):** inaugurar/consolidar a loja; formalizar a empresa;
  formalizar a relação entre sócios; lucro líquido mensal de R$ 5.000;
  100 avaliações positivas; 6 meses consecutivos de lucro; processos;
  reserva empresarial; marketing; vendas; empresa sem depender só dele.
- **Carreira — Trix Investimentos (8):** liderança; indicadores de
  atendimento; melhorias na experiência do cliente; automação; registro
  de entregas; portfólio; gerar mais renda; condições para eventual
  transição — **sem data obrigatória de saída**.
- **Saúde (7):** treino 4x/semana; reduzir gordura com saúde; alimentação;
  sono 7–8h; check-up; disposição; hábitos saudáveis o ano todo.
- **Desenvolvimento pessoal (7):** inglês 20 min/dia; conversação;
  6 livros; vendas e negociação; gestão empresarial; aplicar o
  conhecimento; disciplina e concentração.
- **Relacionamento (7):** organizar a casa nova; planejar o futuro com a
  noiva; uma viagem juntos; momentos semanais de qualidade; equilíbrio
  trabalho/família/descanso; comemorar conquistas; lazer sem trabalho.

Valores atuais estão em branco e o status é **`não avaliada`** em todas.
Falta de dados **não** é fracasso: metas sem dados ficam fora do índice
(ver §3). Os valores são sugestões — o Mateus pode editar qualquer
campo direto na planilha.

### Hábitos (8)

Treino, estudo de inglês, leitura, alimentação equilibrada, sono de 7–8h,
controle financeiro, tempo de qualidade com a noiva, planejamento diário.

### Central de Foco

1. Construir segurança financeira.
2. Transformar a MM iPhones em uma empresa lucrativa.
3. Melhorar minha saúde e qualidade de vida.

Registradas em `Config` (prioridadeFoco1–3) e como tarefas em `Tarefas`.

### Ciclos trimestrais de 2027

- **T1 (jan–mar) — Organização e estrutura:** inaugurar a loja, organizar
  a casa, mapear dívidas, estabelecer hábitos.
- **T2 (abr–jun) — Disciplina e crescimento:** aumentar vendas, reduzir
  dívidas, construir reserva, manter consistência.
- **T3 (jul–set) — Consolidação e expansão:** lucratividade, processos,
  delegação, avaliação da segurança financeira.
- **T4 (out–dez) — Colheita de resultados:** consolidar patrimônio,
  avaliar conquistas, preparar o próximo ano.

Registrados em `Config` (cicloT1–T4) e como projetos em `Projetos`.

## 2. Arquitetura

```
WhatsApp (Muse) ──interpreta──> Planilha EVOLUÇÃO (Google Sheets)
                                        ▲  │
                                        │  │ Apps Script (Code.gs)
                                        │  ▼
                              Web App (doPost/doGet, com token)
                                        ▲
                              Frontend (Fase 1: não existe ainda)
```

- **Banco de dados:** Google Sheets (esta planilha).
- **Backend:** Google Apps Script (`Code.gs`), funções `doGet`/`doPost`.
- **Frontend:** ainda não construído (Fase 1 cobre estrutura + backend;
  a interface web é o próximo passo, antes ou junto da Fase 2).
- **Planilha de gastos atual (Controle Financeiro):** **não foi alterada
  nem lida nesta fase**. Em `Config` ficou registrada apenas a referência
  ao id dela, marcada como somente leitura. A integração financeira real
  (ler Gastos e evitar lançamentos duplicados) é Fase 2/4.

## 3. Índice de evolução 0–100 (transparente)

Implementado em `calcularIndice()` no `Code.gs`:

1. Para cada meta **avaliada** (com `valorAtual` e `valorDesejado`
   numéricos):
   - `realizado = (atual − inicial) / (desejado − inicial)`, limitado a 0–1.
   - `esperado = dias decorridos / dias totais` do período
     (início → prazo) até a data atual.
   - `desempenho = min(1, realizado / esperado)` (se esperado = 0, usa
     o realizado).
2. **Índice = média ponderada por `peso` dos desempenhos × 100.**
3. Metas **sem dados** (`não avaliada`) e metas sem meta numérica
   **não entram no cálculo** e são listadas em `naoAvaliadas` no retorno,
   para conferência.
4. O retorno expõe o cálculo por meta (`progressoRealizado`,
   `progressoEsperado`, `diferenca`, `desempenho`), então qualquer número
   do dashboard pode ser auditado na planilha.

Exemplo: meta anual de R$ 10.000 de reserva, com R$ 2.500 guardados em
30/06 (metade do ano): realizado = 25%, esperado = 50% →
desempenho = 50%. O índice não espera o fim do ano para cobrar.

## 4. Backend — `Code.gs`

Ações disponíveis via `doPost` (JSON `{token, acao, dados}`):

| Ação | O que faz |
|---|---|
| `dashboard` | índice, metas por status, desempenho por área, foco |
| `listarMetas` | lista metas (opcional: por área) |
| `criarMeta` | cria meta (status inicial `não avaliada`) |
| `atualizarMeta` | atualiza `valorAtual`, grava `HistoricoMetas`, recalcula status |
| `listarHabitos` | hábitos ativos |
| `registrarHabito` | registra hábito do dia; se já existir, atualiza (sem duplicar) |
| `resumoHabitos` | consistência por hábito no mês |
| `projecao` | projeção simples de uma meta (premissa: ritmo constante) |
| `foco` | 3 prioridades anuais + 4 ciclos |
| `exportar` | cria cópia de backup no Drive e devolve a URL |

Segurança: o token fica nas **Script Properties** (`API_TOKEN`), nunca no
código. Sem token válido, nenhuma leitura nem escrita acontece.
Validação: metas exigem nome e área; hábitos exigem id válido; registros
de hábito são únicos por hábito/dia; o log nunca quebra a operação.

## 5. Como publicar o Apps Script como Web App

1. Abra https://script.google.com e crie um projeto (conta
   mateusmota140300@gmail.com).
2. Cole o conteúdo de `Code.gs` no editor.
3. **Project Settings → Script Properties**, adicione:
   - `SPREADSHEET_ID` = `13WJZSUXDfbv4TGQPcTRWs4q__Yvh6NnoFyvOSYF9qm8`
   - `API_TOKEN` = um token longo gerado por você (ex.: 32+ caracteres
     aleatórios). Guarde-o fora do código.
4. **Deploy → New deployment → Web app.**
   - Execute as: **Me** (sua conta).
   - Who has access: **Anyone** (o token da etapa 3 é o que protege o
     acesso — o link sozinho não autoriza nada).
5. Copie a URL do Web App (`.../exec`). É ela que o frontend vai chamar.
6. Para atualizar o código depois: **Deploy → Manage deployments → ✎ →
   Version → New version → Deploy**.

## 6. Gatilhos automáticos (configurar no Apps Script)

Em **Triggers (relógio) → Add Trigger**, após a publicação:

| Função | Frequência | Para quê |
|---|---|---|
| `backupSemanal` | semanal (ex.: domingo, 23h) | cópia de backup da planilha no Drive |
| `alertasInteligentes` | **diário** (ex.: 7h) | alertas de atraso, hábito parado, orçamento e vencimento — Fase 3 |
| `relatorioMensalEmail` | **mensal, dia 1** (ex.: 8h) | relatório do mês anterior por e-mail — Fase 3 |
| `revisaoSemanal` | **semanal, domingo 19h** | prepara o texto da revisão (não envia nada) — Fase 3 |
| `mentor` e `projecoes` | sob demanda (executar no editor) | análise e projeções — Fase 3 |

Detalhes, limites e o que **não** foi automatizado: ver **§13 — Fase 3**.

## 7. Backup e exportação

- **Manual:** ação `exportar` da API, ou no Drive: botão direito na
  planilha → Fazer uma cópia.
- **Automático:** gatilho `backupSemanal` (ver §6). As cópias ficam no
  Drive com o nome `EVOLUÇÃO — Backup AAAA-MM-DD HH:mm`.
- **Exportar todos os dados:** Arquivo → Fazer download → `.xlsx` ou
  `.csv` por aba; ou usar a ação `exportar` (cópia integral).
- **Recuperação:** abrir a cópia de backup e trocar o `SPREADSHEET_ID`
  nas Script Properties (ou renomear a cópia e seguir usando).

## 8. Viabilidade do WhatsApp / “Mute” — sem simulação

- **Não foi encontrada uma integração chamada “Mute” para WhatsApp com
  documentação ou API confirmada.** Nenhuma integração desse nome foi
  implementada, e nenhuma funcionalidade de WhatsApp foi simulada neste
  projeto.
- **Via real hoje:** o próprio **Muse, aqui no WhatsApp**. O Mateus
  manda mensagens naturais (“treinei hoje”, “guardei R$ 300 na reserva”),
  o Muse interpreta, confirma antes de registrar quando houver
  ambiguidade e grava na planilha (o mesmo fluxo já usado no controle
  de gastos). É a via que já funciona, sem custo e sem nova conta.
- **Via oficial futura (Fase 4, com autorização do Mateus):** a
  **WhatsApp Cloud API da Meta**. Exige número de telefone empresarial,
  token de acesso e um webhook (um endpoint do Apps Script ou de um
  servidor) para receber e responder mensagens. Não é gratuita em
  escala (a Meta cobra por conversa, conforme a tabela vigente) e exige
  cadastro empresarial — por isso ficou para a Fase 4, e não foi
  configurada agora.
- **E-mail:** o envio de relatórios por Gmail via Apps Script
  (`MailApp`) é tecnicamente viável e entra na Fase 3, respeitando os
  limites abaixo.

## 9. Limites do Google Apps Script (reais, a respeitar)

- Execução: **6 minutos** por execução (conta gratuita).
- E-mails: **100 destinatários/dia** via `MailApp` (conta gratuita).
- Chamadas de URL: **20.000/dia**; planilha: leitura/escrita em lotes
  é recomendada para não estourar cotas.
- O Web App responde em segundos; para relatórios longos, dividir o
  trabalho em execuções menores ou usar gatilhos.
- A planilha tem limite prático de ~10 milhões de células — mais que
  suficiente para este uso.

## 10. Custos

- **Google Sheets + Apps Script + Web App: R$ 0 recorrente.**
- WhatsApp via Muse (neste chat): sem custo adicional.
- WhatsApp Cloud API (Fase 4, se adotada): cobrança da Meta por
  conversa — valores conforme a tabela vigente na época; nada foi
  contratado.
- GitHub (se adotado): gratuito para repositórios privados pessoais.

## 11. Segurança

- Nenhuma senha, token ou credencial está neste código nem na planilha.
- O token da API vive nas Script Properties do projeto Apps Script.
- O Web App exige o token em cada chamada; o link sozinho não dá
  acesso aos dados.
- A planilha **não foi compartilhada** com ninguém nesta fase. Para
  usar o app no celular e no computador, basta abrir o link da planilha
  com a conta do Mateus (ou a URL do Web App, após a publicação).
- **Não exponha** `SPREADSHEET_ID` e `API_TOKEN` em repositório público
  no GitHub. Se o código for versionado, use `.gitignore` para arquivos
  de configuração e guarde segredos fora do repositório.

## 12. O que ficou para as próximas fases

- **Fase 2 — Gestão pessoal:** interface web (dashboard com cards,
  gráficos, barras de progresso, modo claro/escuro, menu inferior);
  módulo financeiro completo (renda, despesas, dívidas, reserva,
  patrimônio) com **integração somente leitura** com a planilha
  Controle Financeiro; saúde; carreira; MM iPhones (indicadores
  somente leitura, sem alterar o sistema empresarial); diário;
  conquistas.
- **Fase 3 — Inteligência e automações:** implementada em `Code-v2.gs`
  (ver §13): alertas, relatório mensal por e-mail (assunto
  `EVOLUÇÃO | Meu desempenho — Mês/Ano`), projeções, mentor pessoal
  com análise baseada em dados e revisão semanal de domingo às 19h
  (prepara o texto; o envio continua sendo feito pela Motinha no
  WhatsApp). **Pendente:** colar o `Code-v2.gs` no mesmo projeto
  Apps Script e configurar os gatilhos (§6/§13).
- **Fase 4 — Integrações:** WhatsApp Cloud API (com autorização),
  e-mail, sistema da MM iPhones.
- **Fase 5 — Validação:** testes, segurança, correção de erros,
  otimização e documentação final.
- **Pendente de decisão do Mateus:** publicar o Web App (§5); criar
  repositório GitHub (não criado nesta fase); preencher os valores
  iniciais reais (dívidas, reserva atual, peso, gordura) — hoje as
  metas estão como sugestões, com `valorAtual` em branco.

## 13. Fase 3 — Inteligência (Code-v2.gs)

**Status:** código escrito e com sintaxe verificada (`node --check`) e
teste de lógica no cenário "planilha vazia" (ver abaixo). **Ainda não
foi colado no Apps Script nem testado contra a planilha real** — isso
depende da publicação (§5) e dos gatilhos abaixo.

### Como instalar

1. No **mesmo projeto Apps Script** onde está o `Code.gs` (Fase 1),
   crie um segundo arquivo chamado `Code-v2.gs` e cole o conteúdo.
2. **Não sobrescreva o `Code.gs`** e não copie o `Code-v2.gs` para um
   projeto vazio: ele reutiliza os helpers do `Code.gs` (`_lerAba`,
   `_anexar`, `calcularIndice`, `projecao`, `resumoHabitos`, `dashboard`)
   e as constantes `CONFIG`/`ABAS`. Não há nenhuma declaração duplicada
   entre os dois arquivos.
3. As Script Properties continuam as mesmas (`SPREADSHEET_ID`,
   `API_TOKEN`). Nenhuma senha, token ou credencial está no código.
4. As funções da Fase 3 **não** entram no `doPost` nesta fase. Para
   expô-las no Web App depois, basta acrescentar um caso no `switch`
   do `doPost` (`Code.gs`) chamando `dispatchFase3(acao, dados)` —
   a função já existe no `Code-v2.gs` para isso.

### Funções

| Função | O que faz | Retorno |
|---|---|---|
| `alertasInteligentes()` | Gera alertas na aba `Alertas`: meta atrasada vs progresso esperado (realizado 10+ p.p. abaixo do esperado) ou com prazo vencido; hábito sem registro há 3+ dias; orçamento estourado (só se houver orçamento por categoria); meta vencendo em até 30 dias. Não duplica o mesmo alerta no mesmo dia. | resumo `{alertasGerados, alertas, semDadosSuficientes}` |
| `relatorioMensalEmail(mes)` | Relatório do mês anterior (`mes` em `AAAA-MM`; sem parâmetro, usa o mês anterior) por `MailApp` para mateusmota140300@gmail.com, assunto `EVOLUÇÃO | Meu desempenho — Mês/Ano`, com resumo, índice, desempenho por pilar, metas, hábitos, financeiro, conquistas/dificuldades (a partir do `Diario`), metas em risco, projeção e o link da planilha. Registra o envio na aba `Relatorios`. | `{enviado, mes, assunto, semDadosSuficientes}` |
| `revisaoSemanal()` | Resumo da semana corrente (segunda a domingo): metas, hábitos, financeiro e treinos. **Retorna o texto e grava em `Relatorios`. Não envia e-mail nem mensagem sozinha.** | texto (string) |
| `mentor()` | Análise só com dados reais, no formato: o que aconteceu / meta prejudicada / evidência / causa (fato separado de hipótese) / o que fazer / ação prioritária. | texto (string) |
| `projecoes()` | Projeções com premissas explícitas (ritmo constante): reserva de R$ 10.000, quitação de dívidas (aba `Dividas`) e lucro da MM iPhones rumo a R$ 5.000/mês (aba `IndicadoresEmpresa`). | objeto `{reserva, dividas, lucroMM}` |
| `dispatchFase3(acao, dados)` | Despachante opcional para ligar a Fase 3 ao `doPost` no futuro. | conforme a ação |

### Regra de dados (vale para todas)

Falta de dados **nunca** é tratada como fracasso nem preenchida com
números inventados. Cada função, sem dados suficientes, diz isso
explicitamente ("sem dados suficientes") e indica o que registrar.
Exemplos: sem `valorAtual` nas metas não há alerta de atraso nem
índice; sem orçamento por categoria não há alerta de "orçamento
estourado"; sem parcela mensal não há data de quitação de dívidas;
`mentor()` sem dados devolve "Dados insuficientes, registre X".

### Gatilhos a configurar no Apps Script

Em **Triggers (relógio) → Add Trigger**, após a publicação:

| Função | Frequência | Observação |
|---|---|---|
| `alertasInteligentes` | diário (ex.: 7h) | escreve na aba `Alertas` |
| `relatorioMensalEmail` | mensal, dia 1 (ex.: 8h) | envia 1 e-mail para o Mateus; sem parâmetro usa o mês anterior |
| `revisaoSemanal` | semanal, **domingo 19h** | só prepara o texto e grava em `Relatorios`; o envio é feito pela Motinha no WhatsApp |
| `backupSemanal` | semanal (ex.: domingo, 23h) | já existia na Fase 1 (ver §6) |

### Limites

- **E-mails: 100 destinatários/dia via `MailApp`** (conta gratuita).
  O relatório mensal envia para **um único destinatário**
  (mateusmota140300@gmail.com), 1 vez por mês — muito abaixo do limite.
  Não há envio em massa nesta fase.
- Execução: 6 minutos por execução (conta gratuita). O relatório
  mensal lê as abas em lotes; se a planilha crescer muito, dividir o
  trabalho em execuções menores.
- A planilha **Controle Financeiro** continua **somente leitura e não
  é lida nem alterada** por este código. O financeiro da Fase 3 usa
  apenas a aba `Financas` do EVOLUÇÃO.

### Colunas esperadas

O código lê o cabeçalho real de cada aba e ignora colunas ausentes
(`_anexar()` só escreve nas colunas que existem), mas os alertas e
relatórios só funcionam bem com estes campos:

- `Alertas`: `id, data, tipo, severidade, titulo, detalhe, referenciaId, lido, criadoEm`
- `Relatorios`: `id, tipo, periodo, data, destinatario, assunto, resumo, conteudo, criadoEm`
- `Financas`: `id, data, tipo (entrada/saida), categoria, valor, descricao` (+ `orcamento`/`limite` por categoria, quando houver; ou chave `orcamento_<categoria>` em `Config`)
- `Dividas`: `id, credor, descricao, valorTotal, saldoDevedor, parcelaMensal, vencimento, status`
- `IndicadoresEmpresa`: `id, mes, receita, despesas, lucroLiquido, vendas`
- `Diario`: `id, data, texto, humor, conquista, dificuldade`
- `Saude`: `id, data, peso, sonoHoras, disposicao, treino`

### O que NÃO foi automatizado

- **Check-in diário via WhatsApp: continua sendo feito pela Motinha
  neste chat.** Não há integração "Mute" confirmada (ver §8) — nada
  foi simulado. O Mateus manda mensagens naturais, a Motinha
  interpreta e registra na planilha.
- **A revisão semanal não se envia sozinha:** `revisaoSemanal()`
  prepara o texto; quem envia no domingo às 19h é a Motinha, a partir
  desse texto.
- **Nenhum dado foi inventado ou preenchido:** hoje as abas
  `Financas`, `Dividas`, `IndicadoresEmpresa`, `Diario` e
  `RegistrosHabitos` estão vazias (só cabeçalho) e as 48 metas estão
  `não avaliada`. Nesse estado, as funções da Fase 3 devolvem
  "sem dados suficientes" — o comportamento correto até o Mateus
  começar a registrar valores, hábitos e o Diário.

### Testes feitos nesta fase

- `node --check` no `Code-v2.gs`: sintaxe OK.
- Verificação de colisão de declarações com `Code.gs`: nenhuma
  função ou constante duplicada.
- Teste de lógica com stubs dos serviços do Apps Script, simulando a
  planilha vazia: `mentor()` devolve "Dados insuficientes, registre…";
  `projecoes()` devolve os 3 blocos com `status: sem_dados` e o motivo;
  `relatorioMensalEmail('2026-11')` envia 1 e-mail com assunto correto,
  link da planilha e "sem dados suficientes" (sem números inventados);
  `revisaoSemanal()` devolve texto da semana 2026-12-07 a 2026-12-13
  sem enviar nenhum e-mail; `alertasInteligentes()` gera 0 alertas
  falsos e registra as verificações sem dados.
- **Pendente:** teste real contra a planilha (colar no Apps Script,
  rodar cada função no editor e conferir as abas `Alertas` e
  `Relatorios`); configurar os gatilhos; publicar nova versão do
  Web App.
