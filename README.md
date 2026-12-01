# RPGSys

RPGSys é uma aplicação web estática para criar e acompanhar fichas de personagens de D&D 5e. A interface possui modos separados para Mestre e Jogador, sincronização em tempo real com Firebase e suporte para instalação como PWA no celular ou computador.

## Funcionalidades atuais

### Ficha e personagem

- Identidade do personagem: personagem, jogador, origem, classe, arquétipo, raça e sub-raça.
- Seleção ampla de classes, subclasses, raças e sub-raças.
- Valores dos seis atributos mantidos manualmente, sem preenchimento automático por raça ou classe.
- Modificadores calculados a partir dos atributos informados e dos bônus raciais/sub-raciais.
- Controles rápidos de incremento e redução dos atributos.
- Rolagem de testes de atributo diretamente pela ficha.
- Nível e bônus de proficiência.
- Deslocamento em metros e quadrados.
- Salvaguardas por atributo com indicação de proficiência.
- Perícias com atributo, bônus total, treinamento e campo “Outros”.
- Campos de “Outros” carregados corretamente em sincronizações locais e remotas.
- Resistências e proficiências.
- Armadura, escudo, bônus extras de CA e cálculo da Classe de Armadura.
- Iniciativa e percepção passiva.
- Retrato do personagem enviado ao Cloudinary.

### Recursos e combate

- Pontos de vida atuais e máximos.
- Pontos de vida temporários atuais e máximos.
- Dados de vida atuais e máximos.
- Controles rápidos para aumentar ou diminuir recursos.
- Indicadores visuais nas bordas ao perder ou recuperar pontos de vida.
- Rolagem de dados d4, d6, d8, d10, d12, d20 e d100.
- Rolagem de testes de atributos e salvaguardas.
- Dados personalizados de itens do inventário.

### Magias

- Aba dedicada a Magias no modo Jogador e no editor do Mestre.
- Reconhecimento de classes conjuradoras completas e semiconjuradoras.
- Reconhecimento de lançadores de magia por arquétipo: Cavaleiro Arcano e Golpista Arcano.
- Reconhecimento de magias raciais aplicáveis.
- Texto “Este personagem não pode utilizar magia” para personagens sem conjuração.
- Cálculo do atributo de conjuração, ataque mágico e CD de resistência.
- Espaços de magia atualizados automaticamente conforme o nível.
- Espaços especiais de Pacto Mágico para Bruxos.
- Organização das magias por círculos/truques.
- Cadeado em círculos e magias ainda bloqueados pelo nível.
- Indicação do nível mínimo necessário para liberar cada círculo.
- Catálogo com escola, alcance, área de efeito, descrição do efeito e dano ou cura.
- Atualização automática ao alterar classe, raça, sub-raça, arquétipo ou nível.

### Inventário

- Moedas de cobre, prata, electrum, ouro e platina.
- Conversão automática do total em peças de ouro.
- Capacidade de carga baseada em Força.
- Peso total e indicação visual de sobrecarga.
- Catálogo de itens predefinidos.
- Criação de itens personalizados.
- Categoria, quantidade, peso, dano, faces do dado e tipo de dano.
- Notas e propriedades dos itens.
- Filtros por categoria e pesquisa por nome.
- Quantidade ajustável e remoção de itens.
- Kit inicial automático da classe.

### Mestre

- Tela exclusiva do Mestre com autenticação por função.
- Navegação entre campanhas, dados e clima.
- Criação de fichas novas para jogadores ou NPCs.
- Seleção e edição de fichas em tempo real.
- Atribuição de jogadores às fichas.
- Controle de sessão ativa/bloqueada.
- Bloqueio da edição do Jogador fora da sessão ativa.
- Anúncio visual de salvaguardas aos jogadores.
- Anúncio visual de clima e tempo em tempo real.
- Controles de rolagem de dados do Mestre.
- Indicadores de jogadores conectados.

### Sincronização e PWA

- Login com Firebase Authentication.
- Fichas sincronizadas pelo Realtime Database.
- Cópias persistidas no Firestore.
- Atualização em tempo real entre Mestre e Jogador.
- Preservação da ficha no armazenamento local.
- Retratos hospedados no Cloudinary.
- Interface responsiva para celular, tablet e computador.
- Bloqueio de zoom por gestos no navegador.
- `touch-action: manipulation` para evitar atrasos e ações duplicadas em toque.
- Service Worker com cache offline do shell da aplicação.
- Manifesto para instalação como aplicativo.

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
