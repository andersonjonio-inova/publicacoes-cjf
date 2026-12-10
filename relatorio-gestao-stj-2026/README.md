# Formulário — Relatório de Gestão STJ (agosto a dezembro de 2026)

Formulário para as unidades do Superior Tribunal de Justiça informarem o que foi feito no período, a partir das ações prioritárias do Plano de Gestão do STJ para o biênio 2026–2028. É uma cópia independente do formulário do CJF: página, serviço do Apps Script, planilha e pasta no Drive próprios. Nada do formulário do CJF é compartilhado ou alterado.

O formulário tem a Identificação e seis blocos: **1 · Ações prioritárias do Plano de Gestão** (a unidade abre cada eixo e marca as ações em que atuou; para cada ação marcada abrem-se os campos de preenchimento; logo abaixo, "Outros programas e projetos"), **2 · Produtos**, **3 · Parcerias e relações externas**, **4 · Apresentação e destaques**, **5 · Perspectivas para 2027** e **6 · Anexos** (fotos, planilha de gráficos e indicadores com a descrição de cada gráfico, outros documentos e observações).

### O que muda em relação ao formulário do CJF
- **Unidade digitada**: na Identificação não há lista de unidades. A pessoa escreve o nome completo da unidade, seguido da sigla, em um campo obrigatório (até 150 caracteres). O formulário avisa que, num reenvio, é preciso usar o mesmo nome.
- **Ações do Plano de Gestão do STJ**: 50 ações em seis eixos e no Pilar de Sustentação, com a numeração do anexo "Matriz de execução e responsabilidade" do Plano (arquivo `PLANO DE GESTAO STJ.pdf`, que já usa as unidades do organograma aprovado em 20/8/2026). Onde o anexo e o resumo do Plano divergem, vale o anexo. Exemplo: a ação 1.3 é a "Reestruturação da Secretaria de Admissibilidade da Presidência", e não a "Reorganização da ARP" do resumo.
- **Textos**: cabeçalho, orientações, exemplos dos campos e guia de preenchimento falam do STJ (unidades do Tribunal, Plano do biênio 2026–2028, parceiros como tribunais, CJF, CNJ e órgãos do sistema de justiça).
- **Identidade visual**: segue o portal stj.jus.br. Há uma faixa branca com o logotipo oficial (`logo_stj.svg` do portal, embutido no HTML) e azul-marinho `#004164` na barra superior e no cabeçalho. As ações usam o azul `#0a608f`, e o botão "Enviar relatório" usa o dourado `#f5af00` do portal. A fonte é a Ubuntu, a mesma do portal.
- **Protocolo**: `STJ-aaaammdd-hhmmss` (no modo de teste, `TESTE-aaaammdd-hhmmss`).
- **Rascunho**: um por navegador (`stj-relgestao-2026-rascunho`), separado do rascunho do formulário do CJF.

O **guia de preenchimento** tem nove passos curtos (boas-vindas, Identificação, blocos 1 a 6 e envio). Ele não abre sozinho: abre pelo botão "Ver o guia de preenchimento", no cabeçalho, e pelo botão "Como preencher" de cada bloco. Em cada passo, a página rola até o bloco, o título dele fica iluminado e a caixa do guia aparece logo abaixo, apontando para ele.

## Acesso web e localização

