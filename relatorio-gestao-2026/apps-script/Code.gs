/**
 * Relatório de Gestão CJF — agosto a dezembro de 2026
 * Back-end do formulário (Google Apps Script).
 *
 * Estrutura criada no seu Google Drive pela função setup():
 *   📁 Relatório de Gestão CJF — Ago-Dez 2026
 *      📊 Respostas — Relatório de Gestão CJF   (uma aba por bloco do formulário)
 *      📁 Relatórios por unidade                 (um Google Doc por envio)
 *      📁 Anexos / <SIGLA> / <protocolo>         (fotos, gráficos, planilhas, JSON completo)
 *      📄 Relatório consolidado                  (gerado pela função consolidar())
 */

const TITULO = 'Relatório de Gestão CJF — Ago-Dez 2026';
/** Siglas aceitas e ordem no consolidado (organograma do CJF de 24/8/2026). */
const ORDEM_UNIDADES = ['SG','ASESG','ASSES','ASINT','ASIJF','SPO','SGO','STI',
  'DG','ASJUR','CESEGI','CEGDOC','CEREVI','SGP','SAD',
  'SE','SPI','SGI','DPJ','SA','CG','CEJ','TNU'];
/** Sigla reservada aos envios de teste (formulário aberto com ?teste=1). Fica marcada e não entra no consolidado. */
const SIGLA_TESTE = 'TESTE';

/* Colunas novas entram sempre no FIM de cada aba: consolidar() lê a coluna 17 (JSON) da aba Respostas pela posição. */
const ABAS = {
  'Respostas':   ['Data/hora','Protocolo','Macrounidade','Sigla','Unidade','Responsável','Cargo','E-mail','Telefone','Titular que validou','Destaque 1','Destaque 2','Destaque 3','Observações','Relatório (Google Doc)','Pasta de anexos','Dados completos (JSON)','Apresentação'],
  'Ações':       ['Protocolo','Sigla','Nº','Ação','Eixo','Papel da unidade','Situação','% execução','O que foi feito','Resultados em números','Próximos passos e dificuldades','Processo SEI'],
  'Outros projetos': ['Protocolo','Sigla','Nome','Eixo','Situação','Descrição','Origem','Detalhe da origem','Processo SEI'],
  'Produtos':    ['Protocolo','Sigla','Produto','Tipo','Mês de entrega','Ação vinculada','Descrição','Link','Processo SEI'],
  'Parcerias':   ['Protocolo','Sigla','Instituição','Natureza','Situação','Objeto','Mês','Ação vinculada','Resultados','Processo SEI'],
  'Marcos':      ['Protocolo','Sigla','Tipo','Ação ou projeto','Data','Marco'],
  'Perspectivas': ['Protocolo','Sigla','Frente','O que se pretende em 2027','Ação vinculada'],
  'Gráficos':    ['Protocolo','Sigla','Gráfico','Programa, projeto ou parceria','O que mostra'],
  'Destaques':   ['Protocolo','Macrounidade','Sigla','Unidade','Nº','Destaque','Caracteres'],
  'Anexos':      ['Protocolo','Sigla','Tipo','Arquivo','Legenda','Crédito','Ação vinculada','Link','ID do arquivo']
};
/** Mude quando ABAS mudar: o serviço acrescenta sozinho as abas e colunas novas na planilha existente. */
const VERSAO_ABAS = '3';

/* ============ Configuração (rode uma vez) ============ */
function setup() {
  const props = PropertiesService.getScriptProperties();
  let root;
  if (props.getProperty('ROOT_ID')) { root = DriveApp.getFolderById(props.getProperty('ROOT_ID')); }
  else { root = DriveApp.createFolder(TITULO); props.setProperty('ROOT_ID', root.getId()); }

  const docs = getOrCreateFolder_(root, 'Relatórios por unidade');
  const anexos = getOrCreateFolder_(root, 'Anexos');
  props.setProperty('DOCS_ID', docs.getId());
  props.setProperty('ANEXOS_ID', anexos.getId());

  let ss;
  if (props.getProperty('SHEET_ID')) { ss = SpreadsheetApp.openById(props.getProperty('SHEET_ID')); }
  else {
    ss = SpreadsheetApp.create('Respostas — ' + TITULO);
    DriveApp.getFileById(ss.getId()).moveTo(root);
    props.setProperty('SHEET_ID', ss.getId());
  }
  prepararAbas_(ss);
  props.setProperty('VERSAO_ABAS', VERSAO_ABAS);
  Logger.log('Pasta: ' + root.getUrl());
  Logger.log('Planilha: ' + ss.getUrl());
  return { pasta: root.getUrl(), planilha: ss.getUrl() };
}

