# BlueAngel para GitHub Pages

Aplicativo web instalável (PWA), em português brasileiro, para Marcelo e sua esposa registrarem informações em texto e compartilharem os mesmos dados.

## Arquitetura

São necessários **dois repositórios separados**:

1. **`blueangel-app` — público**
   - Contém somente `index.html`, `app.css`, `app.js`, `manifest.webmanifest`, `sw.js`, `icon.svg` e este README.
   - É publicado pelo GitHub Pages.
   - Não contém dados da família nem token.

2. **`blueangel-dados` — privado**
   - Contém o arquivo `dados.json` criado automaticamente pelo aplicativo na primeira sincronização.
   - Guarda perfil, medicamentos, tomadas, terapias, consultas, exames, comunicação, dietas, documentos em texto, lazer e pendências.
   - Não deve ser publicado no GitHub Pages.

> O site do GitHub Pages deve ser tratado como público. A privacidade vem do repositório de dados privado e do token limitado configurado em cada telefone.

## 1. Criar o repositório público do aplicativo

1. Entre no GitHub com a conta de Marcelo.
2. Crie um repositório chamado **`blueangel-app`**.
3. Marque a visibilidade como **Public**.
4. Envie para a raiz do repositório estes arquivos:
   - `index.html`
   - `app.css`
   - `app.js`
   - `manifest.webmanifest`
   - `sw.js`
   - `icon.svg`
   - `README.md`
5. Não envie `dados-iniciais.json` para esse repositório. Ele é apenas uma referência do formato inicial; o aplicativo cria o arquivo real no repositório privado.
6. No repositório `blueangel-app`, abra **Settings → Pages**.
7. Em **Build and deployment**, escolha **Deploy from a branch**.
8. Selecione a branch **`main`** e a pasta **`/ (root)`**.
9. Salve e aguarde o GitHub mostrar o endereço do site, normalmente no formato:
   - `https://SEU-USUARIO.github.io/blueangel-app/`

## 2. Criar o repositório privado de dados

1. Crie outro repositório chamado **`blueangel-dados`**.
2. Marque a visibilidade como **Private**.
3. Não ative GitHub Pages nesse repositório.
4. Não é necessário criar `dados.json` manualmente. Na primeira sincronização, se o arquivo não existir, o aplicativo cria a estrutura inicial vazia.
5. Não convide pessoas desnecessárias. Para o modelo combinado, a esposa não precisa de conta própria no GitHub.

## 3. Gerar dois tokens finos separados

Gere **um token para o telefone de Marcelo** e **outro token para o telefone da esposa**. Assim, se um aparelho for perdido ou trocado, basta revogar o token daquele aparelho.

Para cada token:

1. No GitHub, abra a foto do perfil → **Settings**.
2. Abra **Developer settings → Personal access tokens → Fine-grained tokens**.
3. Clique em **Generate new token**.
4. Dê um nome fácil de reconhecer, por exemplo:
   - `BlueAngel - celular Marcelo`
   - `BlueAngel - celular esposa`
5. Defina uma validade, por exemplo **1 ano**. Anote a data para renovar antes de expirar.
6. Em **Resource owner**, escolha a conta de Marcelo.
7. Em **Repository access**, escolha **Only select repositories**.
8. Selecione somente **`blueangel-dados`**.
9. Em **Repository permissions**, conceda somente:
   - **Contents: Read and write**
   - A permissão de metadados obrigatória pode ser incluída automaticamente pelo GitHub.
10. Não conceda permissões de administração, exclusão de repositório, workflows, issues ou outros repositórios.
11. Gere o token e configure-o imediatamente no telefone correspondente.

Cuidados:

- Nunca envie o token por WhatsApp, e-mail ou conversa com a Muse.
- Nunca coloque o token no código, no README ou em um arquivo do repositório.
- Não compartilhe a senha principal da conta do GitHub.
- O aplicativo guarda o token somente no armazenamento local do navegador/PWA daquele aparelho.
- A exportação JSON do aplicativo não contém token.

## 4. Configurar cada telefone

Abra o endereço do GitHub Pages no navegador do telefone e toque em **Configurar** ou **Mais → Sincronização e backup**.

Preencha:

