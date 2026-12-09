# Formulário — Relatório de Gestão CJF (agosto a dezembro de 2026)

Formulário para as unidades do Conselho da Justiça Federal informarem o que foi feito no período, a partir das ações prioritárias do Plano de Gestão 2026–2028.

O formulário tem a Identificação e seis blocos: **1 · Ações prioritárias do Plano de Gestão** (a unidade abre cada eixo e marca as ações em que atuou; para cada ação marcada abrem-se os campos de preenchimento; logo abaixo, "Outros programas e projetos"), **2 · Produtos**, **3 · Parcerias e relações externas**, **4 · Apresentação e destaques**, **5 · Perspectivas para 2027** e **6 · Anexos** (fotos, planilha de gráficos e indicadores com a descrição de cada gráfico, outros documentos e observações). As ações não vêm mais pré-atribuídas a cada unidade: qualquer unidade pode marcar qualquer ação do Plano, o que evita vincular a unidade a ações pelas quais ela não responde.

O **guia de preenchimento** tem nove passos curtos (boas-vindas, Identificação, blocos 1 a 6 e envio), cada um com o que informar e onde a informação aparece no relatório, e um atalho para o bloco. Ele não abre sozinho: abre pelo botão "Ver o guia de preenchimento", no cabeçalho, e pelo botão "Como preencher" de cada bloco, que vai direto ao passo correspondente. Em cada passo de bloco, a página rola até o bloco, o título dele fica iluminado e a caixa do guia aparece logo abaixo, apontando para ele; o passo de envio aponta para o botão "Enviar relatório". O botão "Preencher" do passo fecha o guia e leva ao primeiro campo do bloco.

## Acesso web e localização

- **Formulário**: https://andersonjonio-inova.github.io/publicacoes-cjf/relatorio-gestao-2026/
- **Código no GitHub**: https://github.com/andersonjonio-inova/publicacoes-cjf/tree/main/relatorio-gestao-2026
- **Situação do recebimento**: habilitado desde 9/12/2026. Não há código de acesso: qualquer pessoa com o link do formulário pode enviar. O protocolo só aparece depois que o serviço confirma a gravação no Drive.
- **Serviço (app da Web do Apps Script)**: https://script.google.com/macros/s/AKfycbyeyXFrH22SF7RFxGbBIePXGBLfmDF9ZerHRa71UxmLRrWYxpWUEVAc2iPnFgM8cri_/exec — um GET devolve só `{ok, servico, configurado, recebendo}`, sem dados.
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
2. No editor, execute **`configurar`** e autorize: cria a pasta, a planilha e as abas.
3. **Implantar → Nova implantação → App da Web** (*Executar como*: Eu · *Quem pode acessar*: Qualquer pessoa) e copie a URL terminada em `/exec`.

### Abrir e encerrar o recebimento
- O recebimento fica aberto a partir da implantação.
- Ao fim do prazo, execute **`encerrarRecebimento`** no editor: o serviço passa a recusar novos envios, com aviso a quem tentar enviar. Nada do que já foi gravado é alterado.
- Para voltar a receber, execute **`reabrirRecebimento`**.

## 2. Ligar o formulário ao serviço
Em `docs/index.html` (no GitHub, `relatorio-gestao-2026/index.html`), a constante `API_URL` guarda a URL `/exec`. Se ela ficar vazia, o formulário volta ao modo de rascunho: o envio fica bloqueado, com aviso, e nada é gravado nem confirmado como recebido.

## 3. Ativar o GitHub Pages
O repositório `publicacoes-cjf` já publica o branch `main`, pasta `/ (root)`. Mantenha essa configuração e envie o HTML para `relatorio-gestao-2026/index.html`. Não substitua o `index.html` da raiz nem altere a origem para `/docs`, pois isso afetaria as demais publicações.

