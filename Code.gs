/**
 * EVOLUÇÃO — Meu Projeto de Vida | Backend (Google Apps Script)
 * Fase 1 — Estrutura essencial
 * ------------------------------------------------------------------
 * Planilha (banco de dados): EVOLUÇÃO — Meu Projeto de Vida
 * Spreadsheet ID: 13WJZSUXDfbv4TGQPcTRWs4q__Yvh6NnoFyvOSYF9qm8
 * Fuso: America/Sao_Paulo | Moeda: BRL | Ano: 2027
 *
 * COMO USAR (resumo — ver README.md para o passo a passo):
 * 1. No Apps Script, crie um projeto e cole este arquivo como Code.gs.
 * 2. Em Project Settings > Script Properties, defina:
 *      SPREADSHEET_ID = 13WJZSUXDfbv4TGQPcTRWs4q__Yvh6NnoFyvOSYF9qm8
 *      API_TOKEN      = <token longo gerado por você — nunca no código>
 * 3. Deploy > New deployment > Web app. Execute as: Me. Access: Anyone
 *    com o link (o token é conferido em cada chamada — ver _auth()).
 * 4. O frontend (Fase 1: ainda não existe) chama doPost com JSON.
 *
 * REGRAS DE DADOS (Fase 1):
 * - Meta sem valorAtual registrado tem status "não avaliada" e NÃO entra
 *   no índice. Falta de dados nunca é tratada como fracasso.
 * - O índice 0–100 é ponderado pelo campo `peso` e usa o progresso
 *   ESPERADO até a data atual (não só a meta final do ano).
 * - Nenhuma credencial, token ou senha pode ficar neste arquivo.
 * - A planilha "Controle Financeiro" (gastos) NÃO é alterada por este
 *   código. A integração financeira é Fase 2/4 e será somente leitura.
 */

// ------------------------------------------------------------------
// Configuração
// ------------------------------------------------------------------
const CONFIG = {
  TIMEZONE: 'America/Sao_Paulo',
  ANO: 2027,
  INDICE_MIN: 0,
  INDICE_MAX: 100,
};

const ABAS = {
  config: 'Config',
  areas: 'Areas',
  metas: 'Metas',
  historicoMetas: 'HistoricoMetas',
  habitos: 'Habitos',
  registrosHabitos: 'RegistrosHabitos',
  financas: 'Financas',
  dividas: 'Dividas',
  indicadoresEmpresa: 'IndicadoresEmpresa',
  saude: 'Saude',
  diario: 'Diario',
  projetos: 'Projetos',
  tarefas: 'Tarefas',
  conquistas: 'Conquistas',
  alertas: 'Alertas',
  relatorios: 'Relatorios',
  logs: 'Logs',
};

function _props() {
  return PropertiesService.getScriptProperties();
}

function _ss() {
  const id = _props().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('SPREADSHEET_ID não configurado nas Script Properties.');
  return SpreadsheetApp.openById(id);
}

function _sheet(nome) {
  const sh = _ss().getSheetByName(nome);
  if (!sh) throw new Error('Aba não encontrada: ' + nome);
  return sh;
}

/** Lê uma aba como lista de objetos (linha 1 = cabeçalho). */
function _lerAba(nome) {
  const sh = _sheet(nome);
  const vals = sh.getDataRange().getValues();
  if (vals.length < 2) return [];
  const cab = vals[0].map(String);
  return vals.slice(1)
    .filter(function (r) { return r.some(function (c) { return c !== '' && c !== null; }); })
    .map(function (r) {
      const o = {};
      cab.forEach(function (c, i) { o[c] = r[i]; });
      return o;
    });
}

/** Anexa uma linha (objeto) respeitando o cabeçalho da aba. Retorna o id. */
function _anexar(nome, obj) {
  const sh = _sheet(nome);
  const cab = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  const linha = cab.map(function (c) { return obj[c] === undefined ? '' : obj[c]; });
  sh.appendRow(linha);
  return obj.id || '';
}

