# RPGSys

RPGSys é uma aplicação web estática para criar e acompanhar fichas de personagens de RPG. A interface tem modos de Mestre e Jogador, sincroniza as fichas em tempo real com Firebase e pode ser hospedada no GitHub Pages.

## Recursos

- Ficha de personagem, atributos, perícias, salvaguardas, defesa e recursos.
- Inventário, moedas, equipamentos e rolagem de dados.
- Atribuição de fichas pelo Mestre a contas de jogadores.
- Condições do personagem para sede, fome, sono e fadiga, em medidores de 0 a 100.
- Indicadores visuais nas bordas da tela ao perder ou recuperar PV.
- Retratos hospedados no Cloudinary e interface instalável com cache do shell da aplicação.

O cache permite abrir os arquivos da interface sem rede depois de visitá-los, mas autenticação, dados e sincronização precisam de conexão com a internet.

## Estrutura

- `index.html`, `player.html`, `mestre.html`: páginas da aplicação.
- `css/`, `js/`, `img/`: estilos, código JavaScript e imagens.
- `pwa/manifest.webmanifest`: manifesto da aplicação instalável.
- `sw.js`: service worker. Fica na raiz para poder controlar as páginas hospedadas na raiz.
- `firebase/firebase.json`: configuração para deploy pelo Firebase CLI.
- `firebase/rules/`: regras do Firestore e Realtime Database.
- `firebase/functions/`: função legada opcional; não é necessária para o fluxo atual.

## Executar localmente

Não há etapa de build. Com Python instalado, abra um terminal na pasta do projeto e execute:

```bash
python -m http.server 8765
```

Depois acesse `http://localhost:8765`. A autenticação e os dados só funcionarão depois de configurar seu próprio projeto Firebase.

## Criar uma cópia gratuita

Faça um **fork** do repositório para a conta GitHub do outro usuário ou copie os arquivos para um novo repositório. Cada cópia deve usar projetos e contas próprios; não reutilize o Firebase ou o Cloudinary de outra pessoa.

### 1. Criar e configurar um projeto Firebase

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/) e mantenha-o no plano **Spark** para não associar uma conta de faturamento.
2. Em **Authentication → Sign-in method**, habilite **E-mail/senha**.
3. Crie um banco Cloud Firestore e um Realtime Database.
4. Em **Configurações do projeto → Geral**, registre uma aplicação Web e copie sua configuração para `js/firebase-config.js`, substituindo os valores de `firebaseConfig`. Use o `databaseURL` mostrado pelo Console para o seu banco.
5. Em **Authentication → Settings → Authorized domains**, adicione o domínio do GitHub Pages, por exemplo `seu-usuario.github.io` — sem `https://` e sem o caminho do repositório. `localhost` pode ser usado para desenvolvimento local.

O aplicativo usa Authentication, Firestore e Realtime Database. Não precisa ativar Firebase Storage para os retratos; eles usam Cloudinary.

### 2. Configurar o Mestre e os jogadores

O site não tem formulário para criar contas. Crie cada conta em **Authentication → Users → Add user** e use o UID gerado para os documentos abaixo. Não armazene senhas no Firestore.

No Firestore, crie:

- `users/{UID_DO_MESTRE}` com o campo `badge` (string) igual a `dm`.
- `users/{UID_DO_JOGADOR}` com `badge` (string) igual a `player`, para cada jogador.
- `playerAccounts/{UID_DO_JOGADOR}` com `email` (string) igual ao e-mail da conta.

Exemplo de documento:

```json
{
  "email": "jogador@exemplo.com"
}
```

O Mestre precisa do seu próprio documento `users/{UID}` com `badge: "dm"`. Os documentos de `users` e `playerAccounts` são criados pelo Console; as regras do cliente não permitem que usuários comuns alterem seus próprios papéis nem a lista de contas.

### 3. Ajustar e publicar as regras

Antes do deploy, abra `firebase/rules/database.rules.json` e substitua **todas** as ocorrências do UID de Mestre que veio nesta cópia pelo UID da conta de Mestre do seu Firebase. As regras do Realtime Database usam esse UID para autorizar ações administrativas. As regras do Firestore determinam o papel a partir de `users/{UID}.badge`.

Instale e autentique o Firebase CLI, se necessário:

```bash
npm install -g firebase-tools
firebase login
```

Na raiz do projeto, publique as regras:

```bash
firebase --config firebase/firebase.json --project SEU_PROJECT_ID deploy --only firestore:rules,database
```

Substitua `SEU_PROJECT_ID` pelo ID do projeto Firebase. Esse comando publica somente as regras, não as funções legadas.

### 4. Configurar os retratos (opcional)

Para usar o envio de imagens, crie uma conta Cloudinary própria e um preset de upload **unsigned**. Em `js/app.js`, substitua `CLOUDINARY_CLOUD_NAME` e `CLOUDINARY_UPLOAD_PRESET` pelos valores da sua conta.

As regras também validam o domínio do Cloudinary. Substitua o nome de cloud antigo pelo seu em `firebase/rules/firestore.rules` e `firebase/rules/database.rules.json`, depois publique as regras novamente. Configure limites de formato e tamanho no preset; não coloque chaves privadas no JavaScript.

> **Aviso:** a configuração original aponta para a conta Cloudinary do dono desta aplicação. Imagens enviadas por outras pessoas para essa conta serão removidas e, após a remoção, não poderão ser recuperadas pelo aplicativo; os retratos deixarão de carregar. Configure sua própria conta Cloudinary antes de distribuir a cópia e oriente os jogadores a usá-la.

### 5. Publicar no GitHub Pages

1. Envie esta cópia para um repositório GitHub público.
2. Em **Settings → Pages**, escolha publicar a partir da branch desejada e da pasta raiz (`/`).
3. Abra a URL publicada e entre com uma conta criada no Firebase.

O site não usa um serviço de build: o HTML fica na raiz e os caminhos dos assets são relativos, então também funciona em URLs de projeto, como `https://seu-usuario.github.io/nome-do-repositorio/`.

## Custos e limites

É possível manter o fluxo principal sem custo usando GitHub Pages em um repositório público, Firebase Spark e os planos gratuitos dos serviços externos, desde que o uso permaneça dentro das cotas vigentes. As cotas, regiões e condições podem mudar; confira [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [Firebase Pricing](https://firebase.google.com/pricing), [planos do Firebase](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) e [Cloudinary Pricing](https://cloudinary.com/pricing).

`firebase/functions/` contém uma função legada que não é usada pelo login atual. Publicar Cloud Functions exige o plano Blaze e a associação de faturamento, mesmo que haja cotas sem custo; não faça deploy dessa função se a prioridade for não associar faturamento. O login atualmente usa Firebase Authentication diretamente.

O GitHub Pages hospeda somente arquivos estáticos; dados e contas continuam sujeitos aos limites e regras dos serviços Firebase.
