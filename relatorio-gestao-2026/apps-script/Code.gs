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
const ORDEM_UNIDADES = ['ASI','SG','SPO','SGO','STI','DG','SGP','SAD','AJ','SE','SPI','SGI','DPJ','SA','COM','SSI','SRI','CER','OUV','CEJ','CG','TNU','CESEGI'];
/** Sigla reservada aos envios de teste (formulário aberto com ?teste=1). Fica marcada e não entra no consolidado. */
const SIGLA_TESTE = 'TESTE';

const ABAS = {
  'Respostas':   ['Data/hora','Protocolo','Macrounidade','Sigla','Unidade','Responsável','Cargo','E-mail','Telefone','Titular que validou','Destaque 1','Destaque 2','Destaque 3','Observações','Relatório (Google Doc)','Pasta de anexos','Dados completos (JSON)'],
  'Ações':       ['Protocolo','Sigla','Nº','Ação','Eixo','Papel da unidade','Situação','% execução','O que foi feito','Resultados em números','Próximos passos e dificuldades'],
  'Outros projetos': ['Protocolo','Sigla','Nome','Eixo','Situação','Descrição'],
  'Produtos':    ['Protocolo','Sigla','Produto','Tipo','Mês de entrega','Ação vinculada','Descrição','Link'],
  'Parcerias':   ['Protocolo','Sigla','Instituição','Natureza','Situação','Objeto','Mês','Ação vinculada','Resultados'],
  'Destaques':   ['Protocolo','Macrounidade','Sigla','Unidade','Nº','Destaque','Caracteres'],
  'Anexos':      ['Protocolo','Sigla','Tipo','Arquivo','Legenda','Crédito','Ação vinculada','Link','ID do arquivo']
};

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
  Object.keys(ABAS).forEach(function (nome, i) {
    let sh = ss.getSheetByName(nome);
    if (!sh) sh = (i === 0 && ss.getSheets().length === 1 && ss.getSheets()[0].getLastRow() === 0)
      ? ss.getSheets()[0].setName(nome) : ss.insertSheet(nome);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, ABAS[nome].length).setValues([ABAS[nome]])
        .setFontWeight('bold').setBackground('#002f6c').setFontColor('#ffffff').setWrap(true);
      sh.setFrozenRows(1);
    }
  });
  Logger.log('Pasta: ' + root.getUrl());
  Logger.log('Planilha: ' + ss.getUrl());
  return { pasta: root.getUrl(), planilha: ss.getUrl() };
}