/** Atualiza uma linha pelo id (coluna "id"). */
function _atualizarPorId(nome, id, patch) {
  const sh = _sheet(nome);
  const vals = sh.getDataRange().getValues();
  const cab = vals[0].map(String);
  const colId = cab.indexOf('id');
  if (colId < 0) throw new Error('Aba ' + nome + ' não tem coluna id.');
  for (let i = 1; i < vals.length; i++) {
    if (String(vals[i][colId]) === String(id)) {
      Object.keys(patch).forEach(function (k) {
        const c = cab.indexOf(k);
        if (c >= 0) sh.getRange(i + 1, c + 1).setValue(patch[k]);
      });
      return true;
    }
  }
  return false;
}

function _novoId(prefixo) {
  return prefixo + '-' + Utilities.getUuid().slice(0, 8);
}

function _agora() {
  return Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss");
}

function _hoje() {
  return Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd');
}

function _log(origem, acao, detalhe) {
  try {
    _anexar(ABAS.logs, { id: _novoId('log'), dataHora: _agora(), origem: origem, acao: acao, detalhe: String(detalhe || '').slice(0, 500) });
  } catch (e) { /* log nunca pode quebrar a operação principal */ }
}

// ------------------------------------------------------------------
// Autenticação (Web App)
// ------------------------------------------------------------------
/** Confere o token enviado pelo cliente. Sem token válido, nada é lido nem escrito. */
function _auth(body) {
  const props = _props();
  const token = props.getProperty('API_TOKEN');
  const pin = props.getProperty('PIN_ACESSO');
  if (!token && !pin) throw new Error('API_TOKEN ou PIN_ACESSO não configurado nas Script Properties.');
  if (!body || (body.token !== token && body.token !== pin)) {
    throw new Error('Não autorizado.');
  }
}

function _resposta(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  return _resposta({ app: 'EVOLUÇÃO — Meu Projeto de Vida', fase: 1, status: 'ok', ano: CONFIG.ANO });
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    _auth(body);
    const acao = body.acao;
    const dados = body.dados || {};
    let resultado;
    switch (acao) {
      case 'dashboard': resultado = dashboard(); break;
      case 'listarMetas': resultado = listarMetas(dados.area); break;
      case 'atualizarMeta': resultado = atualizarMeta(dados.id, dados.valorAtual, dados.observacao); break;
      case 'criarMeta': resultado = criarMeta(dados); break;
      case 'listarHabitos': resultado = listarHabitos(); break;
      case 'registrarHabito': resultado = registrarHabito(dados.habitoId, dados.data, dados.cumprido, dados.valor, dados.observacao); break;
      case 'resumoHabitos': resultado = resumoHabitos(dados.mes); break;
      case 'projecao': resultado = projecao(dados.metaId); break;
      case 'foco': resultado = foco(); break;
      case 'exportar': resultado = { exportUrl: exportarBackup() }; break;
      default: throw new Error('Ação desconhecida: ' + acao);
    }
    return _resposta({ ok: true, resultado: resultado });
  } catch (err) {
    return _resposta({ ok: false, erro: String(err && err.message || err) });
  }
}

// ------------------------------------------------------------------
// Metas
// ------------------------------------------------------------------
function listarMetas(area) {
  const metas = _lerAba(ABAS.metas);
  return area ? metas.filter(function (m) { return m.area === area; }) : metas;
}

function criarMeta(d) {
  if (!d.nome || !d.area) throw new Error('Meta precisa de nome e área.');
  const id = _novoId('meta');
  const meta = {
    id: id, nome: d.nome, descricao: d.descricao || '', area: d.area,
    motivacao: d.motivacao || '', inicio: d.inicio || CONFIG.ANO + '-01-01',
    prazo: d.prazo || CONFIG.ANO + '-12-31',
    valorInicial: (d.valorInicial === undefined ? 0 : d.valorInicial),
    valorDesejado: (d.valorDesejado === undefined ? '' : d.valorDesejado),
    valorAtual: '', unidade: d.unidade || 'conclusão',
    prioridade: d.prioridade || 'Média', peso: d.peso || 5,
    frequencia: d.frequencia || 'mensal', status: 'não avaliada',
  };
  _anexar(ABAS.metas, meta);
  _log('api', 'criarMeta', id + ' ' + meta.nome);
  return meta;
}

