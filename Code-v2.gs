/**
 * EVOLUÇÃO — Meu Projeto de Vida | Inteligência (Google Apps Script)
 * Fase 3 — Alertas, relatório mensal, revisão semanal, mentor e projeções
 * ------------------------------------------------------------------
 * Arquivo: Code-v2.gs — SEGUNDO arquivo do MESMO projeto Apps Script
 * que contém Code.gs (Fase 1). NÃO cole este arquivo sozinho num projeto
 * vazio: ele REUTILIZA os helpers de Code.gs (_lerAba, _anexar,
 * _atualizarPorId, _novoId, _agora, _hoje, _log, calcularIndice,
 * projecao, resumoHabitos, dashboard) e as constantes CONFIG e ABAS.
 * Não redefine nenhuma delas — em Apps Script todos os arquivos do
 * projeto partilham o mesmo escopo global.
 *
 * Planilha: EVOLUÇÃO — Meu Projeto de Vida
 * Spreadsheet ID: 13WJZSUXDfbv4TGQPcTRWs4q__Yvh6NnoFyvOSYF9qm8
 * Fuso: America/Sao_Paulo | Moeda: BRL | Ano: 2027
 * E-mail dos relatórios: mateusmota140300@gmail.com
 *
 * REGRA DE OURO DESTA FASE (vale para todas as funções abaixo):
 * falta de dados NUNCA é tratada como fracasso nem preenchida com
 * números inventados. Quando não há dados suficientes, a função diz
 * isso explicitamente ("sem dados suficientes") e indica o que
 * registrar para que a análise passe a existir.
 *
 * FUNÇÕES PÚBLICAS (ver README.md, seção "Fase 3"):
 *   alertasInteligentes()      — gera alertas na aba Alertas (gatilho diário)
 *   relatorioMensalEmail(mes)  — relatório do mês anterior por e-mail (dia 1)
 *   revisaoSemanal()           — texto da semana; GRAVA em Relatorios, NÃO envia
 *   mentor()                   — análise baseada só em dados reais (texto)
 *   projecoes()                — reserva, dívidas e lucro MM iPhones (objeto)
 *   dispatchFase3(acao, dados) — despachante opcional p/ ligar ao doPost (Fase 2)
 *
 * COLUNAS ESPERADAS (o código lê o cabeçalho real e ignora o que faltar;
 * _anexar() só escreve nas colunas que existem — ver README § Fase 3):
 *   Alertas:   id, data, tipo, severidade, titulo, detalhe, referenciaId, lido, criadoEm
 *   Relatorios: id, tipo, periodo, data, destinatario, assunto, resumo, conteudo, criadoEm
 *   Financas:  id, data, tipo (entrada/saida), categoria, valor, descricao
 *              (+ orcamento/limite por categoria, quando houver)
 *   Dividas:   id, credor, descricao, valorTotal, saldoDevedor, parcelaMensal,
 *              vencimento, status
 *   IndicadoresEmpresa: id, mes, receita, despesas, lucroLiquido, vendas
 *   Diario:    id, data, texto, humor, conquista, dificuldade
 *   Saude:     id, data, peso, sonoHoras, disposicao, treino
 * Se uma aba ainda só tem o cabeçalho, as funções informam "sem dados"
 * em vez de inventar qualquer número.
 */

// ------------------------------------------------------------------
// Configuração da Fase 3 (nada aqui é segredo: sem tokens/senhas)
// ------------------------------------------------------------------
const F3_EMAIL = 'mateusmota140300@gmail.com';
const F3_PLANILHA_URL = 'https://docs.google.com/spreadsheets/d/13WJZSUXDfbv4TGQPcTRWs4q__Yvh6NnoFyvOSYF9qm8/edit';
const F3_MESES_PT = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const F3_META_RESERVA = 10000; // R$ 10.000 — meta de reserva (ver aba Metas)
const F3_META_LUCRO_MM = 5000; // R$ 5.000/mês — meta de lucro líquido MM iPhones

// ------------------------------------------------------------------
// Helpers da Fase 3 (prefixo _f3_ para não colidir com Code.gs)
// ------------------------------------------------------------------

/** Lê uma aba sem quebrar a execução se ela estiver vazia/ausente. */
function _f3_lerSeguro(nome) {
  try {
    return _lerAba(nome);
  } catch (e) {
    _log('fase3', 'lerSeguro:' + nome, String(e && e.message || e));
    return [];
  }
}

/** Converte um valor para número; devolve null quando não é numérico. */
function _f3_num(v) {
  if (v === '' || v === null || v === undefined) return null;
  if (typeof v === 'number') return isNaN(v) ? null : v;
  const s = String(v).trim();
  // Formato pt-BR ("2.500,50"): remover separador de milhar, vírgula -> ponto.
  // Formato simples ("2500.50" ou "2500"): Number direto, sem tocar no ponto.
  const n = s.indexOf(',') >= 0
    ? Number(s.replace(/\./g, '').replace(',', '.'))
    : Number(s);
  return isNaN(n) ? null : n;
}

/** Extrai 'yyyy-MM-dd' de um valor de data (Date, string ou número). */
function _f3_dataISO(v) {
  if (v === '' || v === null || v === undefined) return '';
  if (v instanceof Date && !isNaN(v)) {
    return Utilities.formatDate(v, CONFIG.TIMEZONE, 'yyyy-MM-dd');
  }
  const s = String(v).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}

function _f3_diasEntre(aISO, bISO) {
  const a = new Date(aISO + 'T12:00:00');
  const b = new Date(bISO + 'T12:00:00');
  if (isNaN(a) || isNaN(b)) return null;
  return Math.round((b - a) / 86400000);
}

