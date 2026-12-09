# Formulário — Relatório de Gestão CJF (agosto a dezembro de 2026)

Formulário para as unidades do Conselho da Justiça Federal informarem o que foi feito no período, a partir das ações da matriz de execução e responsabilidade do Plano de Gestão 2026–2028.

## Acesso web e localização

- **Formulário**: https://andersonjonio-inova.github.io/publicacoes-cjf/relatorio-gestao-2026/
- **Código no GitHub**: https://github.com/andersonjonio-inova/publicacoes-cjf/tree/main/relatorio-gestao-2026
- **Situação do recebimento**: ainda não habilitado. Sem a URL do Apps Script, não há envio, protocolo de recebimento ou gravação no Drive; o rascunho permanece apenas no navegador, sem os anexos.
- O formulário está em uma subpasta do repositório de publicações, preservando as demais páginas. Este repositório reúne materiais de trabalho e não representa um portal oficial do CJF.

## Estrutura

- **`docs/`** — o formulário (`index.html`), publicado pelo GitHub Pages.
- **`apps-script/`** — o serviço no Google Apps Script que recebe os envios e grava tudo no Google Drive (planilha de respostas, pasta de anexos e um Google Doc por unidade).

Nesta pasta local, o HTML está em `docs/index.html`. No repositório compartilhado, ele é publicado como `relatorio-gestao-2026/index.html`; o serviço e este guia ficam junto dele, em `relatorio-gestao-2026/apps-script/` e `relatorio-gestao-2026/README.md`. As instruções abaixo usam os caminhos locais; no GitHub, edite o HTML publicado na raiz da subpasta.

```
Navegador da unidade ──(GitHub Pages: docs/index.html)──POST──▶ Apps Script (doPost) ──▶ Google Drive
```

## 1. Publicar o serviço no Google Apps Script
1. Em **script.google.com**, crie um projeto **Relatório de Gestão CJF**.
2. Cole o conteúdo de `apps-script/Code.gs` em `Código.gs`.
3. Em **Configurações do projeto ⚙**, marque *Mostrar arquivo de manifesto "appsscript.json"* e cole o conteúdo de `apps-script/appsscript.json`.
4. Execute **`setup`** e autorize. O registro mostra os links da pasta e da planilha criadas no seu Drive.
5. Edite a função **`definirCodigoAcesso`**, troque `TROQUE-ESTE-CODIGO` pelo código que as unidades vão receber e execute-a. *(Sem código definido, o serviço aceita qualquer envio.)*
6. **Implantar → Nova implantação → App da Web**: *Executar como*: **Eu** · *Quem pode acessar*: **Qualquer pessoa**.
7. Copie a URL do app da Web (termina em `/exec`).

## 2. Ligar o formulário ao serviço
Em `docs/index.html`, procure `const API_URL="";` e cole a URL entre as aspas:
```js
const API_URL="https://script.google.com/macros/s/AKfy.../exec";
```
Sem a URL, o formulário pode ser consultado e preenchido como rascunho, mas o envio fica bloqueado: nada é gravado no Drive nem confirmado como recebido.

## 3. Ativar o GitHub Pages
O repositório `publicacoes-cjf` já publica o branch `main`, pasta `/ (root)`. Mantenha essa configuração e envie o HTML para `relatorio-gestao-2026/index.html`. Não substitua o `index.html` da raiz nem altere a origem para `/docs`, pois isso afetaria as demais publicações.

Se usar um repositório dedicado com a estrutura desta pasta local, configure **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/docs` → Save**.

## Onde ficam as respostas
```
Relatório de Gestão CJF — Ago-Dez 2026/          (no Drive de quem implantou o Apps Script)
├─ Respostas — Relatório de Gestão CJF   abas: Respostas, Ações, Outros projetos, Produtos,
│                                         Parcerias, Destaques, Anexos
├─ Relatórios por unidade/               um Google Doc por envio, com as fotos
├─ Anexos/<SIGLA>/<protocolo>/           fotos, planilhas, documentos e o JSON completo do envio
└─ Relatório de Gestão … consolidado     gerado pela função consolidar()
```
Ao encerrar o prazo, execute **`consolidar`** no Apps Script: sai um Google Doc com os destaques de todas as unidades (insumo para a mensagem do dirigente), a tabela de execução das ações e o relatório de cada unidade na ordem do organograma. Reenvios são aceitos; vale o mais recente de cada unidade.

## Manutenção
- **Unidades e ações**: constantes `UNITS` e `ACOES` no início do `<script>` de `docs/index.html` (`[nº, título, descrição, [responsáveis], [participantes]]`).
- **Ordem no consolidado**: `ORDEM_UNIDADES` em `apps-script/Code.gs`.
- **Alterou o `Code.gs`?** Cole no editor e use **Implantar → Gerenciar implantações → Editar → Nova versão**: a URL não muda.
- **Sincronizar pelo terminal (opcional)**: `npm i -g @google/clasp`, `clasp login`, `clasp clone <ID do script> --rootDir apps-script`; depois, `clasp push`.

## Segurança
- O repositório e a URL do serviço são públicos; o **código de acesso** impede envios de quem não recebeu o convite. Troque-o se vazar (execute `definirCodigoAcesso` de novo).
- Os anexos e as respostas ficam somente no Google Drive de quem implantou o serviço; nada é gravado no GitHub.
- Fotos são reduzidas a 1600 px no navegador; planilhas e documentos até 20 MB cada.