/**
 * Atualiza o valor atual de uma meta e registra o histórico.
 * Regra: valorAtual vazio => status "não avaliada".
 */
function atualizarMeta(id, valorAtual, observacao) {
  const metas = _lerAba(ABAS.metas);
  const meta = metas.find(function (m) { return String(m.id) === String(id); });
  if (!meta) throw new Error('Meta não encontrada: ' + id);
  const temDado = valorAtual !== '' && valorAtual !== null && valorAtual !== undefined;
  const patch = { valorAtual: temDado ? valorAtual : '' };
  if (temDado) {
    patch.status = _statusMeta(meta, Number(valorAtual));
  } else {
    patch.status = 'não avaliada';
  }
  _atualizarPorId(ABAS.metas, id, patch);
  _anexar(ABAS.historicoMetas, {
    id: _novoId('hist'), metaId: id, data: _hoje(),
    valorAtual: temDado ? valorAtual : '', observacao: observacao || '', criadoEm: _agora(),
  });
  _log('api', 'atualizarMeta', id + ' -> ' + (temDado ? valorAtual : '(sem dados)'));
  return Object.assign({}, meta, patch);
}

function _statusMeta(meta, valorAtual) {
  const ini = Number(meta.valorInicial) || 0;
  const fim = Number(meta.valorDesejado);
  if (!fim || fim === ini) return 'em andamento';
  const prog = (valorAtual - ini) / (fim - ini);
  if (prog >= 1) return 'concluída';
  const hoje = new Date();
  const prazo = new Date(meta.prazo);
  if (!isNaN(prazo) && hoje > prazo) return 'atrasada';
  return 'em andamento';
}

// ------------------------------------------------------------------
// Índice de evolução 0–100 (transparente)
// ------------------------------------------------------------------
/**
 * Para cada meta AVALIADA (com valorAtual e valorDesejado numéricos):
 *   progressoRealizado = (atual - inicial) / (desejado - inicial), limitado a [0,1]
 *   progressoEsperado  = fração do período (início -> prazo) já decorrida até hoje, [0,1]
 *   desempenho         = realizado / esperado (limitado a 1), ou realizado se esperado = 0
 * Índice = média ponderada por `peso` dos desempenhos × 100.
 *
 * Metas sem dados ("não avaliada") e metas sem valorDesejado numérico
 * NÃO entram no cálculo e são listadas em `naoAvaliadas`.
 * O retorno expõe o cálculo por meta para conferência.
 */