/** Cria as abas que faltam e completa cabeçalhos antigos com as colunas novas (sem mexer nas respostas gravadas). */
function prepararAbas_(ss) {
  Object.keys(ABAS).forEach(function (nome, i) {
    let sh = ss.getSheetByName(nome);
    if (!sh) {
      if (i === 0 && ss.getSheets().length === 1 && ss.getSheets()[0].getLastRow() === 0) sh = ss.getSheets()[0].setName(nome);
      else { try { sh = ss.insertSheet(nome, ss.getNumSheets()); } catch (e) { sh = ss.getSheetByName(nome); if (!sh) throw e; } }
    }
    const cab = ABAS[nome];
    if (sh.getLastRow() === 0 || sh.getLastColumn() < cab.length) {
      sh.getRange(1, 1, 1, cab.length).setValues([cab])
        .setFontWeight('bold').setBackground('#002f6c').setFontColor('#ffffff').setWrap(true);
      sh.setFrozenRows(1);
    }
    if (nome === 'Marcos') sh.getRange('E2:E').setNumberFormat('dd/mm/yyyy');
  });
}

function cfg_() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SHEET_ID')) setup();
  const ss = SpreadsheetApp.openById(p.getProperty('SHEET_ID'));
  if (p.getProperty('VERSAO_ABAS') !== VERSAO_ABAS) {
    const lock = LockService.getScriptLock();
    lock.waitLock(30000);
    try {
      if (p.getProperty('VERSAO_ABAS') !== VERSAO_ABAS) { prepararAbas_(ss); p.setProperty('VERSAO_ABAS', VERSAO_ABAS); }
    } finally { lock.releaseLock(); }
  }
  return {
    root: DriveApp.getFolderById(p.getProperty('ROOT_ID')),
    docs: DriveApp.getFolderById(p.getProperty('DOCS_ID')),
    anexos: DriveApp.getFolderById(p.getProperty('ANEXOS_ID')),
    ss: ss
  };
}

function getOrCreateFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function pastaEnvio_(c, sigla, protocolo) {
  return getOrCreateFolder_(getOrCreateFolder_(c.anexos, sigla), protocolo);
}

