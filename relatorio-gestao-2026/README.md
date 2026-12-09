# Formulário — Relatório de Gestão CJF (agosto a dezembro de 2026)

Formulário para as unidades do Conselho da Justiça Federal informarem o que foi feito no período, a partir das ações da matriz de execução e responsabilidade do Plano de Gestão 2026–2028.

## Acesso web e localização

- **Formulário**: https://andersonjonio-inova.github.io/publicacoes-cjf/relatorio-gestao-2026/
- **Código no GitHub**: https://github.com/andersonjonio-inova/publicacoes-cjf/tree/main/relatorio-gestao-2026
- **Situação do recebimento**: habilitado desde 9/12/2026. O envio exige o código de acesso, que chega embutido no **link do convite**; o protocolo só aparece depois que o serviço confirma a gravação no Drive.
- **Serviço (app da Web do Apps Script)**: https://script.google.com/macros/s/AKfycbyeyXFrH22SF7RFxGbBIePXGBLfmDF9ZerHRa71UxmLRrWYxpWUEVAc2iPnFgM8cri_/exec — um GET devolve só `{ok, servico, configurado}`, sem dados.
- **Modo de teste**: https://andersonjonio-inova.github.io/publicacoes-cjf/relatorio-gestao-2026/?teste=1 — mostra apenas a unidade sintética TESTE; os envios ficam marcados e não entram no consolidado.
- O formulário está em uma subpasta do repositório de publicações, preservando as demais páginas. Este repositório reúne materiais de trabalho e não representa um portal oficial do CJF.

## Estrutura

- **`docs/`** — o formulário (`index.html`), publicado pelo GitHub Pages.
- **`apps-script/`** — o serviço no Google Apps Script que recebe os envios e grava tudo no Google Drive (planilha de respostas, pasta de anexos e um Google Doc por unidade).

Nesta pasta local, o HTML está em `docs/index.html`. No repositório compartilhado, ele é publicado como `relatorio-gestao-2026/index.html`; o serviço e este guia ficam junto dele, em `relatorio-gestao-2026/apps-script/` e `relatorio-gestao-2026/README.md`. As instruções abaixo usam os caminhos locais; no GitHub, edite o HTML publicado na raiz da subpasta.

```
Navegador da unidade ──(GitHub Pages: docs/index.html)──POST──▶ Apps Script (doPost) ──▶ Google Drive
```

## 1. Serviço no Google Apps Script
O serviço já está publicado (projeto **Relatório de Gestão CJF — formulário Ago-Dez 2026**, no Drive do proprietário), como **App da Web**, *executar como*: proprietário, *acesso*: qualquer pessoa — exigência para o formulário público, que não tem login. As respostas e os anexos ficam privados no Drive do proprietário.

Para recriar em outra conta:
1. Crie o projeto (pelo editor em script.google.com ou com `clasp create-script --type standalone`) com `apps-script/Code.gs` e `apps-script/appsscript.json`.
2. No editor, execute **`configurar`** e autorize: cria a pasta, a planilha e as abas e define um código de acesso aleatório.
3. Veja o código em **Configurações do projeto → Propriedades do script → `ACCESS_CODE`**. Nunca o publique no GitHub.

### Link do convite
O formulário não tem campo de código: ele vem no link enviado por e-mail às unidades, depois do `#`:
```
https://andersonjonio-inova.github.io/publicacoes-cjf/relatorio-gestao-2026/#c=<código>
```
Ao abrir o link, o formulário guarda o código no navegador e o retira da barra de endereço. O trecho após `#` não é enviado ao servidor do GitHub Pages. Quem abrir o formulário sem o link pode preencher o rascunho, mas vê o aviso para usar o link do convite e não consegue enviar. Para testar: `…/relatorio-gestao-2026/?teste=1#c=<código>`.
4. **Implantar → Nova implantação → App da Web** (*Executar como*: Eu · *Quem pode acessar*: Qualquer pessoa) e copie a URL terminada em `/exec`.

**Sem `ACCESS_CODE` configurado, o serviço recusa todos os envios** — ele nunca fica aberto por falta de configuração.

## 2. Ligar o formulário ao serviço
Em `docs/index.html` (no GitHub, `relatorio-gestao-2026/index.html`), a constante `API_URL` guarda a URL `/exec`. Se ela ficar vazia, o formulário volta ao modo de rascunho: o envio fica bloqueado, com aviso, e nada é gravado nem confirmado como recebido.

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
Ao encerrar o prazo, execute **`consolidar`** no Apps Script: sai um Google Doc com os destaques de todas as unidades (insumo para a mensagem do dirigente), a tabela de execução das ações e o relatório de cada unidade na ordem do organograma. Reenvios são aceitos; vale o mais recente de cada unidade. Envios de teste (sigla `TESTE`) nunca entram no consolidado.

### Envios de teste
- Abra o formulário com `?teste=1`: só a unidade sintética **TESTE** aparece. O serviço aceita essa sigla, grava com a marca TESTE em todas as abas e cria o documento com o prefixo “[TESTE — dados sintéticos]”.
- Para retirar os testes antes de abrir a coleta, execute **`limparTestes`** no editor: remove só as linhas com sigla TESTE e manda para a lixeira (recuperável por 30 dias) a pasta `Anexos/TESTE` e os documentos de teste. Respostas das unidades não são tocadas.

## Manutenção
- **Unidades e ações**: constantes `UNITS` e `ACOES` no início do `<script>` de `docs/index.html` (`[nº, título, descrição, [responsáveis], [participantes]]`).
- **Ordem no consolidado**: `ORDEM_UNIDADES` em `apps-script/Code.gs`.
- **Alterou o `Code.gs`?** Publique uma nova versão na **mesma implantação**, para a URL não mudar: no editor, **Implantar → Gerenciar implantações → Editar → Nova versão**; pelo terminal, `clasp push` e `clasp create-deployment -i AKfycbyeyXFrH22SF7RFxGbBIePXGBLfmDF9ZerHRa71UxmLRrWYxpWUEVAc2iPnFgM8cri_ -d "descrição"`. Não crie uma implantação nova: ela teria outra URL.
- **Unidade nova?** Inclua a sigla em `UNITS` (formulário) **e** em `ORDEM_UNIDADES` (serviço): o serviço recusa siglas fora dessa lista.

## Segurança
- O repositório e a URL do serviço são públicos; o **código de acesso** impede envios de quem não recebeu o convite. Ele fica só nas Propriedades do script. Se vazar, execute **`gerarNovoCodigoAcesso`** no editor (o novo código aparece no registro de execução) e envie às unidades o novo link do convite; quem abrir o link novo passa a usar o código novo.
- O serviço só aceita as siglas do organograma (e `TESTE`), confere o protocolo e grava como texto qualquer valor que comece com `=`, `+`, `-` ou `@`, para que nada vire fórmula na planilha.
- Os anexos e as respostas ficam somente no Google Drive de quem implantou o serviço; nada é gravado no GitHub.
- Fotos são reduzidas a 1600 px no navegador; planilhas e documentos até 20 MB cada.