function calcularIndice(dataRef) {
  const hoje = dataRef ? new Date(dataRef + 'T12:00:00') : new Date();
  const metas = _lerAba(ABAS.metas);
  let somaPeso = 0, somaPonderada = 0;
  const detalhe = [], naoAvaliadas = [];
  metas.forEach(function (m) {
    const ini = Number(m.valorInicial) || 0;
    const fim = Number(m.valorDesejado);
    const atual = m.valorAtual;
    const temDado = atual !== '' && atual !== null && atual !== undefined && !isNaN(Number(atual));
    if (!temDado || !fim || fim === ini) {
      naoAvaliadas.push({ id: m.id, nome: m.nome, area: m.area, motivo: !temDado ? 'sem dados' : 'sem meta numérica' });
      return;
    }
    const inicio = new Date(m.inicio + 'T12:00:00');
    const prazo = new Date(m.prazo + 'T12:00:00');
    const totalDias = Math.max(1, (prazo - inicio) / 86400000);
    const decorridos = Math.min(totalDias, Math.max(0, (hoje - inicio) / 86400000));
    const esperado = decorridos / totalDias;
    const realizado = Math.min(1, Math.max(0, (Number(atual) - ini) / (fim - ini)));
    const desempenho = esperado <= 0 ? realizado : Math.min(1, realizado / esperado);
    const peso = Number(m.peso) || 5;
    somaPeso += peso;
    somaPonderada += desempenho * peso;
    detalhe.push({
      id: m.id, nome: m.nome, area: m.area, peso: peso,
      progressoRealizado: +(realizado * 100).toFixed(1),
      progressoEsperado: +(esperado * 100).toFixed(1),
      diferenca: +((realizado - esperado) * 100).toFixed(1),
      desempenho: +(desempenho * 100).toFixed(1),
      status: m.status,
    });
  });
  const indice = somaPeso > 0 ? +(somaPonderada / somaPeso * 100).toFixed(1) : null;
  return {
    indice: indice, // null = sem metas avaliadas ainda
    metasAvaliadas: detalhe.length,
    metasNaoAvaliadas: naoAvaliadas.length,
    detalhe: detalhe,
    naoAvaliadas: naoAvaliadas,
    calculadoEm: _agora(),
    formula: 'média ponderada por peso de min(1, realizado/esperado) × 100; sem dados = fora do cálculo',
  };
}

function dashboard() {
  const indice = calcularIndice();
  const metas = _lerAba(ABAS.metas);
  const porStatus = {};
  metas.forEach(function (m) { porStatus[m.status] = (porStatus[m.status] || 0) + 1; });
  const porArea = {};
  indice.detalhe.forEach(function (d) {
    if (!porArea[d.area]) porArea[d.area] = { soma: 0, n: 0 };
    porArea[d.area].soma += d.desempenho; porArea[d.area].n++;
  });
  const desempenhoPorArea = Object.keys(porArea).map(function (a) {
    return { area: a, desempenho: +(porArea[a].soma / porArea[a].n).toFixed(1) };
  });
  return {
    indice: indice.indice,
    metasAvaliadas: indice.metasAvaliadas,
    metasNaoAvaliadas: indice.metasNaoAvaliadas,
    porStatus: porStatus,
    desempenhoPorArea: desempenhoPorArea,
    foco: foco(),
    ano: CONFIG.ANO,
  };
}

// ------------------------------------------------------------------
// Projeções simples (premissas explícitas — nunca garantidas)
// ------------------------------------------------------------------
function projecao(metaId) {
  const metas = _lerAba(ABAS.metas);
  const meta = metas.find(function (m) { return String(m.id) === String(metaId); });
  if (!meta) throw new Error('Meta não encontrada: ' + metaId);
  const ini = Number(meta.valorInicial) || 0;
  const fim = Number(meta.valorDesejado);
  const atual = Number(meta.valorAtual);
  if (!fim || fim === ini || isNaN(atual) || meta.valorAtual === '') {
    return { metaId: metaId, nome: meta.nome, projecao: null, motivo: 'Sem dados suficientes para projetar. Registre o valor atual primeiro.' };
  }
  const inicio = new Date(meta.inicio + 'T12:00:00');
  const prazo = new Date(meta.prazo + 'T12:00:00');
  const hoje = new Date();
  const diasDecorridos = Math.max(1, (hoje - inicio) / 86400000);
  const diasTotais = Math.max(1, (prazo - inicio) / 86400000);
  const ritmoDia = (atual - ini) / diasDecorridos; // premissa: ritmo constante
  const projetadoFim = atual + ritmoDia * Math.max(0, diasTotais - diasDecorridos);
  const diasParaMeta = ritmoDia > 0 ? (fim - atual) / ritmoDia : null;
  const dataPrevista = diasParaMeta !== null
    ? Utilities.formatDate(new Date(hoje.getTime() + diasParaMeta * 86400000), CONFIG.TIMEZONE, 'yyyy-MM-dd')
    : null;
  return {
    metaId: metaId, nome: meta.nome,
    valorAtual: atual, valorDesejado: fim, unidade: meta.unidade,
    ritmoPorDia: +ritmoDia.toFixed(4),
    projetadoNoPrazo: +projetadoFim.toFixed(2),
    atingiraNoPrazo: projetadoFim >= fim,
    dataPrevistaConclusao: dataPrevista,
    premissa: 'Ritmo constante igual ao observado até hoje. Projeção, não garantia.',
  };
}