function cfg_() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SHEET_ID')) setup();
  return {
    root: DriveApp.getFolderById(p.getProperty('ROOT_ID')),
    docs: DriveApp.getFolderById(p.getProperty('DOCS_ID')),
    anexos: DriveApp.getFolderById(p.getProperty('ANEXOS_ID')),
    ss: SpreadsheetApp.openById(p.getProperty('SHEET_ID'))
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
/** Verificação de funcionamento: não expõe dados, só informa se o recebimento está configurado. */
function doGet() {
  const p = PropertiesService.getScriptProperties();
  const configurado = !!(p.getProperty('ACCESS_CODE') && p.getProperty('SHEET_ID'));
  return ContentService.createTextOutput(JSON.stringify({ ok: true, servico: TITULO, configurado: configurado }))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Recebe as chamadas do formulário publicado no GitHub Pages. Corpo: {fn, arg, codigo}. */
function doPost(e) {
  let out;
  try {
    const req = JSON.parse(e.postData.contents);
    verificarCodigo_(req.codigo);
    const fns = { uploadFile: uploadFile, submitReport: submitReport };
    if (!fns[req.fn]) throw new Error('Operação desconhecida.');
    out = { ok: true, resultado: fns[req.fn](req.arg) };
  } catch (err) {
    out = { ok: false, erro: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Código de acesso guardado em Propriedades do script (ACCESS_CODE).
 * Sem código configurado, o serviço recusa todos os envios: nunca fica aberto por falta de configuração.
 */
function verificarCodigo_(codigo) {
  const esperado = PropertiesService.getScriptProperties().getProperty('ACCESS_CODE');
  if (!esperado) throw new Error('O recebimento ainda não foi configurado. Nenhuma informação foi gravada.');
  if (!iguais_(normalizarCodigo_(codigo), normalizarCodigo_(esperado))) throw new Error('Código de acesso inválido. Nenhuma informação foi gravada.');
}
function normalizarCodigo_(v) { return String(v || '').trim().toUpperCase(); }
/** Comparação em tempo constante, para não revelar o código pelo tempo de resposta. */
function iguais_(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
/** Gera um código no formato CJF-XXXX-XXXX, sem caracteres ambíguos (0/O, 1/I/L). */
function gerarCodigo_() {
  const alfabeto = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now());
  let s = '';
  for (let i = 0; i < 8; i++) s += alfabeto.charAt((bytes[i] + 256) % alfabeto.length);
  return 'CJF-' + s.slice(0, 4) + '-' + s.slice(4);
}

/**
 * Rode uma vez no editor (Executar → configurar): cria a pasta, a planilha e as abas e,
 * se ainda não houver, define o código de acesso. O código fica em
 * Configurações do projeto → Propriedades do script → ACCESS_CODE. Não o publique no GitHub.
 */
function configurar() {
  const r = setup();
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ACCESS_CODE')) {
    // CODIGO_INICIAL_ só existe se um arquivo local, fora do repositório, for enviado junto na primeira configuração.
    const inicial = (typeof CODIGO_INICIAL_ === 'string' && CODIGO_INICIAL_) ? normalizarCodigo_(CODIGO_INICIAL_) : gerarCodigo_();
    props.setProperty('ACCESS_CODE', inicial);
    Logger.log('Código de acesso definido. Consulte-o em Configurações do projeto → Propriedades do script.');
  } else {
    Logger.log('Código de acesso já existente: mantido.');
  }
  return r;
}

/** Troca o código de acesso (use se ele vazar). O novo código aparece no registro de execução. */
function gerarNovoCodigoAcesso() {
  const novo = gerarCodigo_();
  PropertiesService.getScriptProperties().setProperty('ACCESS_CODE', novo);
  Logger.log('Novo código de acesso: ' + novo + ' (envie às unidades; o anterior deixou de valer).');
}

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
      p.destaques[0], p.destaques[1], p.destaques[2], p.observacoes, doc.getUrl(), pasta.getUrl(), json.getUrl()]]);
    append_(c.ss, 'Ações', (p.acoes || []).filter(temConteudoAcao_).map(function (a) {
      return [pr, sg, a.id, a.titulo, a.eixo, a.papel, a.status, Number(a.pct || 0) / 100, a.feito, a.numeros, a.proximos]; }));
    append_(c.ss, 'Outros projetos', (p.projetos || []).filter(function (x) { return x.nome; }).map(function (x) {
      return [pr, sg, x.nome, x.eixo, x.status, x.descricao]; }));
    append_(c.ss, 'Produtos', (p.produtos || []).filter(function (x) { return x.nome; }).map(function (x) {
      return [pr, sg, x.nome, x.tipo, x.data, acao(x.acao), x.descricao, x.link]; }));
    append_(c.ss, 'Parcerias', (p.parcerias || []).filter(function (x) { return x.instituicao; }).map(function (x) {
      return [pr, sg, x.instituicao, x.tipo, x.situacao, x.objeto, x.data, acao(x.acao), x.resultados]; }));
    append_(c.ss, 'Destaques', (p.destaques || []).map(function (d, i) {
      return [pr, p.unidade.macro, sg, p.unidade.nome, i + 1, d, String(d || '').length]; }));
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
function temConteudoAcao_(a) { return a.status || a.feito || a.numeros || a.proximos || Number(a.pct) > 0; }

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
function tabela_(body, cab, linhas) {
  if (!linhas.length) return;
  const t = body.appendTable([cab].concat(linhas).map(function (r) { return r.map(function (v) { return v == null ? '' : String(v); }); }));
  t.setBorderColor('#d9dfdc');
  const h = t.getRow(0);
  for (let i = 0; i < h.getNumCells(); i++) h.getCell(i).setBackgroundColor(COR_TAB).editAsText().setForegroundColor('#ffffff').setBold(true);
  for (let r = 0; r < t.getNumRows(); r++) for (let i = 0; i < t.getRow(r).getNumCells(); i++) t.getRow(r).getCell(i).editAsText().setFontSize(9);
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

  h_(body, '0. Programas e projetos', H2);
  const comConteudo = (p.acoes || []).filter(temConteudoAcao_);
  const semRegistro = (p.acoes || []).filter(function (a) { return !temConteudoAcao_(a); });
  let eixo = '';
  comConteudo.forEach(function (a) {
    if (a.eixo !== eixo) { eixo = a.eixo; h_(body, eixo, H3); }
    h_(body, a.id + ' ' + a.titulo + ' — ' + a.papel.toLowerCase(), H4);
    rot_(body, 'Situação', (a.status || 'não informada') + ' · execução acumulada ' + (a.pct || 0) + '%');
    rot_(body, 'O que foi feito', a.feito);
    rot_(body, 'Resultados em números', a.numeros);
    rot_(body, 'Próximos passos e dificuldades', a.proximos);
  });
  if (semRegistro.length) body.appendParagraph('Sem registro no período: ' + semRegistro.map(function (a) { return a.id + ' ' + a.titulo; }).join('; ') + '.').editAsText().setFontSize(9).setItalic(true);
  const projs = (p.projetos || []).filter(function (x) { return x.nome; });
  if (projs.length) {
    h_(body, 'Outros programas e projetos', H3);
    projs.forEach(function (x) { h_(body, x.nome, H4); rot_(body, 'Eixo', x.eixo); rot_(body, 'Situação', x.status); rot_(body, 'Descrição', x.descricao); });
  }

  h_(body, '1. Produtos', H2);
  const prods = (p.produtos || []).filter(function (x) { return x.nome; });
  if (prods.length) tabela_(body, ['Produto', 'Tipo', 'Entrega', 'Ação', 'Descrição', 'Link'],
    prods.map(function (x) { return [x.nome, x.tipo, x.data, x.acao, x.descricao, x.link]; }));
  else body.appendParagraph('Nenhum produto informado.');

  h_(body, '2. Parcerias e relações externas', H2);
  const parcs = (p.parcerias || []).filter(function (x) { return x.instituicao; });
  if (parcs.length) tabela_(body, ['Instituição', 'Natureza', 'Situação', 'Objeto', 'Ação', 'Resultados'],
    parcs.map(function (x) { return [x.instituicao, x.tipo, x.situacao, x.objeto, x.acao, x.resultados]; }));
  else body.appendParagraph('Nenhuma parceria informada.');

  h_(body, '3. Destaques do semestre', H2);
  (p.destaques || []).forEach(function (d) { if (d) body.appendListItem(d).setGlyphType(DocumentApp.GlyphType.NUMBER); });

  h_(body, '4. Anexos', H2);
  (p.fotos || []).forEach(function (f) {
    if (!f.arquivoId) return;
    imagem_(body, f.arquivoId, 380);
    const leg = body.appendParagraph((f.legenda || 'Sem legenda') + ' — Foto: ' + (f.credito || 's/ crédito'));
    leg.editAsText().setFontSize(9).setItalic(true);
  });
  (p.anexos || []).filter(function (a) { return a.tipo === 'Planilha de dados' || a.tipo === 'Documento'; }).forEach(function (a) {
    const par = body.appendParagraph(a.tipo + ': ');
    par.appendText(a.nome).setLinkUrl(a.url);
  });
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
    body.appendParagraph(p.unidade.sigla + ' — ' + p.unidade.nome).editAsText().setBold(true);
    (p.destaques || []).forEach(function (d) { if (d) body.appendListItem(d); });
  });

  h_(body, 'Execução das ações do Plano de Gestão', DocumentApp.ParagraphHeading.HEADING1);
  const linhas = [];
  envios.forEach(function (p) {
    (p.acoes || []).filter(temConteudoAcao_).forEach(function (a) { linhas.push([a.id, a.titulo, p.unidade.sigla, a.papel, a.status, (a.pct || 0) + '%']); });
  });
  linhas.sort(function (a, b) { return a[0].localeCompare(b[0], 'pt', { numeric: true }); });
  tabela_(body, ['Nº', 'Ação', 'Unidade', 'Papel', 'Situação', 'Execução'], linhas);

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