function _f3_fmtBRL(v) {
  if (v === null || v === undefined || isNaN(Number(v))) return 'sem dados';
  return 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function _f3_rotuloMes(mes) {
  // mes = 'yyyy-MM' -> 'dezembro/2026' (para o assunto do e-mail)
  const m = String(mes || '').match(/^(\d{4})-(\d{2})$/);
  if (!m) return String(mes || '');
  const nome = F3_MESES_PT[Number(m[2]) - 1] || m[2];
  return nome.charAt(0).toUpperCase() + nome.slice(1) + '/' + m[1];
}

function _f3_mesAnterior(refISO) {
  const ref = refISO ? new Date(refISO + 'T12:00:00') : new Date();
  const ano = ref.getFullYear();
  const mes = ref.getMonth(); // 0-11; mês anterior = mês atual - 1
  const d = new Date(ano, mes - 1, 1);
  return Utilities.formatDate(d, CONFIG.TIMEZONE, 'yyyy-MM');
}

/** Primeira coluna não vazia entre as candidatas (para abas de esquema flexível). */
function _f3_campo(linha, candidatos) {
  for (let i = 0; i < candidatos.length; i++) {
    const v = linha[candidatos[i]];
    if (v !== '' && v !== null && v !== undefined) return v;
  }
  return '';
}

/** Texto livre de uma linha do Diário, juntando os campos que existirem. */
function _f3_textoDiario(linha) {
  const partes = [];
  ['conquista', 'dificuldade', 'texto', 'conteudo', 'registro', 'descricao', 'observacao'].forEach(function (c) {
    if (linha[c]) partes.push(c + ': ' + String(linha[c]));
  });
  return partes.join(' | ');
}

/** Evita duplicar o mesmo alerta no mesmo dia (gatilho diário). */
function _f3_alertaJaExiste(hoje, tipo, titulo) {
  const existentes = _f3_lerSeguro(ABAS.alertas);
  return existentes.some(function (a) {
    return _f3_dataISO(a.data) === hoje && String(a.tipo) === tipo && String(a.titulo) === titulo;
  });
}

function _f3_registrarAlerta(tipo, severidade, titulo, detalhe, referenciaId) {
  const hoje = _hoje();
  if (_f3_alertaJaExiste(hoje, tipo, titulo)) return false;
  _anexar(ABAS.alertas, {
    id: _novoId('alerta'), data: hoje, tipo: tipo, severidade: severidade,
    titulo: titulo, detalhe: String(detalhe || '').slice(0, 500),
    referenciaId: referenciaId || '', lido: 'não', criadoEm: _agora(),
  });
  return true;
}

/** Registra um relatório (mensal/semanal) na aba Relatorios. */
function _f3_registrarRelatorio(tipo, periodo, assunto, resumo, conteudo, destinatario) {
  _anexar(ABAS.relatorios, {
    id: _novoId('rel'), tipo: tipo, periodo: periodo, data: _hoje(),
    destinatario: destinatario || '', assunto: assunto || '',
    resumo: String(resumo || '').slice(0, 500),
    conteudo: String(conteudo || '').slice(0, 5000), criadoEm: _agora(),
  });
}

/**
 * Desempenho de cada meta avaliada (reaproveita calcularIndice de Code.gs).
 * Devolve { detalhe, naoAvaliadas, indice } ou { erro } se não houver dados.
 */
function _f3_indiceSeguro() {
  try {
    const r = calcularIndice();
    return { detalhe: r.detalhe || [], naoAvaliadas: r.naoAvaliadas || [], indice: r.indice };
  } catch (e) {
    return { detalhe: [], naoAvaliadas: [], indice: null, erro: String(e && e.message || e) };
  }
}

// ------------------------------------------------------------------
// 1. Alertas inteligentes (gatilho diário recomendado)
// ------------------------------------------------------------------
/**
 * Gera alertas na aba Alertas:
 *  - meta atrasada vs progresso esperado (realizado >= 10 p.p. abaixo
 *    do esperado) ou com prazo vencido e não concluída;
 *  - hábito sem registro há 3+ dias;
 *  - orçamento estourado, SE houver orçamento por categoria em
 *    Financas (coluna orcamento/limite) ou em Config (orcamento_<categoria>);
 *  - meta com vencimento nos próximos 30 dias e não concluída.
 * Nunca inventa dados: cada verificação sem dados suficientes gera UM
 * registro informativo ("sem dados suficientes") em vez de alerta falso.
 * Retorna um resumo do que foi gerado.
 */
function alertasInteligentes() {
  const hoje = _hoje();
  const gerados = [];
  const semDados = [];
  const dataHoje = new Date(hoje + 'T12:00:00');

  // --- (a) Metas atrasadas vs esperado + vencidas + próximas do vencimento
  const metas = _f3_lerSeguro(ABAS.metas);
  const indice = _f3_indiceSeguro();
  if (!metas.length) {
    semDados.push('Metas: nenhuma meta cadastrada na aba Metas.');
  } else {
    const porId = {};
    indice.detalhe.forEach(function (d) { porId[d.id] = d; });
    metas.forEach(function (m) {
      const concluida = String(m.status) === 'concluída';
      if (concluida) return;
      const prazoISO = _f3_dataISO(m.prazo);
      const diasParaPrazo = prazoISO ? _f3_diasEntre(hoje, prazoISO) : null;
      // Atrasada vs progresso esperado (só metas avaliadas têm esse dado).
      const d = porId[m.id];
      if (d && (d.progressoEsperado - d.progressoRealizado) >= 10) {
        if (_f3_registrarAlerta('meta_atrasada', 'alta',
          'Meta atrasada: ' + m.nome,
          'Realizado ' + d.progressoRealizado + '% vs esperado ' + d.progressoEsperado +
          '% (diferença de ' + d.diferenca + ' p.p.). Área: ' + (m.area || '-') +
          '. Prazo: ' + (prazoISO || 'sem prazo') + '.', m.id)) {
          gerados.push({ tipo: 'meta_atrasada', meta: m.nome });
        }
      }
      // Prazo vencido (fato da coluna prazo, independe de valorAtual).
      if (diasParaPrazo !== null && diasParaPrazo < 0) {
        if (_f3_registrarAlerta('meta_vencida', 'alta',
          'Meta com prazo vencido: ' + m.nome,
          'Prazo era ' + prazoISO + ' (' + Math.abs(diasParaPrazo) +
          ' dia(s) atrás) e a meta não está concluída. Área: ' + (m.area || '-') + '.', m.id)) {
          gerados.push({ tipo: 'meta_vencida', meta: m.nome });
        }
      } else if (diasParaPrazo !== null && diasParaPrazo <= 30) {
        // Próxima do vencimento (30 dias).
        if (_f3_registrarAlerta('meta_vencimento_proximo', 'media',
          'Meta vence em ' + diasParaPrazo + ' dia(s): ' + m.nome,
          'Prazo: ' + prazoISO + '. Status atual: ' + (m.status || 'não avaliada') +
          '. Área: ' + (m.area || '-') + '.', m.id)) {
          gerados.push({ tipo: 'meta_vencimento_proximo', meta: m.nome });
        }
      }
    });
    if (!indice.detalhe.length) {
      semDados.push('Metas: nenhuma meta avaliada ainda (valorAtual em branco) — ' +
        'o alerta de atraso vs esperado só existe após registrar valores atuais.');
    }
  }

  // --- (b) Hábito sem registro há 3+ dias
  const habitos = _f3_lerSeguro(ABAS.habitos)
    .filter(function (h) { return String(h.ativo).toLowerCase() === 'sim'; });
  const regs = _f3_lerSeguro(ABAS.registrosHabitos);
  if (!habitos.length) {
    semDados.push('Hábitos: nenhum hábito ativo cadastrado.');
  } else if (!regs.length) {
    semDados.push('Hábitos: nenhum registro em RegistrosHabitos — ' +
      'não é possível saber há quantos dias cada hábito está sem registro.');
    _f3_registrarAlerta('sistema', 'info', 'Sem dados suficientes — Hábitos',
      'Nenhum registro de hábito até hoje. Registre os hábitos diariamente ' +
      'para que o alerta de 3+ dias sem registro passe a funcionar.', '');
  } else {
    habitos.forEach(function (h) {
      const rs = regs.filter(function (r) { return String(r.habitoId) === String(h.id); });
      if (!rs.length) {
        // Fato: nunca registrado. Não afirmar "3+ dias" sem data de início.
        if (_f3_registrarAlerta('habito_sem_registro', 'media',
          'Hábito sem nenhum registro: ' + h.nome,
          'Nenhum registro em RegistrosHabitos até hoje. Registre o hábito ' +
          'para acompanhar a consistência.', h.id)) {
          gerados.push({ tipo: 'habito_sem_registro', habito: h.nome });
        }
        return;
      }
      const ultimo = rs.map(function (r) { return _f3_dataISO(r.data); })
        .filter(Boolean).sort().pop();
      const diasSem = ultimo ? _f3_diasEntre(ultimo, hoje) : null;
      if (diasSem !== null && diasSem >= 3) {
        if (_f3_registrarAlerta('habito_sem_registro', 'media',
          'Hábito sem registro há ' + diasSem + ' dias: ' + h.nome,
          'Último registro em ' + ultimo + '. Meta semanal: ' +
          (h.metaSemanal || 'não informada') + '.', h.id)) {
          gerados.push({ tipo: 'habito_sem_registro', habito: h.nome });
        }
      }
    });
  }

  // --- (c) Orçamento estourado — SÓ se houver orçamento por categoria
  const financas = _f3_lerSeguro(ABAS.financas);
  const mesAtual = hoje.slice(0, 7);
  if (!financas.length) {
    semDados.push('Finanças: aba Financas vazia — nenhum lançamento e nenhum ' +
      'orçamento para comparar. (A planilha Controle Financeiro é somente ' +
      'leitura e não é lida por esta função.)');
    _f3_registrarAlerta('sistema', 'info', 'Sem dados suficientes — Finanças',
      'Aba Financas sem lançamentos. Registre entradas, saídas e o orçamento ' +
      'por categoria para ativar o alerta de orçamento estourado.', '');
  } else {
    // Orçamento por categoria: coluna orcamento/limite em Financas ou
    // chave orcamento_<categoria> em Config. Sem nenhuma das duas: sem alerta.
    const cfg = _f3_lerSeguro(ABAS.config);
    const orcamentoCfg = {};
    cfg.forEach(function (r) {
      if (String(r.chave || '').indexOf('orcamento_') === 0) {
        orcamentoCfg[String(r.chave).slice(10)] = _f3_num(r.valor);
      }
    });
    const gastosPorCat = {};
    const orcamentoPorCat = {};
    financas.forEach(function (f) {
      const dataISO = _f3_dataISO(f.data);
      if (dataISO.slice(0, 7) !== mesAtual) return;
      const tipo = String(_f3_campo(f, ['tipo']) || '').toLowerCase();
      const ehSaida = tipo.indexOf('saida') >= 0 || tipo.indexOf('saída') >= 0 ||
        tipo.indexOf('despesa') >= 0 || tipo.indexOf('gasto') >= 0;
      if (!ehSaida) return;
      const cat = String(_f3_campo(f, ['categoria']) || 'Sem categoria');
      const v = _f3_num(f.valor);
      if (v === null) return;
      gastosPorCat[cat] = (gastosPorCat[cat] || 0) + v;
      const orc = _f3_num(_f3_campo(f, ['orcamento', 'limite', 'orcamentoMensal']));
      if (orc !== null) orcamentoPorCat[cat] = orc;
    });
    Object.keys(orcamentoCfg).forEach(function (cat) {
      if (orcamentoPorCat[cat] === undefined) orcamentoPorCat[cat] = orcamentoCfg[cat];
    });
    const catsComOrcamento = Object.keys(orcamentoPorCat);
    if (!catsComOrcamento.length) {
      semDados.push('Finanças: há lançamentos, mas nenhum orçamento por categoria ' +
        'informado (coluna orcamento em Financas ou chave orcamento_<categoria> ' +
        'em Config) — sem orçamento não há "estourado" a alertar.');
    } else {
      catsComOrcamento.forEach(function (cat) {
        const gasto = gastosPorCat[cat] || 0;
        const orc = orcamentoPorCat[cat];
        if (orc > 0 && gasto > orc) {
          if (_f3_registrarAlerta('orcamento_estourado', 'alta',
            'Orçamento estourado: ' + cat,
            'Gasto ' + _f3_fmtBRL(gasto) + ' no mês ' + mesAtual +
            ' vs orçamento ' + _f3_fmtBRL(orc) + ' (' +
            _f3_fmtBRL(gasto - orc) + ' acima).', '')) {
            gerados.push({ tipo: 'orcamento_estourado', categoria: cat });
          }
        }
      });
    }
  }

  // Registro informativo único do dia quando alguma verificação ficou sem dados.
  if (semDados.length) {
    _log('fase3', 'alertasInteligentes:semDados', semDados.join(' | '));
  }
  _log('fase3', 'alertasInteligentes', gerados.length + ' alerta(s) gerado(s) em ' + hoje);
  return {
    data: hoje, alertasGerados: gerados.length, alertas: gerados,
    semDadosSuficientes: semDados,
  };
}

// ------------------------------------------------------------------
// 2. Relatório mensal por e-mail (gatilho: dia 1 do mês)
// ------------------------------------------------------------------
/**
 * Monta o relatório do mês anterior (parâmetro mes 'yyyy-MM'; sem
 * parâmetro, usa o mês anterior ao atual) e envia por MailApp para
 * F3_EMAIL, com assunto "EVOLUÇÃO | Meu desempenho — Mês/Ano".
 * Registra o envio na aba Relatorios e inclui o link da planilha.
 * Sem dados, o e-mail diz isso claramente — nenhum número é inventado.
 * Limite real: 100 destinatários/dia (conta gratuita). Um único
 * destinatário por envio; não enviar em massa.
 */
function relatorioMensalEmail(mes) {
  const mesRef = /^\d{4}-\d{2}$/.test(String(mes || '')) ? String(mes) : _f3_mesAnterior();
  const rotulo = _f3_rotuloMes(mesRef);
  const assunto = 'EVOLUÇÃO | Meu desempenho — ' + rotulo;
  const linhas = [];
  const semDados = [];
  linhas.push('EVOLUÇÃO — Meu Projeto de Vida');
  linhas.push('Relatório mensal — ' + rotulo);
  linhas.push('Planilha: ' + F3_PLANILHA_URL);
  linhas.push('');

  // --- Resumo / índice
  const indice = _f3_indiceSeguro();
  const dash = (function () { try { return dashboard(); } catch (e) { return null; } })();
  linhas.push('RESUMO');
  if (indice.indice === null) {
    linhas.push('- Índice de evolução: sem dados suficientes (nenhuma meta avaliada).');
    semDados.push('Índice: nenhuma meta com valorAtual registrado.');
  } else {
    linhas.push('- Índice de evolução: ' + indice.indice + '/100 (' +
      indice.detalhe.length + ' meta(s) avaliada(s), ' +
      indice.naoAvaliadas.length + ' não avaliada(s)).');
  }
  if (dash && dash.porStatus) {
    linhas.push('- Metas por status: ' + JSON.stringify(dash.porStatus) + '.');
  }
  linhas.push('');

  // --- Desempenho por pilar (área)
  linhas.push('DESEMPENHO POR PILAR');
  if (dash && dash.desempenhoPorArea && dash.desempenhoPorArea.length) {
    dash.desempenhoPorArea.forEach(function (a) {
      linhas.push('- ' + a.area + ': ' + a.desempenho + '% de desempenho.');
    });
  } else {
    linhas.push('- Sem dados suficientes: nenhuma meta avaliada por área neste período.');
    semDados.push('Desempenho por pilar: sem metas avaliadas.');
  }
  linhas.push('');

  // --- Metas: atualizações no mês + em risco
  const hist = _f3_lerSeguro(ABAS.historicoMetas)
    .filter(function (h) { return _f3_dataISO(h.data).slice(0, 7) === mesRef; });
  const metas = _f3_lerSeguro(ABAS.metas);
  const emRisco = indice.detalhe.filter(function (d) { return d.diferenca <= -10; });
  linhas.push('METAS');
  linhas.push('- Metas atualizadas no mês: ' + hist.length + '.');
  hist.slice(0, 10).forEach(function (h) {
    const m = metas.find(function (x) { return String(x.id) === String(h.metaId); });
    linhas.push('  • ' + (m ? m.nome : h.metaId) + ': valor ' +
      (h.valorAtual === '' ? '(sem valor)' : h.valorAtual) + ' em ' + _f3_dataISO(h.data) + '.');
  });
  linhas.push('- Metas em risco (realizado 10+ p.p. abaixo do esperado): ' + emRisco.length + '.');
  emRisco.forEach(function (d) {
    linhas.push('  • ' + d.nome + ' (' + d.area + '): realizado ' + d.progressoRealizado +
      '% vs esperado ' + d.progressoEsperado + '%.');
  });
  if (!metas.length) semDados.push('Metas: nenhuma meta cadastrada.');
  linhas.push('');

  // --- Hábitos
  linhas.push('HÁBITOS');
  let resumoH = null;
  try { resumoH = resumoHabitos(mesRef); } catch (e) { resumoH = null; }
  if (resumoH && resumoH.length && resumoH.some(function (h) { return h.diasRegistrados > 0; })) {
    resumoH.forEach(function (h) {
      linhas.push('- ' + h.nome + ': ' + h.diasCumpridos + '/' + h.diasRegistrados +
        ' dias cumpridos' + (h.consistencia === null ? ' (sem dados)' : ' — consistência ' + h.consistencia + '%') + '.');
    });
  } else {
    linhas.push('- Sem dados suficientes: nenhum registro de hábito no mês.');
    semDados.push('Hábitos: sem registros em ' + mesRef + '.');
  }
  linhas.push('');

  // --- Financeiro (aba Financas — somente leitura aqui; Controle Financeiro não é tocado)
  linhas.push('FINANCEIRO');
  const finMes = _f3_lerSeguro(ABAS.financas)
    .filter(function (f) { return _f3_dataISO(f.data).slice(0, 7) === mesRef; });
  if (!finMes.length) {
    linhas.push('- Sem dados suficientes: nenhum lançamento financeiro na aba Financas em ' + mesRef + '.');
    semDados.push('Financeiro: sem lançamentos em ' + mesRef + '.');
  } else {
    let entradas = 0, saidas = 0, semTipo = 0;
    finMes.forEach(function (f) {
      const v = _f3_num(f.valor);
      if (v === null) return;
      const tipo = String(_f3_campo(f, ['tipo']) || '').toLowerCase();
      if (tipo.indexOf('entrada') >= 0 || tipo.indexOf('receita') >= 0) entradas += v;
      else if (tipo.indexOf('saida') >= 0 || tipo.indexOf('saída') >= 0 ||
        tipo.indexOf('despesa') >= 0 || tipo.indexOf('gasto') >= 0) saidas += v;
      else semTipo += v;
    });
    linhas.push('- Lançamentos no mês: ' + finMes.length + '.');
    linhas.push('- Entradas: ' + _f3_fmtBRL(entradas) + '.');
    linhas.push('- Saídas: ' + _f3_fmtBRL(saidas) + '.');
    linhas.push('- Saldo do mês (entradas − saídas): ' + _f3_fmtBRL(entradas - saidas) + '.');
    if (semTipo) linhas.push('- Atenção: ' + _f3_fmtBRL(semTipo) + ' em lançamentos sem tipo (entrada/saída) — não entraram no saldo.');
  }
  linhas.push('');

  // --- Conquistas e dificuldades (Diário)
  linhas.push('CONQUISTAS E DIFICULDADES (Diário)');
  const diarioMes = _f3_lerSeguro(ABAS.diario)
    .filter(function (d) { return _f3_dataISO(d.data).slice(0, 7) === mesRef; });
  if (!diarioMes.length) {
    linhas.push('- Sem dados suficientes: nenhum registro no Diário em ' + mesRef + '.');
    semDados.push('Diário: sem registros em ' + mesRef + '.');
  } else {
    linhas.push('- Registros no Diário: ' + diarioMes.length + '.');
    diarioMes.slice(0, 5).forEach(function (d) {
      linhas.push('  • ' + _f3_dataISO(d.data) + ' — ' + _f3_textoDiario(d).slice(0, 200));
    });
    if (diarioMes.length > 5) linhas.push('  (… e mais ' + (diarioMes.length - 5) + ' registro(s).)');
  }
  linhas.push('');

  // --- Metas em risco (resumo) e projeção
  linhas.push('METAS EM RISCO E PROJEÇÃO');
  if (!emRisco.length && indice.detalhe.length) {
    linhas.push('- Nenhuma meta avaliada está 10+ p.p. abaixo do esperado.');
  } else if (!indice.detalhe.length) {
    linhas.push('- Sem dados suficientes para avaliar risco ou projetar (nenhuma meta avaliada).');
  }
  emRisco.slice(0, 3).forEach(function (d) {
    let p = null;
    try { p = projecao(d.id); } catch (e) { p = null; }
    if (p && p.projecao !== null && p.dataPrevistaConclusao) {
      linhas.push('- ' + d.nome + ': projeção de conclusão em ' + p.dataPrevistaConclusao +
        ' (ritmo constante; projeção, não garantia).');
    } else if (p) {
      linhas.push('- ' + d.nome + ': ' + (p.motivo || 'sem dados suficientes para projetar.'));
    }
  });
  linhas.push('');
  if (semDados.length) {
    linhas.push('NOTA SOBRE OS DADOS: ' + semDados.length + ' seção(ões) acima ficaram sem ' +
      'dados suficientes neste mês. Nada foi estimado ou inventado — registre os ' +
      'valores na planilha para que o próximo relatório traga esses números.');
    linhas.push('');
  }
  linhas.push('— EVOLUÇÃO | Gerado automaticamente pelo Apps Script (Fase 3).');
  linhas.push('Confira os números na planilha: ' + F3_PLANILHA_URL);

  const corpo = linhas.join('\n');
  const html = '<pre style="font-family:Arial,sans-serif;white-space:pre-wrap">' +
    corpo.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</pre>';

  let enviado = false, erroEnvio = '';
  try {
    MailApp.sendEmail({ to: F3_EMAIL, subject: assunto, body: corpo, htmlBody: html });
    enviado = true;
  } catch (e) {
    erroEnvio = String(e && e.message || e);
    _log('fase3', 'relatorioMensalEmail:erro', erroEnvio);
  }
  _f3_registrarRelatorio('mensal', mesRef, assunto,
    enviado ? ('Relatório de ' + rotulo + ' enviado para ' + F3_EMAIL + '.') :
      ('Falha no envio do relatório de ' + rotulo + ': ' + erroEnvio),
    corpo, enviado ? F3_EMAIL : '');
  return {
    enviado: enviado, mes: mesRef, assunto: assunto, destinatario: F3_EMAIL,
    semDadosSuficientes: semDados, erro: erroEnvio || undefined,
  };
}

// ------------------------------------------------------------------
// 3. Revisão semanal (gatilho: domingo, 19h — SÓ prepara o texto)
// ------------------------------------------------------------------
/**
 * Resumo da semana corrente (segunda a domingo; quando rodada no
 * domingo, cobre a semana que termina nesse dia). Cobre metas,
 * hábitos, financeiro e treinos. RETORNA O TEXTO e grava uma cópia
 * na aba Relatorios (tipo 'semanal').
 * NÃO ENVIA e-mail nem mensagem sozinha: o envio é feito pela
 * Motinha neste chat (WhatsApp), a partir do texto devolvido aqui.
 * Sem dados, cada seção diz "sem dados" — nada é inventado.
 */
function revisaoSemanal() {
  const hoje = _hoje();
  const hojeD = new Date(hoje + 'T12:00:00');
  const diaSemana = hojeD.getDay(); // 0 = domingo
  const segunda = new Date(hojeD.getTime() - ((diaSemana + 6) % 7) * 86400000);
  const domingo = new Date(segunda.getTime() + 6 * 86400000);
  const inicioISO = Utilities.formatDate(segunda, CONFIG.TIMEZONE, 'yyyy-MM-dd');
  const fimISO = Utilities.formatDate(domingo, CONFIG.TIMEZONE, 'yyyy-MM-dd');
  const periodo = inicioISO + ' a ' + fimISO;
  const noPeriodo = function (iso) { return iso >= inicioISO && iso <= fimISO; };
  const linhas = [];
  linhas.push('EVOLUÇÃO — Revisão semanal (' + periodo + ')');
  linhas.push('');

  // Metas: atualizações na semana + status geral
  const hist = _f3_lerSeguro(ABAS.historicoMetas)
    .filter(function (h) { return noPeriodo(_f3_dataISO(h.data)); });
  const metas = _f3_lerSeguro(ABAS.metas);
  linhas.push('METAS');
  if (!metas.length) {
    linhas.push('- Sem dados suficientes: nenhuma meta cadastrada.');
  } else {
    const porStatus = {};
    metas.forEach(function (m) { porStatus[m.status || 'não avaliada'] = (porStatus[m.status || 'não avaliada'] || 0) + 1; });
    linhas.push('- Atualizações na semana: ' + hist.length + '.');
    hist.slice(0, 10).forEach(function (h) {
      const m = metas.find(function (x) { return String(x.id) === String(h.metaId); });
      linhas.push('  • ' + (m ? m.nome : h.metaId) + ': ' +
        (h.valorAtual === '' ? '(sem valor)' : h.valorAtual) + ' em ' + _f3_dataISO(h.data) + '.');
    });
    linhas.push('- Status geral: ' + JSON.stringify(porStatus) + '.');
  }
  linhas.push('');

  // Hábitos: registros na semana
  linhas.push('HÁBITOS');
  const habitos = _f3_lerSeguro(ABAS.habitos)
    .filter(function (h) { return String(h.ativo).toLowerCase() === 'sim'; });
  const regs = _f3_lerSeguro(ABAS.registrosHabitos)
    .filter(function (r) { return noPeriodo(_f3_dataISO(r.data)); });
  if (!habitos.length) {
    linhas.push('- Sem dados suficientes: nenhum hábito ativo cadastrado.');
  } else if (!regs.length) {
    linhas.push('- Sem dados suficientes: nenhum registro de hábito nesta semana.');
  } else {
    habitos.forEach(function (h) {
      const rs = regs.filter(function (r) { return String(r.habitoId) === String(h.id); });
      const ok = rs.filter(function (r) { return String(r.cumprido).toLowerCase() === 'sim'; }).length;
      linhas.push('- ' + h.nome + ': ' + ok + '/' + rs.length + ' dia(s) cumprido(s) nesta semana.');
    });
  }
  linhas.push('');

  // Financeiro: lançamentos na semana
  linhas.push('FINANCEIRO');
  const finSem = _f3_lerSeguro(ABAS.financas)
    .filter(function (f) { return noPeriodo(_f3_dataISO(f.data)); });
  if (!finSem.length) {
    linhas.push('- Sem dados suficientes: nenhum lançamento financeiro nesta semana.');
  } else {
    let entradas = 0, saidas = 0;
    finSem.forEach(function (f) {
      const v = _f3_num(f.valor);
      if (v === null) return;
      const tipo = String(_f3_campo(f, ['tipo']) || '').toLowerCase();
      if (tipo.indexOf('entrada') >= 0 || tipo.indexOf('receita') >= 0) entradas += v;
      else if (tipo.indexOf('saida') >= 0 || tipo.indexOf('saída') >= 0 ||
        tipo.indexOf('despesa') >= 0 || tipo.indexOf('gasto') >= 0) saidas += v;
    });
    linhas.push('- Lançamentos: ' + finSem.length + ' | Entradas: ' + _f3_fmtBRL(entradas) +
      ' | Saídas: ' + _f3_fmtBRL(saidas) + ' | Saldo: ' + _f3_fmtBRL(entradas - saidas) + '.');
  }
  linhas.push('');

  // Treinos: hábito "treino" + aba Saude na semana
  linhas.push('TREINOS');
  const habTreino = habitos.find(function (h) { return String(h.nome || '').toLowerCase().indexOf('treino') >= 0; });
  const regsTreino = habTreino ? regs.filter(function (r) {
    return String(r.habitoId) === String(habTreino.id) &&
      String(r.cumprido).toLowerCase() === 'sim';
  }) : [];
  const saudeSem = _f3_lerSeguro(ABAS.saude)
    .filter(function (s) { return noPeriodo(_f3_dataISO(s.data)); });
  if (!habTreino && !saudeSem.length) {
    linhas.push('- Sem dados suficientes: nenhum hábito de treino ativo e nenhum registro em Saude nesta semana.');
  } else {
    if (habTreino) linhas.push('- Treinos registrados (hábito): ' + regsTreino.length + ' dia(s) nesta semana.');
    if (saudeSem.length) linhas.push('- Registros em Saude nesta semana: ' + saudeSem.length + '.');
    if (habTreino && !regsTreino.length && !saudeSem.length) {
      linhas.push('- Nenhum treino registrado nesta semana.');
    }
  }
  linhas.push('');
  linhas.push('— EVOLUÇÃO | Revisão preparada pelo Apps Script (Fase 3). ' +
    'Envio feito pela Motinha no WhatsApp; esta função não envia nada sozinha.');

  const texto = linhas.join('\n');
  _f3_registrarRelatorio('semanal', periodo, 'Revisão semanal ' + periodo,
    'Revisão da semana ' + periodo + ' preparada (não enviada automaticamente).', texto, '');
  _log('fase3', 'revisaoSemanal', periodo);
  return texto;
}

// ------------------------------------------------------------------
// 4. Mentor pessoal (análise só com dados reais)
// ------------------------------------------------------------------
/**
 * Análise no formato:
 *   O que aconteceu / Meta prejudicada / Evidência / Causa (fato x hipótese)
 *   / O que fazer / Ação prioritária.
 * Usa apenas dados reais (Metas + índice, RegistrosHabitos, Financas,
 * Diario). Sem dados suficientes, devolve "Dados insuficientes" dizendo
 * exatamente o que registrar — nunca inventa uma causa ou um número.
 * Retorna TEXTO (pronto para ser relayado no WhatsApp pela Motinha).
 */
function mentor() {
  const indice = _f3_indiceSeguro();
  const metas = _f3_lerSeguro(ABAS.metas);
  const regs = _f3_lerSeguro(ABAS.registrosHabitos);
  const diario = _f3_lerSeguro(ABAS.diario);

  // --- Dados insuficientes: dizer o que falta, sem inventar análise.
  if (!indice.detalhe.length && !regs.length && !diario.length) {
    return 'MENTOR — EVOLUÇÃO\n\n' +
      'Dados insuficientes, registre primeiro:\n' +
      '• o valor atual de pelo menos uma meta na aba Metas (hoje todas estão "não avaliadas");\n' +
      '• os registros diários dos hábitos na aba RegistrosHabitos;\n' +
      '• ao menos um registro no Diário (conquistas/dificuldades).\n' +
      'Sem esses dados não há o que analisar — e eu não vou inventar uma causa.';
  }

  // Meta mais prejudicada: pior desempenho entre as avaliadas.
  const ordenadas = indice.detalhe.slice().sort(function (a, b) { return a.desempenho - b.desempenho; });
  const pior = ordenadas.length ? ordenadas[0] : null;
  const emRisco = ordenadas.filter(function (d) { return d.diferenca <= -10; });

  // Hábito menos consistente (só entre os que têm registros).
  const habitos = _f3_lerSeguro(ABAS.habitos)
    .filter(function (h) { return String(h.ativo).toLowerCase() === 'sim'; });
  let piorHabito = null;
  habitos.forEach(function (h) {
    const rs = regs.filter(function (r) { return String(r.habitoId) === String(h.id); });
    const ok = rs.filter(function (r) { return String(r.cumprido).toLowerCase() === 'sim'; }).length;
    if (rs.length >= 3) {
      const cons = ok / rs.length;
      if (!piorHabito || cons < piorHabito.consistencia) {
        piorHabito = { nome: h.nome, consistencia: cons, dias: rs.length, cumpridos: ok };
      }
    }
  });

  // Evidência recente do Diário (últimos 30 dias, no máximo 3 trechos).
  const hoje = _hoje();
  const diarioRecente = diario
    .filter(function (d) {
      const iso = _f3_dataISO(d.data);
      const dias = iso ? _f3_diasEntre(iso, hoje) : null;
      return dias !== null && dias >= 0 && dias <= 30;
    })
    .slice(-3);

  const L = [];
  L.push('MENTOR — EVOLUÇÃO');
  L.push('');
  L.push('O QUE ACONTECEU');
  if (pior) {
    L.push('- A meta com pior desempenho é "' + pior.nome + '" (' + pior.area + '): ' +
      'desempenho ' + pior.desempenho + '% — realizado ' + pior.progressoRealizado +
      '% vs esperado ' + pior.progressoEsperado + '% (diferença de ' + pior.diferenca + ' p.p.).');
  } else {
    L.push('- Nenhuma meta avaliada até agora: não há desempenho medido para analisar.');
  }
  if (emRisco.length > 1) {
    L.push('- Outras metas em risco: ' + emRisco.slice(1).map(function (d) { return d.nome; }).join('; ') + '.');
  }
  if (piorHabito) {
    L.push('- Hábito menos consistente: "' + piorHabito.nome + '" — ' +
      piorHabito.cumpridos + '/' + piorHabito.dias + ' dias cumpridos (' +
      Math.round(piorHabito.consistencia * 100) + '%).');
  } else if (regs.length) {
    L.push('- Hábitos: registros existem, mas nenhum hábito tem 3+ registros para medir consistência.');
  } else {
    L.push('- Hábitos: sem registros — não é possível dizer se algum hábito está a prejudicar as metas.');
  }
  L.push('');
  L.push('META PREJUDICADA');
  L.push(pior ? '- ' + pior.nome + ' (' + pior.area + ').' :
    '- Nenhuma meta pôde ser identificada como prejudicada (sem metas avaliadas).');
  L.push('');
  L.push('EVIDÊNCIA (só o que está na planilha)');
  if (pior) {
    L.push('- Meta "' + pior.nome + '": realizado ' + pior.progressoRealizado +
      '% vs esperado ' + pior.progressoEsperado + '%; status: ' + (pior.status || 'não informado') + '.');
  }
  if (piorHabito) {
    L.push('- Hábito "' + piorHabito.nome + '": ' + piorHabito.cumpridos + ' de ' +
      piorHabito.dias + ' registros cumpridos.');
  }
  diarioRecente.forEach(function (d) {
    L.push('- Diário ' + _f3_dataISO(d.data) + ': ' + _f3_textoDiario(d).slice(0, 200));
  });
  if (!pior && !piorHabito && !diarioRecente.length) {
    L.push('- Nenhuma evidência numérica disponível além da ausência de registros.');
  }
  L.push('');
  L.push('CAUSA — FATO vs HIPÓTESE');
  L.push('FATO: ' + (pior
    ? 'a meta "' + pior.nome + '" está ' + Math.abs(pior.diferenca) +
      ' p.p. abaixo do progresso esperado para hoje, segundo os valores registados.'
    : 'não há valores atuais registados, por isso não há fato medido sobre atraso.'));
  if (piorHabito && pior) {
    L.push('HIPÓTESE (não comprovada, a confirmar com você): a baixa consistência do hábito "' +
      piorHabito.nome + '" (' + Math.round(piorHabito.consistencia * 100) +
      '%) pode estar a contribuir para o atraso da meta "' + pior.nome +
      '". Isto é uma hipótese — não há na planilha prova de que uma coisa causou a outra.');
  } else if (diarioRecente.length) {
    L.push('HIPÓTESE (não comprovada): os registros recentes do Diário podem indicar a causa — ' +
      'leia os trechos em "Evidência" e confirme com o Mateus antes de tratar como causa.');
  } else {
    L.push('HIPÓTESE: sem evidência suficiente para apontar uma causa. ' +
      'Não vou inventar uma — a causa precisa de ser confirmada com você.');
  }
  L.push('');
  L.push('O QUE FAZER');
  if (pior) {
    L.push('- Atualizar o valor atual da meta "' + pior.nome + '" esta semana, para medir o progresso real.');
    L.push('- Definir um próximo passo pequeno e concreto para essa meta (um valor ou uma ação com data).');
  } else {
    L.push('- Registrar o valor atual de pelo menos uma meta — sem isso não há acompanhamento possível.');
  }
  if (piorHabito) {
    L.push('- Retomar o hábito "' + piorHabito.nome + '" com uma meta mínima diária nos próximos 7 dias.');
  }
  L.push('- Registar os hábitos todos os dias e anotar dificuldades no Diário — é isso que alimenta a próxima análise.');
  L.push('');
  L.push('AÇÃO PRIORITÁRIA');
  if (pior && piorHabito) {
    L.push('- Nos próximos 7 dias: cumprir o hábito "' + piorHabito.nome +
      '" todos os dias e atualizar a meta "' + pior.nome + '".');
  } else if (pior) {
    L.push('- Esta semana: atualizar o valor atual da meta "' + pior.nome + '" e definir o próximo passo.');
  } else {
    L.push('- Hoje: registrar o valor atual de uma meta e os hábitos do dia.');
  }
  L.push('');
  L.push('— Análise baseada apenas nos dados da planilha. Nenhum número foi estimado.');
  return L.join('\n');
}

// ------------------------------------------------------------------
// 5. Projeções: reserva, dívidas e lucro MM iPhones
// ------------------------------------------------------------------
/**
 * Devolve { reserva, dividas, lucroMM }.
 * Cada bloco tem status 'ok' ou 'sem_dados', projeção (quando há dados),
 * premissas explícitas e motivo (quando não há dados). Premissa geral:
 * ritmo constante igual ao observado até hoje — projeção, não garantia.
 * Não usa a planilha Controle Financeiro (somente leitura, fora deste app).
 */
function projecoes() {
  const resultado = { geradoEm: _agora(), premissaGeral: 'Ritmo constante igual ao observado até hoje. Projeção, não garantia.' };

  // --- (a) Reserva R$ 10.000
  const metas = _f3_lerSeguro(ABAS.metas);
  const metaReserva = metas.find(function (m) {
    return String(m.nome || '').toLowerCase().indexOf('reserva') >= 0 &&
      (Number(m.valorDesejado) === F3_META_RESERVA || String(m.area || '').toLowerCase().indexOf('finan') >= 0);
  }) || metas.find(function (m) { return Number(m.valorDesejado) === F3_META_RESERVA; });
  if (!metaReserva) {
    resultado.reserva = { alvo: F3_META_RESERVA, status: 'sem_dados', projecao: null,
      motivo: 'Meta de reserva de R$ 10.000 não encontrada na aba Metas.' };
  } else {
    let p = null;
    try { p = projecao(metaReserva.id); } catch (e) { p = null; }
    if (!p || p.projecao === null) {
      resultado.reserva = { alvo: F3_META_RESERVA, meta: metaReserva.nome, status: 'sem_dados',
        projecao: null, motivo: (p && p.motivo) || 'Sem dados suficientes para projetar. Registre o valor atual da reserva.' };
    } else {
      resultado.reserva = { alvo: F3_META_RESERVA, meta: metaReserva.nome, status: 'ok',
        valorAtual: p.valorAtual, valorDesejado: p.valorDesejado,
        projetadoNoPrazo: p.projetadoNoPrazo, atingiraNoPrazo: p.atingiraNoPrazo,
        dataPrevistaConclusao: p.dataPrevistaConclusao,
        premissas: ['Ritmo diário constante igual ao observado até hoje (' + p.ritmoPorDia + ' ' + (p.unidade || '') + '/dia).',
          'Sem novos aportes extraordinários nem retiradas.'] };
    }
  }

  // --- (b) Quitação de dívidas (aba Dividas)
  const dividas = _f3_lerSeguro(ABAS.dividas)
    .filter(function (d) { return String(d.status || '').toLowerCase() !== 'quitada'; });
  if (!dividas.length) {
    resultado.dividas = { status: 'sem_dados', projecao: null,
      motivo: 'Nenhuma dívida registrada na aba Dividas (ou todas quitadas). ' +
        'Registre credor, saldo devedor e parcela mensal para projetar a quitação.' };
  } else {
    let total = 0, parcelas = 0, semSaldo = 0, semParcela = 0;
    dividas.forEach(function (d) {
      const saldo = _f3_num(_f3_campo(d, ['saldoDevedor', 'saldo', 'valorRestante', 'valorTotal', 'valor']));
      const parc = _f3_num(_f3_campo(d, ['parcelaMensal', 'parcela', 'valorParcela']));
      if (saldo === null) semSaldo++;
      else total += saldo;
      if (parc === null) semParcela++;
      else parcelas += parc;
    });
    if (semSaldo === dividas.length) {
      resultado.dividas = { status: 'sem_dados', quantidade: dividas.length, projecao: null,
        motivo: 'Dívidas registradas, mas sem saldo devedor numérico (coluna saldoDevedor) — não é possível somar nem projetar.' };
    } else if (!parcelas || semParcela === dividas.length) {
      resultado.dividas = { status: 'sem_dados', quantidade: dividas.length,
        totalDevedor: +total.toFixed(2), projecao: null,
        motivo: 'Total devedor ' + _f3_fmtBRL(total) + ' (' + dividas.length + ' dívida(s)), mas sem ' +
          'parcela mensal informada — sem o valor da parcela não há como projetar a data de quitação. ' +
          'Registre a parcela mensal de cada dívida.',
        premissas: ['Total é a soma dos saldos devedores registados.'] };
    } else {
      const meses = Math.ceil(total / parcelas);
      const dataQuitacao = Utilities.formatDate(
        new Date(new Date().getTime() + meses * 30 * 86400000), CONFIG.TIMEZONE, 'yyyy-MM');
      resultado.dividas = { status: 'ok', quantidade: dividas.length,
        totalDevedor: +total.toFixed(2), parcelaMensalTotal: +parcelas.toFixed(2),
        mesesParaQuitar: meses, dataPrevistaQuitacao: dataQuitacao,
        premissas: ['Parcela mensal total constante de ' + _f3_fmtBRL(parcelas) + ', sem atrasos.',
          'Sem juros, multas ou novas dívidas no período.',
          'SemSaldo informado em ' + semSaldo + ' dívida(s); sem parcela em ' + semParcela + ' dívida(s) — esses valores não entraram no cálculo.'] };
    }
  }

  // --- (c) Lucro MM iPhones (aba IndicadoresEmpresa)
  const inds = _f3_lerSeguro(ABAS.indicadoresEmpresa);
  const lucros = inds.map(function (r) {
    return { mes: String(_f3_campo(r, ['mes', 'periodo', 'data']) || '').slice(0, 7),
      lucro: _f3_num(_f3_campo(r, ['lucroLiquido', 'lucro', 'lucroMensal'])) };
  }).filter(function (x) { return x.lucro !== null; });
  if (!lucros.length) {
    resultado.lucroMM = { alvoMensal: F3_META_LUCRO_MM, status: 'sem_dados', projecao: null,
      motivo: 'Nenhum lucro registrado na aba IndicadoresEmpresa (coluna lucroLiquido). ' +
        'Registre o lucro líquido mensal para projetar quando a MM iPhones chega a R$ 5.000/mês.' };
  } else {
    const valores = lucros.map(function (x) { return x.lucro; });
    const media = valores.reduce(function (a, b) { return a + b; }, 0) / valores.length;
    const ultimo = lucros[lucros.length - 1];
    const mesesParaMeta = media > 0 && media < F3_META_LUCRO_MM
      ? Math.ceil((F3_META_LUCRO_MM - media) / media)
      : (media >= F3_META_LUCRO_MM ? 0 : null);
    resultado.lucroMM = { alvoMensal: F3_META_LUCRO_MM, status: 'ok',
      mesesComDados: lucros.length, lucroMedioMensal: +media.toFixed(2),
      ultimoMes: ultimo.mes || '', ultimoLucro: ultimo.lucro,
      mesesParaMetaNoRitmoMedio: mesesParaMeta,
      premissas: ['Lucro médio mensal constante, igual à média dos ' + lucros.length + ' mês(es) com dados.',
        'Projeção linear simples sobre a média — não considera sazonalidade nem crescimento composto.',
        'Se a média já atinge R$ 5.000, mesesParaMetaNoRitmoMedio = 0.'] };
    if (mesesParaMeta === null) {
      resultado.lucroMM.observacao = 'Média mensal não positiva — não é possível projetar prazo para a meta.';
    }
  }

  _log('fase3', 'projecoes', 'reserva=' + resultado.reserva.status +
    ' dividas=' + resultado.dividas.status + ' lucroMM=' + resultado.lucroMM.status);
  return resultado;
}

// ------------------------------------------------------------------
// Despachante opcional (ligar ao doPost de Code.gs numa fase posterior)
// ------------------------------------------------------------------
/**
 * Para expor a Fase 3 no Web App, basta acrescentar no switch de doPost
 * (Code.gs):  case 'fase3': resultado = dispatchFase3(dados.acaoFase3, dados); break;
 * Não incluído no doPost agora para não alterar Code.gs nesta fase.
 */
function dispatchFase3(acao, dados) {
  dados = dados || {};
  switch (acao) {
    case 'alertas': return alertasInteligentes();
    case 'relatorioMensal': return relatorioMensalEmail(dados.mes);
    case 'revisaoSemanal': return { texto: revisaoSemanal() };
    case 'mentor': return { texto: mentor() };
    case 'projecoes': return projecoes();
    default: throw new Error('Ação Fase 3 desconhecida: ' + acao);
  }
}