// ------------------------------------------------------------------
// Hábitos
// ------------------------------------------------------------------
function listarHabitos() {
  return _lerAba(ABAS.habitos).filter(function (h) { return String(h.ativo).toLowerCase() === 'sim'; });
}

function registrarHabito(habitoId, data, cumprido, valor, observacao) {
  const habitos = _lerAba(ABAS.habitos);
  if (!habitos.some(function (h) { return String(h.id) === String(habitoId); })) {
    throw new Error('Hábito não encontrado: ' + habitoId);
  }
  const dia = data || _hoje();
  // Prevenção de duplicidade: um registro por hábito por dia.
  const existentes = _lerAba(ABAS.registrosHabitos);
  const dup = existentes.find(function (r) { return String(r.habitoId) === String(habitoId) && String(r.data).slice(0, 10) === dia; });
  if (dup) {
    _atualizarPorId(ABAS.registrosHabitos, dup.id, {
      cumprido: cumprido ? 'sim' : 'não', valor: valor === undefined ? '' : valor, observacao: observacao || '',
    });
    return { atualizado: true, id: dup.id };
  }
  const reg = {
    id: _novoId('reg'), habitoId: habitoId, data: dia,
    cumprido: cumprido ? 'sim' : 'não', valor: valor === undefined ? '' : valor,
    observacao: observacao || '', criadoEm: _agora(),
  };
  _anexar(ABAS.registrosHabitos, reg);
  _log('api', 'registrarHabito', habitoId + ' ' + dia + ' ' + reg.cumprido);
  return reg;
}

/** Consistência por hábito no mês (AAAA-MM) ou no mês atual. */
function resumoHabitos(mes) {
  const m = mes || Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM');
  const habitos = listarHabitos();
  const regs = _lerAba(ABAS.registrosHabitos).filter(function (r) { return String(r.data).slice(0, 7) === m; });
  return habitos.map(function (h) {
    const rs = regs.filter(function (r) { return String(r.habitoId) === String(h.id); });
    const ok = rs.filter(function (r) { return String(r.cumprido).toLowerCase() === 'sim'; }).length;
    return {
      id: h.id, nome: h.nome, metaSemanal: h.metaSemanal,
      diasRegistrados: rs.length, diasCumpridos: ok,
      consistencia: rs.length ? +(ok / rs.length * 100).toFixed(1) : null, // null = sem dados no mês
    };
  });
}

// ------------------------------------------------------------------
// Central de Foco (Config + Tarefas)
// ------------------------------------------------------------------
function foco() {
  const cfg = _lerAba(ABAS.config);
  const get = function (chave) {
    const l = cfg.find(function (r) { return r.chave === chave; });
    return l ? l.valor : '';
  };
  return {
    prioridadesAnuais: [get('prioridadeFoco1'), get('prioridadeFoco2'), get('prioridadeFoco3')],
    ciclos: [get('cicloT1'), get('cicloT2'), get('cicloT3'), get('cicloT4')],
  };
}

// ------------------------------------------------------------------
// Backup / exportação
// ------------------------------------------------------------------
/** Copia a planilha inteira para o Drive do usuário (backup). Retorna a URL. */
function exportarBackup() {
  const id = _props().getProperty('SPREADSHEET_ID');
  const nome = 'EVOLUÇÃO — Backup ' + Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm');
  const copia = DriveApp.getFileById(id).makeCopy(nome);
  _log('sistema', 'backup', copia.getUrl());
  return copia.getUrl();
}

/** Gatilho manual: cria o backup (o gatilho semanal é configurado no README). */
function backupSemanal() {
  exportarBackup();
}
