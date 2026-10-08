# Tarefa para o agente do VS Code

## Objetivo

Criar na conta GitHub de Anderson Porto um repositório público chamado `publicacoes-cjf` e publicar este site estático com GitHub Pages.

## Fonte canônica

- `index.html`: Programa de benefícios institucionais do CJF, versão 4.
- SHA-256 esperado do HTML: `928f1fad7c8a528129f8d3fedd2eb9d1ac02d3cbe1b334564675c8a26af7c75f`.
- O HTML é autocontido e não exige compilação, servidor, biblioteca ou ativo externo local.

## Arquivos que devem entrar no repositório

- `index.html`
- `.nojekyll`
- `.gitignore`
- `README.md`
- `PUBLICAR-NO-GITHUB.md`

Não enviar o ZIP, backups, `.git` preexistente, capturas de tela ou arquivos do workspace.

## Procedimento

1. Confirmar a identidade GitHub autenticada e o autor Git antes do commit.
2. Verificar se `publicacoes-cjf` já existe na conta. Se existir, inspecionar conteúdo, branch e histórico antes de alterar.
3. Se não existir, criar `publicacoes-cjf` como repositório **público**.
4. Inicializar o repositório local no branch `main`, adicionar somente os cinco arquivos listados e criar um commit descritivo.
5. Enviar para `origin/main` sem `force push` e sem reescrever histórico.
6. Configurar o GitHub Pages para publicar a partir do branch `main`, pasta `/ (root)`.
7. Aguardar o deployment concluir.
8. Abrir a URL pública e validar:
   - resposta HTTP 200;
   - título `Programa de benefícios institucionais | CJF`;
   - layout em desktop e celular;
   - navegação interna;
   - filtros de empresas;
   - atalhos do comparador;
   - comparação em dez dimensões;
   - links externos;
   - botão de voltar ao topo.
9. Informar a Anderson: URL do repositório, URL pública, branch, hash do commit e resultado da validação.

## Resultado esperado

- Repositório: `https://github.com/USUARIO/publicacoes-cjf`
- Página: `https://USUARIO.github.io/publicacoes-cjf/`

Substituir `USUARIO` pela conta GitHub efetivamente autenticada. Não presumir o nome da conta sem verificar.

## Segurança

- Não inserir token, senha ou segredo nos arquivos, commits, logs ou chat.
- Não publicar outros documentos do workspace.
- Não alterar o conteúdo substantivo do `index.html` nesta publicação.
- O material é um painel exploratório de apoio à decisão e não um portal oficial do CJF.