/* ============ Web app ============ */
/** Verificação de funcionamento: não expõe dados, só informa se o serviço está configurado e recebendo. */
function doGet() {
  const p = PropertiesService.getScriptProperties();
  return ContentService.createTextOutput(JSON.stringify({ ok: true, servico: TITULO,
    configurado: !!p.getProperty('SHEET_ID'), recebendo: !recebimentoEncerrado_() }))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Recebe as chamadas do formulário publicado no GitHub Pages. Corpo: {fn, arg}. Não há código de acesso. */
function doPost(e) {
  let out;
  try {
    if (recebimentoEncerrado_()) throw new Error('O recebimento de relatórios foi encerrado. Nenhuma informação foi gravada.');
    const req = JSON.parse(e.postData.contents);
    const fns = { uploadFile: uploadFile, submitReport: submitReport };
    if (!fns[req.fn]) throw new Error('Operação desconhecida.');
    out = { ok: true, resultado: fns[req.fn](req.arg) };
  } catch (err) {
    out = { ok: false, erro: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** Rode uma vez no editor (Executar → configurar): cria a pasta, a planilha e as abas no Drive. */
function configurar() {
  return setup();
}

/* ============ Abertura e encerramento do recebimento ============ */
function recebimentoEncerrado_() {
  return PropertiesService.getScriptProperties().getProperty('RECEBIMENTO_ENCERRADO') === 'sim';
}
/** Rode no editor ao fim do prazo: o serviço passa a recusar novos envios (nada já gravado é alterado). */
function encerrarRecebimento() {
  PropertiesService.getScriptProperties().setProperty('RECEBIMENTO_ENCERRADO', 'sim');
  Logger.log('Recebimento encerrado: novos envios serão recusados.');
}
/** Rode no editor para voltar a aceitar envios. */
function reabrirRecebimento() {
  PropertiesService.getScriptProperties().deleteProperty('RECEBIMENTO_ENCERRADO');
  Logger.log('Recebimento reaberto.');
}

/** Tamanho máximo por arquivo, igual ao limite do formulário (20 MB), medido no texto base64 recebido. */
const MAX_BASE64 = Math.ceil(20 * 1048576 / 3) * 4;

/** Aceita só as siglas do organograma e a sigla de teste; o protocolo precisa começar pela sigla. */
function validarEnvio_(sigla, protocolo) {
  const s = String(sigla || '');
  if (ORDEM_UNIDADES.indexOf(s) < 0 && s !== SIGLA_TESTE) throw new Error('Unidade inválida.');
  if (!/^[A-Z]+-\d{8}-\d{6}$/.test(String(protocolo || '')) || String(protocolo).indexOf(s + '-') !== 0) throw new Error('Protocolo inválido.');
  return s;
}
function ehTeste_(sigla, protocolo) {
  return sigla === SIGLA_TESTE || String(protocolo || '').indexOf(SIGLA_TESTE + '-') === 0;
}

/** Recebe um arquivo por vez (evita o limite de tamanho por chamada). */
function uploadFile(m) {
  if (!m) throw new Error('Arquivo não informado.');
  validarEnvio_(m.sigla, m.protocolo);
  if (!m.data) throw new Error('Arquivo vazio.');
  if (String(m.data).length > MAX_BASE64) throw new Error('Arquivo acima de 20 MB. Nenhuma informação foi gravada.');
  const c = cfg_();
  const pasta = pastaEnvio_(c, m.sigla, m.protocolo);
  const nome = (m.tipo === 'Foto' ? 'foto-' : '') + String(m.name || 'arquivo').replace(/[\\/:*?"<>|]/g, '_');
  const blob = Utilities.newBlob(Utilities.base64Decode(m.data), m.mimeType || 'application/octet-stream', nome);
  const f = pasta.createFile(blob);
  const desc = [m.tipo, m.legenda, m.credito ? 'Crédito: ' + m.credito : ''].filter(String).join(' · ');
  if (desc) f.setDescription(desc);
  return { id: f.getId(), url: f.getUrl(), name: f.getName() };
}

/** Grava as respostas na planilha, salva o JSON e gera o Google Doc da unidade. */
function submitReport(p) {
  if (!p || !p.unidade || !p.unidade.sigla) throw new Error('Unidade não informada.');
  validarEnvio_(p.unidade.sigla, p.protocolo);
  if (!p.identificacao || !String(p.identificacao.responsavel || '').trim()) throw new Error('Informe o responsável pelo preenchimento.');
  p.destaques = p.destaques || [];
  const c = cfg_();
  const pasta = pastaEnvio_(c, p.unidade.sigla, p.protocolo);
  const json = pasta.createFile(Utilities.newBlob(JSON.stringify(p, null, 2), 'application/json', 'dados-' + p.protocolo + '.json'));

  const doc = gerarDocUnidade_(p, c);

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const sg = p.unidade.sigla, pr = p.protocolo, id = p.identificacao || {};
    const acao = function (n) { return n ? n : ''; };
    append_(c.ss, 'Respostas', [[new Date(), pr, p.unidade.macro, sg, p.unidade.nome, id.responsavel, id.cargo, id.email, id.telefone, id.titular,
      p.destaques[0], p.destaques[1], p.destaques[2], p.observacoes, doc.getUrl(), pasta.getUrl(), json.getUrl(), p.apresentacao]]);
    const acoes = (p.acoes || []).filter(temConteudoAcao_);
    const projetos = (p.projetos || []).filter(function (x) { return x.nome; });
    append_(c.ss, 'Ações', acoes.map(function (a) {
      // Papel, situação e % de execução não são mais perguntados; as colunas ficam para os envios antigos.
      return [pr, sg, a.id, a.titulo, a.eixo, a.papel, a.status, Number(a.pct) > 0 ? Number(a.pct) / 100 : '', a.feito, a.numeros, a.proximos, a.sei]; }));
    append_(c.ss, 'Outros projetos', projetos.map(function (x) {
      return [pr, sg, x.nome, x.eixo, x.status, x.descricao, x.origem, x.origemDet, x.sei]; }));
    append_(c.ss, 'Produtos', (p.produtos || []).filter(function (x) { return x.nome; }).map(function (x) {
      return [pr, sg, x.nome, x.tipo, x.data, acao(x.acao), x.descricao, x.link, x.sei]; }));
    append_(c.ss, 'Parcerias', (p.parcerias || []).filter(function (x) { return x.instituicao; }).map(function (x) {
      return [pr, sg, x.instituicao, x.tipo, x.situacao, x.objeto, x.data, acao(x.acao), x.resultados, x.sei]; }));
    const marcos = [];
    acoes.forEach(function (a) { listaMarcos_(a.marcos).forEach(function (m) {
      marcos.push([pr, sg, 'Ação do Plano', a.id + ' ' + a.titulo, data_(m.data), m.marco]); }); });
    projetos.forEach(function (x) { listaMarcos_(x.marcos).forEach(function (m) {
      marcos.push([pr, sg, 'Outro projeto', x.nome, data_(m.data), m.marco]); }); });
    append_(c.ss, 'Marcos', marcos);
    append_(c.ss, 'Perspectivas', listaPerspectivas_(p.perspectivas).map(function (x) {
      return [pr, sg, x.frente, x.pretende, acao(x.acao)]; }));
    append_(c.ss, 'Gráficos', listaGraficos_(p.graficos).map(function (x) {
      return [pr, sg, x.titulo, x.vinculo, x.descricao]; }));
    append_(c.ss, 'Destaques', (p.destaques || []).map(function (d, i) {
      return [pr, p.unidade.macro, sg, p.unidade.nome, i + 1, d, String(d || '').length]; })
      .filter(function (r) { return r[5]; })); // destaques são opcionais: só grava os preenchidos
    const fotoPorId = {};
    (p.fotos || []).forEach(function (f) { if (f.arquivoId) fotoPorId[f.arquivoId] = f; });
    append_(c.ss, 'Anexos', (p.anexos || []).map(function (a) {
      const f = fotoPorId[a.id] || {};
      return [pr, sg, a.tipo, a.nome, f.legenda || '', f.credito || '', f.acao || '', a.url, a.id]; }));
  } finally { lock.releaseLock(); }

  return { protocolo: p.protocolo };
}

function append_(ss, aba, rows) {
  if (!rows.length) return;
  const sh = ss.getSheetByName(aba);
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows.map(function (r) {
    return r.map(celula_); }));
}
/** Texto vindo do formulário nunca vira fórmula na planilha (=, +, -, @ iniciais são gravados como texto). */
function celula_(v) {
  if (v == null) return '';
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(v)) return "'" + v;
  return v;
}
function num_(v) { return v === '' || v == null || isNaN(Number(v)) ? '' : Number(v); }
function temConteudoAcao_(a) { return a.status || a.feito || a.numeros || a.proximos || a.sei || listaMarcos_(a.marcos).length || Number(a.pct) > 0; }
/** Marcos preenchidos, em ordem de data (os sem data ficam no fim). */
function listaMarcos_(l) {
  return (Array.isArray(l) ? l : []).filter(function (m) { return m && (m.data || m.marco); })
    .sort(function (a, b) { return String(a.data || '9999').localeCompare(String(b.data || '9999')); });
}
function listaPerspectivas_(l) {
  return (Array.isArray(l) ? l : []).filter(function (x) { return x && (x.frente || x.pretende); });
}
function listaGraficos_(l) {
  return (Array.isArray(l) ? l : []).filter(function (x) { return x && (x.titulo || x.descricao); });
}
/** Planilha anexada: o nome do tipo mudou ('Planilha de dados' nos envios antigos). */
const TIPOS_DOC = ['Planilha de gráficos e indicadores', 'Planilha de dados', 'Documento'];
/** 'aaaa-mm-dd' do formulário → data da planilha (meio-dia, para não virar o dia em outro fuso). */
function data_(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12) : String(s || '');
}
function dataBR_(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  return m ? m[3] + '/' + m[2] + '/' + m[1] : String(s || '');
}

/* ============ Google Docs ============ */
const COR = '#004164';      // azul dos títulos do portal cjf.jus.br
const COR_TAB = '#002f6c';  // azul-marinho do rodapé do portal

function gerarDocUnidade_(p, c) {
  const doc = DocumentApp.create((ehTeste_(p.unidade.sigla, p.protocolo) ? '[TESTE — dados sintéticos] ' : '') +
    'Relatório ' + p.unidade.sigla + ' — Ago-Dez 2026 — ' + p.protocolo);
  const body = doc.getBody();
  body.setMarginLeft(56).setMarginRight(56);
  escreverUnidade_(body, p, true);
  doc.saveAndClose();
  const f = DriveApp.getFileById(doc.getId());
  f.moveTo(c.docs);
  return f;
}

function h_(body, texto, nivel) {
  const par = body.appendParagraph(texto).setHeading(nivel);
  par.editAsText().setForegroundColor(COR);
  return par;
}
function rot_(body, rotulo, valor) {
  if (!valor) return;
  const par = body.appendParagraph('');
  par.appendText(rotulo + ': ').setBold(true);
  par.appendText(String(valor)).setBold(false);
}
function tabela_(body, cab, linhas, larguras) {
  if (!linhas.length) return;
  const t = body.appendTable([cab].concat(linhas).map(function (r) { return r.map(function (v) { return v == null ? '' : String(v); }); }));
  t.setBorderColor('#d9dfdc');
  const h = t.getRow(0);
  for (let i = 0; i < h.getNumCells(); i++) h.getCell(i).setBackgroundColor(COR_TAB).editAsText().setForegroundColor('#ffffff').setBold(true);
  for (let r = 0; r < t.getNumRows(); r++) for (let i = 0; i < t.getRow(r).getNumCells(); i++) t.getRow(r).getCell(i).editAsText().setFontSize(9);
  (larguras || []).forEach(function (w, i) { if (w) t.setColumnWidth(i, w); });
}
/** Texto corrido: cada quebra de linha do formulário vira um parágrafo. */
function paragrafos_(body, texto) {
  String(texto || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean)
    .forEach(function (s) { body.appendParagraph(s); });
}
/** Quadro "Data | Marco" de uma ação ou projeto. */
function marcos_(body, lista) {
  const ms = listaMarcos_(lista);
  if (!ms.length) return;
  const par = body.appendParagraph('');
  par.appendText('Marcos:').setBold(true);
  tabela_(body, ['Data', 'Marco'], ms.map(function (m) { return [dataBR_(m.data), m.marco]; }), [78]);
}
/** Lista "frente: o que se pretende", com a frente em negrito. Devolve quantas escreveu. */
function perspectivas_(body, lista) {
  const ps = listaPerspectivas_(lista);
  ps.forEach(function (x) {
    const frente = String(x.frente || '').trim();
    const resto = String(x.pretende || '').trim() + (x.acao ? ' (ação ' + x.acao + ')' : '');
    const li = body.appendListItem(frente ? frente + (resto.trim() ? ': ' + resto.trim() : '') : resto.trim())
      .setGlyphType(DocumentApp.GlyphType.BULLET);
    li.editAsText().setBold(false);
    if (frente) li.editAsText().setBold(0, frente.length - 1, true);
  });
  return ps.length;
}
/** Junta a ação vinculada e o processo SEI numa mesma célula de tabela. */
function vinculo_(x) {
  return [x.acao, x.sei ? 'SEI ' + x.sei : ''].filter(Boolean).join(' · ');
}
function imagem_(body, fileId, largura) {
  try {
    const img = body.appendParagraph('').appendInlineImage(DriveApp.getFileById(fileId).getBlob());
    const k = largura / img.getWidth();
    img.setWidth(largura).setHeight(Math.round(img.getHeight() * k));
    return img;
  } catch (e) { body.appendParagraph('[imagem indisponível: ' + e.message + ']'); }
}

/** Escreve todos os blocos de uma unidade. `completo` inclui a ficha de identificação. */
function escreverUnidade_(body, p, completo) {
  const H1 = completo ? DocumentApp.ParagraphHeading.TITLE : DocumentApp.ParagraphHeading.HEADING1;
  const H2 = completo ? DocumentApp.ParagraphHeading.HEADING1 : DocumentApp.ParagraphHeading.HEADING2;
  const H3 = completo ? DocumentApp.ParagraphHeading.HEADING2 : DocumentApp.ParagraphHeading.HEADING3;
  const H4 = DocumentApp.ParagraphHeading.HEADING4;
  const id = p.identificacao || {};

  h_(body, p.unidade.nome + ' (' + p.unidade.sigla + ')', H1);
  body.appendParagraph(p.unidade.macro + ' · Relatório de Gestão agosto–dezembro de 2026').editAsText().setItalic(true);
  if (completo) {
    h_(body, 'Identificação', H2);
    rot_(body, 'Responsável pelo preenchimento', id.responsavel + (id.cargo ? ' — ' + id.cargo : ''));
    rot_(body, 'Contato', [id.email, id.telefone].filter(String).join(' · '));
    rot_(body, 'Titular que validou', id.titular);
    rot_(body, 'Protocolo', p.protocolo + ' · enviado em ' + p.enviadoEm);
  }
  if (String(p.apresentacao || '').trim()) {
    h_(body, 'Apresentação', H2);
    paragrafos_(body, p.apresentacao);
  }

  h_(body, '1. Ações prioritárias do Plano de Gestão', H2);
  const comConteudo = (p.acoes || []).filter(temConteudoAcao_);
  const semRegistro = (p.acoes || []).filter(function (a) { return !temConteudoAcao_(a); });
  if (!comConteudo.length) body.appendParagraph('Nenhuma ação prioritária informada.');
  let eixo = '';
  comConteudo.forEach(function (a) {
    if (a.eixo !== eixo) { eixo = a.eixo; h_(body, eixo, H3); }
    h_(body, a.id + ' ' + a.titulo + (a.papel ? ' — ' + String(a.papel).toLowerCase() : ''), H4);
    // Situação e execução só existem em envios feitos antes da mudança do formulário.
    if (a.status || Number(a.pct) > 0) rot_(body, 'Situação', (a.status || 'não informada') + ' · execução acumulada ' + (a.pct || 0) + '%');
    rot_(body, 'O que foi feito', a.feito);
    marcos_(body, a.marcos);
    rot_(body, 'Resultados em números', a.numeros);
    rot_(body, 'Próximos passos e dificuldades', a.proximos);
    rot_(body, 'Processo SEI', a.sei);
  });
  if (semRegistro.length) body.appendParagraph('Sem registro no período: ' + semRegistro.map(function (a) { return a.id + ' ' + a.titulo; }).join('; ') + '.').editAsText().setFontSize(9).setItalic(true);
  const projs = (p.projetos || []).filter(function (x) { return x.nome; });
  if (projs.length) {
    h_(body, 'Outros programas e projetos', H3);
    projs.forEach(function (x) {
      h_(body, x.nome, H4);
      rot_(body, 'Eixo', x.eixo);
      rot_(body, 'Origem', [x.origem, x.origemDet].filter(Boolean).join(' — '));
      rot_(body, 'Situação', x.status);
      rot_(body, 'Descrição', x.descricao);
      marcos_(body, x.marcos);
      rot_(body, 'Processo SEI', x.sei);
    });
  }

  h_(body, '2. Produtos', H2);
  const prods = (p.produtos || []).filter(function (x) { return x.nome; });
  if (prods.length) tabela_(body, ['Produto', 'Tipo', 'Entrega', 'Ação / SEI', 'Descrição', 'Link'],
    prods.map(function (x) { return [x.nome, x.tipo, x.data, vinculo_(x), x.descricao, x.link]; }));
  else body.appendParagraph('Nenhum produto informado.');

  h_(body, '3. Parcerias e relações externas', H2);
  const parcs = (p.parcerias || []).filter(function (x) { return x.instituicao; });
  if (parcs.length) tabela_(body, ['Instituição', 'Natureza', 'Situação', 'Objeto', 'Ação / SEI', 'Resultados'],
    parcs.map(function (x) { return [x.instituicao, x.tipo, x.situacao, x.objeto, vinculo_(x), x.resultados]; }));
  else body.appendParagraph('Nenhuma parceria informada.');

  h_(body, '4. Destaques do semestre', H2);
  const dest = (p.destaques || []).filter(String);
  dest.forEach(function (d) { body.appendListItem(d).setGlyphType(DocumentApp.GlyphType.NUMBER); });
  if (!dest.length) body.appendParagraph('Nenhum destaque informado.');

  h_(body, '5. Perspectivas para 2027', H2);
  if (!perspectivas_(body, p.perspectivas)) body.appendParagraph('Nenhuma perspectiva informada.');

  h_(body, '6. Anexos', H2);
  (p.fotos || []).forEach(function (f) {
    if (!f.arquivoId) return;
    imagem_(body, f.arquivoId, 380);
    const legenda = [f.legenda, f.credito ? 'Foto: ' + f.credito : ''].filter(String).join(' — ');
    if (legenda) body.appendParagraph(legenda).editAsText().setFontSize(9).setItalic(true);
  });
  (p.anexos || []).filter(function (a) { return TIPOS_DOC.indexOf(a.tipo) >= 0; }).forEach(function (a) {
    const par = body.appendParagraph(a.tipo + ': ');
    par.appendText(a.nome).setLinkUrl(a.url);
  });
  const grafs = listaGraficos_(p.graficos);
  if (grafs.length) {
    const par = body.appendParagraph('');
    par.appendText('Gráficos da planilha:').setBold(true);
    tabela_(body, ['Gráfico', 'Programa, projeto ou parceria', 'O que mostra'],
      grafs.map(function (x) { return [x.titulo, x.vinculo, x.descricao]; }));
  }
  if (p.observacoes) { h_(body, 'Observações da unidade', H3); body.appendParagraph(p.observacoes); }
}

/* ============ Consolidação (rode quando o prazo encerrar) ============ */
/** Gera um único Google Doc com a versão mais recente de cada unidade, na ordem do organograma. */
function consolidar() {
  const c = cfg_();
  const sh = c.ss.getSheetByName('Respostas');
  const dados = sh.getDataRange().getValues().slice(1);
  const ultimo = {};
  dados.forEach(function (r) {
    const sigla = r[3], quando = new Date(r[0]);
    if (!sigla || ehTeste_(sigla, r[1])) return; // envios de teste nunca entram no consolidado
    if (!ultimo[sigla] || quando > ultimo[sigla].quando) ultimo[sigla] = { quando: quando, json: r[16] };
  });
  const siglas = Object.keys(ultimo).sort(function (a, b) {
    const ia = ORDEM_UNIDADES.indexOf(a), ib = ORDEM_UNIDADES.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  const envios = siglas.map(function (s) {
    const fid = String(ultimo[s].json).match(/[-\w]{25,}/);
    return JSON.parse(DriveApp.getFileById(fid[0]).getBlob().getDataAsString('UTF-8'));
  });

  const stamp = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd HH:mm');
  const doc = DocumentApp.create('Relatório de Gestão CJF — Ago-Dez 2026 — consolidado ' + stamp);
  const body = doc.getBody();
  body.setMarginLeft(56).setMarginRight(56);
  h_(body, 'Relatório de Gestão do Conselho da Justiça Federal', DocumentApp.ParagraphHeading.TITLE);
  body.appendParagraph('Agosto a dezembro de 2026 · ' + envios.length + ' unidades · consolidado em ' + stamp).editAsText().setItalic(true);

  h_(body, 'Insumos para a mensagem do dirigente', DocumentApp.ParagraphHeading.HEADING1);
  envios.forEach(function (p) {
    const dest = (p.destaques || []).filter(String);
    if (!dest.length) return; // destaques são opcionais
    body.appendParagraph(p.unidade.sigla + ' — ' + p.unidade.nome).editAsText().setBold(true);
    dest.forEach(function (d) { body.appendListItem(d); });
  });

  h_(body, 'Ações prioritárias com registro no período', DocumentApp.ParagraphHeading.HEADING1);
  const porAcao = {};
  envios.forEach(function (p) {
    (p.acoes || []).filter(temConteudoAcao_).forEach(function (a) {
      (porAcao[a.id] = porAcao[a.id] || { titulo: a.titulo, unidades: [] }).unidades.push(p.unidade.sigla);
    });
  });
  const linhas = Object.keys(porAcao).sort(function (a, b) { return a.localeCompare(b, 'pt', { numeric: true }); })
    .map(function (n) { return [n, porAcao[n].titulo, porAcao[n].unidades.join(', ')]; });
  if (linhas.length) tabela_(body, ['Nº', 'Ação', 'Unidades que informaram'], linhas, [44]);
  else body.appendParagraph('Nenhuma ação prioritária informada.');

  h_(body, 'Perspectivas para 2027', DocumentApp.ParagraphHeading.HEADING1);
  let comPerspectivas = 0;
  envios.forEach(function (p) {
    if (!listaPerspectivas_(p.perspectivas).length) return; // perspectivas são opcionais
    body.appendParagraph(p.unidade.sigla + ' — ' + p.unidade.nome).editAsText().setBold(true);
    perspectivas_(body, p.perspectivas);
    comPerspectivas++;
  });
  if (!comPerspectivas) body.appendParagraph('Nenhuma unidade informou perspectivas.');

  envios.forEach(function (p) {
    body.appendPageBreak();
    escreverUnidade_(body, p, false);
  });
  doc.saveAndClose();
  const f = DriveApp.getFileById(doc.getId());
  f.moveTo(c.root);
  Logger.log('Consolidado: ' + f.getUrl());
  return f.getUrl();
}

/* ============ Limpeza dos envios de teste (opcional) ============ */
/**
 * Remove das abas apenas as linhas com sigla TESTE e move para a lixeira (recuperável por 30 dias)
 * a pasta Anexos/TESTE e os documentos de teste. Respostas das unidades não são tocadas.
 */
function limparTestes() {
  const c = cfg_();
  let linhas = 0;
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    Object.keys(ABAS).forEach(function (nome) {
      const sh = c.ss.getSheetByName(nome);
      if (!sh || sh.getLastRow() < 2) return;
      const iSigla = ABAS[nome].indexOf('Sigla'), iProt = ABAS[nome].indexOf('Protocolo');
      const vals = sh.getRange(2, 1, sh.getLastRow() - 1, ABAS[nome].length).getValues();
      for (let k = vals.length - 1; k >= 0; k--) {
        if (ehTeste_(vals[k][iSigla], vals[k][iProt])) { sh.deleteRow(k + 2); linhas++; }
      }
    });
  } finally { lock.releaseLock(); }
  let arquivos = 0;
  const pastas = c.anexos.getFoldersByName(SIGLA_TESTE);
  while (pastas.hasNext()) { pastas.next().setTrashed(true); arquivos++; }
  const docs = c.docs.getFiles();
  while (docs.hasNext()) {
    const f = docs.next();
    if (f.getName().indexOf('[TESTE') === 0) { f.setTrashed(true); arquivos++; }
  }
  Logger.log('Envios de teste removidos: ' + linhas + ' linha(s); ' + arquivos + ' pasta(s)/documento(s) na lixeira.');
}