- **Formulário**: https://andersonjonio-inova.github.io/publicacoes-cjf/relatorio-gestao-stj-2026/
- **Modo de teste**: https://andersonjonio-inova.github.io/publicacoes-cjf/relatorio-gestao-stj-2026/?teste=1 — a unidade fica fixa como TESTE; os envios ficam marcados e não entram no consolidado.
- **Código no GitHub**: https://github.com/andersonjonio-inova/publicacoes-cjf/tree/main/relatorio-gestao-stj-2026
- **Situação do recebimento**: habilitado desde 10/12/2026, depois da autorização do proprietário. Não há código de acesso: qualquer pessoa com o link do formulário pode enviar. O protocolo só aparece depois que o serviço confirma a gravação no Drive.
- **Serviço (app da Web do Apps Script)**: https://script.google.com/macros/s/AKfycbxBolZZTS_LPjLF73ih9vSnffgpk8HlwL2iat7iXFtTBJsWsZX2huTAH4gPNB2Ljt8S/exec. Uma chamada GET devolve só `{ok, servico, configurado, recebendo}`, sem dados.
- **Projeto do Apps Script**: "Relatório de Gestão STJ — formulário Ago-Dez 2026", em https://script.google.com/d/1epxHTWLQoBDVtHMm8SYlt5LtH-1HC-_5XeuC4rmZaE-pFhBcbt4FhebP/edit
- O formulário está em uma subpasta do mesmo repositório de publicações do formulário do CJF, ao lado dele, sem alterar as demais páginas. Este repositório reúne materiais de trabalho e não é um portal oficial do STJ.

## Estrutura

- **`docs/`**: o formulário (`index.html`), publicado pelo GitHub Pages.
- **`apps-script/`**: o serviço no Google Apps Script que recebe os envios e grava tudo no Google Drive (planilha de respostas, pasta de anexos e um Google Doc por unidade).

Nesta pasta local, o HTML fica em `docs/index.html`. No repositório compartilhado, ele é publicado como `relatorio-gestao-stj-2026/index.html`, com o serviço e este guia junto dele.

```
Navegador da unidade ──(GitHub Pages)──POST──▶ Apps Script do STJ (doPost) ──▶ pasta exclusiva do STJ no Google Drive
```

## 1. Serviço no Google Apps Script
O projeto foi criado e publicado como **App da Web** (*executar como*: proprietário; *acesso*: qualquer pessoa). Essa é uma exigência do formulário público, que não tem login. As respostas e os anexos ficam privados no Drive do proprietário.

**Autorização inicial** (feita pelo proprietário em 10/12/2026; repita só se recriar o projeto em outra conta):
1. Abra o projeto no editor (link acima).
2. Escolha a função **`configurar`** no seletor e clique em **Executar**.
3. Em "Autorização necessária", clique em **Revisar permissões** e escolha a conta. Aparece "O Google não verificou este app", o aviso normal para scripts próprios: clique em **Avançado → Acessar … (não seguro) → Permitir**. As permissões pedidas são Drive, Planilhas e Documentos.
4. O registro de execução mostra os links da **Pasta** e da **Planilha**. A pasta exclusiva "Relatório de Gestão STJ — Ago-Dez 2026" é criada na raiz do seu Drive.

Sem essa autorização, o serviço responde "Acesso negado" e o formulário não consegue enviar.

### Abrir e encerrar o recebimento
- O recebimento fica aberto a partir da autorização.
- Ao fim do prazo, execute **`encerrarRecebimento`** no editor: o serviço passa a recusar novos envios, com aviso a quem tentar enviar. Nada do que já foi gravado é alterado.
- Para voltar a receber, execute **`reabrirRecebimento`**.

## 2. Ligar o formulário ao serviço
Em `docs/index.html`, a constante `API_URL` guarda a URL `/exec`. Se ela ficar vazia, o formulário volta ao modo de rascunho: o envio fica bloqueado, com aviso, e nada é gravado.

## 3. GitHub Pages
O repositório `publicacoes-cjf` já publica o branch `main`, pasta `/ (root)`. O formulário do STJ fica em `relatorio-gestao-stj-2026/index.html`. Não substitua o `index.html` da raiz nem a pasta `relatorio-gestao-2026/` (formulário do CJF).

