# Caderno de Receitas — aplicativo instalável

**Proprietário e autor: Luan Victor Silva Lima**

Este é o Caderno de Receitas em forma de aplicativo instalável no celular.
Ele funciona **offline** depois da primeira visita e guarda tudo **no seu
celular** (receitas, menus, listas, favoritos e fotos), separado da versão
do Muse. Baixe uma cópia de vez em quando pelo botão **“Baixar cópia”**
dentro do aplicativo.

> ⚠️ **Importante:** no plano gratuito do GitHub, o repositório é
> **público**. Qualquer pessoa com o link consegue ver o aplicativo e as
> receitas que vieram nele.

## Arquivos desta pasta

- `index.html` — o aplicativo inteiro (suas 23 receitas já vêm dentro)
- `manifest.json` — o nome e o ícone do aplicativo
- `service-worker.js` — faz funcionar offline
- `icon-192.png` e `icon-512.png` — o ícone do chapéu de chef

## Passo a passo pelo celular

### 1. Criar o repositório no GitHub

1. Abra o aplicativo do **GitHub** no celular.
2. Toque no **+** no canto superior direito.
3. Toque em **Novo repositório** (Create repository).
4. No nome, escreva: `caderno-de-receitas`
5. Deixe marcado **Público** (Public).
6. Toque em **Criar repositório** (Create repository).

### 2. Subir os arquivos

O aplicativo do GitHub não sobe vários arquivos de uma vez, então use o
**Chrome**:

1. No Chrome, abra `github.com` e entre na sua conta.
2. Abra o repositório `caderno-de-receitas` que você acabou de criar.
3. Toque em **Add file** (Adicionar arquivo) → **Upload files**
   (Enviar arquivos).
4. Toque em **choose your files** e escolha **todos os arquivos desta
   pasta** (index.html, manifest.json, service-worker.js, icon-192.png e
   icon-512.png). Se você baixou o ZIP, descompacte antes e escolha os
   arquivos de dentro dele — eles precisam ficar **soltos na raiz** do
   repositório, sem pasta por cima.
5. Role até o fim e toque no botão verde **Commit changes**.

### 3. Ligar o GitHub Pages (o link do aplicativo)

1. Ainda no repositório, toque em **Settings** (Configurações).
   No celular, pode estar no menu **⋯** do repositório.
2. Toque em **Pages**.
3. Em **Branch**, escolha **main** e a pasta **/ (root)**.
4. Toque em **Save** (Salvar).
5. Espere 1 ou 2 minutos. Vai aparecer o link do seu aplicativo,
   parecido com: `https://SEU-USUARIO.github.io/caderno-de-receitas/`

### 4. Instalar no celular

1. Abra esse link no **Chrome**.
2. Toque no menu **⋮** do Chrome (canto superior direito).
3. Toque em **Instalar aplicativo** (ou **Adicionar à tela inicial**).
4. Confirme em **Instalar**.

Pronto! O **Caderno** aparece na tela inicial com o ícone do chapéu de
chef, abre em tela cheia e funciona sem internet.

## Se algo der errado

- **Não apareceu “Instalar aplicativo”:** confira se os 5 arquivos estão
  na raiz do repositório (sem pasta por cima) e se o Pages está na branch
  **main**. Feche e abra o link de novo.
- **Abriu uma página de erro 404:** espere mais um pouco — o GitHub pode
  demorar alguns minutos na primeira vez.
- **Quero atualizar o aplicativo:** suba os arquivos novos pelo mesmo
  caminho do passo 2. Seus dados do celular não são apagados.

## Sobre os dados

- As receitas, menus, listas e fotos que você criar ou mudar **neste
  aplicativo** ficam salvos só neste celular.
- Eles são **separados** da versão do Caderno no Muse: mudar aqui não
  muda lá, e vice-versa.
- Use **Baixar cópia** / **Restaurar cópia** na tela inicial do
  aplicativo para guardar uma cópia de segurança.