Se usar um repositório dedicado com a estrutura desta pasta local, configure **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/docs` → Save**.

## Onde ficam as respostas
```
Relatório de Gestão CJF — Ago-Dez 2026/          (no Drive de quem implantou o Apps Script)
├─ Respostas — Relatório de Gestão CJF   abas: Respostas, Ações, Outros projetos, Produtos,
│                                         Parcerias, Marcos, Perspectivas, Gráficos, Destaques, Anexos
├─ Relatórios por unidade/               um Google Doc por envio, com as fotos
├─ Anexos/<SIGLA>/<protocolo>/           fotos, planilhas, documentos e o JSON completo do envio
└─ Relatório de Gestão … consolidado     gerado pela função consolidar()
```
Ao encerrar o prazo, execute **`consolidar`** no Apps Script: sai um Google Doc com os destaques de todas as unidades (insumo para a mensagem do dirigente), o quadro das ações prioritárias com registro no período (cada ação com as unidades que a informaram), as perspectivas para 2027 de todas as unidades e o relatório de cada unidade na ordem do organograma. O capítulo de cada unidade abre com a apresentação do período e traz, em cada ação ou projeto, o quadro "Data | Marco" e o processo SEI. Reenvios são aceitos; vale o mais recente de cada unidade. Envios de teste (sigla `TESTE`) nunca entram no consolidado.

Campos de rastreio: processo SEI (ações, outros projetos, produtos e parcerias), marcos com data (ações e outros projetos, gravados um por linha na aba Marcos) e origem dos outros projetos. A aba Perspectivas tem uma linha por frente informada, e a aba Gráficos uma linha por gráfico descrito (título, programa, projeto ou parceria a que se refere e o que mostra); no documento da unidade, os gráficos aparecem em quadro no bloco 6.

Na aba Ações, as colunas "Papel da unidade", "Situação" e "% execução" foram mantidas para não deslocar as demais, mas ficam vazias nos envios novos: o formulário não pergunta mais o papel da unidade, a situação nem a execução acumulada. Envios antigos continuam exibindo esses dados no documento.

### Envios de teste
- Abra o formulário com `?teste=1`: só a unidade sintética **TESTE** aparece. O serviço aceita essa sigla, grava com a marca TESTE em todas as abas e cria o documento com o prefixo “[TESTE — dados sintéticos]”.
- Para retirar os testes antes de abrir a coleta, execute **`limparTestes`** no editor: remove só as linhas com sigla TESTE e manda para a lixeira (recuperável por 30 dias) a pasta `Anexos/TESTE` e os documentos de teste. Respostas das unidades não são tocadas.

## Manutenção
- **Unidades**: constante `UNITS` em `docs/index.html`, com siglas e nomes do organograma do CJF de 24/8/2026. A Secretaria-Geral reúne ASESG, ASSES, ASINT, ASIJF e NUCOM (Núcleo de Comunicação), além de SPO, SGO e STI; a Diretoria-Geral reúne ASJUR, CESEGI, CEGDOC e CEREVI, além de SGP e SAD. Os gabinetes (GAB-SG, GAB-DG) respondem pela própria SG ou DG. A Corregedoria-Geral e as unidades vinculadas (CEJ, TNU) não fazem parte da lista. Em 9/12/2026 as siglas ASI e AJ passaram a ASIJF e ASJUR; o formulário migra rascunhos salvos com a sigla antiga.
- **Ações**: constantes `EIXOS` e `ACOES` no início do `<script>` de `docs/index.html` (`ACOES`: `[nº, título, descrição, [responsáveis], [participantes]]`). O eixo sai do número da ação (1.3 → eixo 1). As listas de responsáveis e participantes ficaram só como referência da matriz: o formulário não as usa mais.
- **Guia de preenchimento**: constante `GUIA` em `docs/index.html`. Atualize-a sempre que mudar um bloco do formulário ou a estrutura do documento gerado.
- **Ordem no consolidado**: `ORDEM_UNIDADES` em `apps-script/Code.gs`.
- **Alterou o `Code.gs`?** Publique uma nova versão na **mesma implantação**, para a URL não mudar: no editor, **Implantar → Gerenciar implantações → Editar → Nova versão**; pelo terminal, `clasp push` e `clasp create-deployment -i AKfycbyeyXFrH22SF7RFxGbBIePXGBLfmDF9ZerHRa71UxmLRrWYxpWUEVAc2iPnFgM8cri_ -d "descrição"`. Não crie uma implantação nova: ela teria outra URL.
- **Unidade nova?** Inclua a sigla em `UNITS` (formulário) **e** em `ORDEM_UNIDADES` (serviço): o serviço recusa siglas fora dessa lista.
- **Coluna ou aba nova?** Acrescente-a em `ABAS` (`Code.gs`), sempre no **fim** da aba (o `consolidar` lê a coluna 17 da aba Respostas pela posição), e aumente `VERSAO_ABAS`. No primeiro envio seguinte, o serviço cria as abas que faltam e completa os cabeçalhos, sem mexer nas respostas gravadas.

## Segurança
- O formulário e a URL do serviço são públicos e **não há código de acesso**: qualquer pessoa que encontre o formulário pode enviar. Confira a coluna de responsável e e-mail ao consolidar e use `encerrarRecebimento` ao fim do prazo.
- O serviço só aceita as siglas do organograma (e `TESTE`), confere o protocolo e grava como texto qualquer valor que comece com `=`, `+`, `-` ou `@`, para que nada vire fórmula na planilha.
- Os anexos e as respostas ficam somente no Google Drive de quem implantou o serviço; nada é gravado no GitHub.
- Fotos são reduzidas a 1600 px no navegador; planilhas e documentos até 20 MB cada. O serviço também recusa arquivos acima de 20 MB.