## Onde ficam as respostas
```
Relatório de Gestão STJ — Ago-Dez 2026/          (pasta exclusiva, no Drive de quem implantou o Apps Script)
├─ Respostas — Relatório de Gestão STJ — Ago-Dez 2026   abas: Respostas, Ações, Outros projetos, Produtos,
│                                                       Parcerias, Marcos, Perspectivas, Gráficos, Destaques, Anexos
├─ Relatórios por unidade/               um Google Doc por envio, com as fotos
├─ Anexos/<Unidade>/<protocolo>/         fotos, planilhas, documentos e o JSON completo do envio
└─ Relatório de Gestão STJ … consolidado gerado pela função consolidar()
```
Em todas as abas, a coluna **Unidade** traz o nome digitado. Ao encerrar o prazo, execute **`consolidar`** no Apps Script. Ele gera um Google Doc com:
- os destaques de todas as unidades, como insumo para a mensagem do dirigente;
- o quadro das ações prioritárias com registro no período, com as unidades que informaram cada ação;
- as perspectivas para 2027 de todas as unidades;
- o capítulo de cada unidade, em **ordem alfabética**.

Reenvios são aceitos e vale o mais recente de cada unidade. O consolidado reconhece a mesma unidade pelo nome, sem diferenciar maiúsculas, acentos e espaços. Grafias diferentes, como "STI" e "Secretaria de Tecnologia da Informação e Comunicação", contam como unidades distintas. Por isso, confira a coluna Unidade da aba Respostas antes de consolidar. Envios de teste nunca entram no consolidado.

### Envios de teste
- Abra o formulário com `?teste=1`. A unidade fica fixa como "TESTE — envio de teste (dados sintéticos)" e o protocolo começa por `TESTE-`. O serviço grava normalmente nas abas e cria o documento com o prefixo "[TESTE — dados sintéticos]".
- Para retirar os testes antes de abrir a coleta, execute **`limparTestes`** no editor. Ele remove só as linhas com protocolo TESTE e manda para a lixeira (recuperável por 30 dias) a pasta `Anexos/TESTE` e os documentos de teste. Respostas das unidades não são tocadas.

## Manutenção
- **Ações**: constantes `EIXOS` e `ACOES` no início do `<script>` de `docs/index.html` (`ACOES`: `[nº, título, descrição]`). O eixo sai do número da ação (1.3 → eixo 1; P.2 → Pilar).
- **Guia de preenchimento**: constante `GUIA` em `docs/index.html`. Atualize-a sempre que mudar um bloco do formulário ou a estrutura do documento gerado.
- **Alterou o `Code.gs`?** Publique uma nova versão na **mesma implantação**, para a URL não mudar. No editor: **Implantar → Gerenciar implantações → Editar → Nova versão**. Pelo terminal, na pasta `ferramentas-clasp/relatorio-gestao-stj`: `clasp push` e `clasp create-deployment -i AKfycbxBolZZTS_LPjLF73ih9vSnffgpk8HlwL2iat7iXFtTBJsWsZX2huTAH4gPNB2Ljt8S -d "descrição"`. Não crie uma implantação nova, porque ela teria outra URL.
- **Coluna ou aba nova?** Acrescente-a em `ABAS` (`Code.gs`), sempre no **fim** da aba, e aumente `VERSAO_ABAS`. No primeiro envio seguinte, o serviço cria as abas que faltam e completa os cabeçalhos, sem mexer nas respostas gravadas. O `consolidar` localiza as colunas pelo nome.

## Segurança
- O formulário e a URL do serviço são públicos e **não há código de acesso**: qualquer pessoa que encontre o formulário pode enviar. Confira a coluna de responsável e e-mail ao consolidar e use `encerrarRecebimento` ao fim do prazo.
- O serviço exige unidade (até 150 caracteres) e responsável, confere o formato do protocolo e grava como texto qualquer valor que comece com `=`, `+`, `-` ou `@`, para que nada vire fórmula na planilha. O nome da unidade vira nome de pasta sem os caracteres proibidos no Drive.
- Os anexos e as respostas ficam somente no Google Drive de quem implantou o serviço; nada é gravado no GitHub.
- As fotos são reduzidas a 1600 px no navegador. Planilhas e documentos têm limite de 20 MB cada, e o serviço também recusa arquivos acima desse tamanho.