- **Usuário do GitHub (owner):** usuário de Marcelo, dono do repositório privado.
- **Repositório privado de dados:** `blueangel-dados`
- **Branch:** `main`
- **Arquivo de dados:** `dados.json`
- **Nome de quem registra neste aparelho:** `Marcelo` em um telefone e o nome da esposa no outro.
- **Token fino do GitHub:** o token gerado especificamente para aquele telefone.

Toque em **Salvar e sincronizar**. Na primeira vez, o aplicativo cria `dados.json` no repositório privado se ele ainda não existir.

## 5. Instalar como aplicativo no telefone

### Android / Chrome

1. Abra o endereço do BlueAngel.
2. Toque no menu do navegador.
3. Escolha **Instalar aplicativo** ou **Adicionar à tela inicial**.
4. Confirme.

### iPhone / Safari

1. Abra o endereço do BlueAngel no Safari.
2. Toque em **Compartilhar**.
3. Escolha **Adicionar à Tela de Início**.
4. Confirme.

Depois de instalar, abra pelo ícone e confira se a configuração continua presente. Se o navegador apagar os dados do site, será necessário informar o token novamente.

## 6. Como a sincronização funciona

- Ao abrir, o aplicativo carrega `dados.json` do repositório privado.
- Cada alteração salva uma nova versão do arquivo usando o SHA atual.
- Cada salvamento vira um commit no histórico do repositório privado.
- Se não houver internet, a alteração fica como rascunho pendente no aparelho e o aplicativo oferece **Tentar novamente**.
- Se Marcelo e a esposa alterarem ao mesmo tempo, o aplicativo detecta o conflito, recarrega a versão do GitHub para comparação e **não sobrescreve silenciosamente**. Ele pede uma escolha explícita.
- A última versão conhecida fica em cache local para consulta quando a conexão falhar.

## 7. Renovar ou revogar token

### Renovar

1. Gere um novo token fino com as mesmas limitações.
2. No telefone, abra **Mais → Sincronização e backup**.
3. Substitua o token e toque em **Salvar e sincronizar**.
4. Depois de confirmar que funcionou, revogue o token antigo no GitHub.

### Revogar por perda ou troca de aparelho

1. No GitHub, abra **Settings → Developer settings → Personal access tokens → Fine-grained tokens**.
2. Localize o token daquele aparelho.
3. Revogue/exclua o token.
4. Gere outro somente quando o novo aparelho estiver em mãos.

No próprio aplicativo, **Remover token deste aparelho** apaga a configuração local, mas não revoga o token no GitHub.

## 8. Backup

Há três camadas de proteção:

1. **Histórico do GitHub:** cada alteração em `dados.json` fica registrada como commit no repositório privado.
2. **Exportação manual:** em **Mais → Sincronização e backup → Exportar registros**, baixe um JSON sem token.
3. **Cópia fora do GitHub:** guarde periodicamente o JSON exportado em um local privado da família.

Para recuperar uma versão antiga, use o histórico de commits do arquivo `dados.json` no repositório privado. Antes de restaurar manualmente, exporte a versão atual para não perder registros recentes.

## 9. Segurança e limites

- Somente texto: não há upload de imagens, PDFs ou anexos.
- Documentos são registrados apenas com nome, tipo, validade, local onde estão guardados e observações.
- O aplicativo não usa fontes, scripts ou imagens externas.
- A política de segurança do navegador permite conexão externa somente com `https://api.github.com`.
- Qualquer pessoa com o telefone desbloqueado e o aplicativo aberto pode ver os registros. Use bloqueio de tela no aparelho.
- Se o token vazar, revogue-o imediatamente e gere outro.
- Não torne `blueangel-dados` público e não ative Pages nele.

## Arquivos deste pacote

- `index.html` — estrutura da página e política de segurança.
- `app.css` — visual mobile-first em tons de azul.
- `app.js` — telas, CRUD, relatórios, exportação e sincronização com a API do GitHub.
- `manifest.webmanifest` — instalação como PWA.
- `sw.js` — cache da interface para abertura rápida/offline.
- `icon.svg` — peça de quebra-cabeça azul.
- `dados-iniciais.json` — referência da estrutura vazia; não publicar junto do aplicativo.
- `README.md` — este passo a passo.
