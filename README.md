# Second Dawn · Art & Love the Game

React 19, TypeScript 5.9 e Vite 7. O GitHub Pages serve o site, incluindo a arte existente. Firebase Authentication (e-mail e senha) e Cloud Firestore (Standard, modo Native) são o único backend. O nome de usuário do jogo não é uma credencial de acesso. O Firebase envia confirmação e recuperação sem configuração de SMTP próprio, até as cotas do Spark.

## Preparar o projeto Firebase

1. No [Console Firebase](https://console.firebase.google.com/), crie um projeto dedicado chamado **Second Dawn** no **Spark**. Não associe faturamento; Analytics não é necessário. Confirme o ID do projeto antes de qualquer configuração.
2. Registre um aplicativo **Web**, sem habilitar Firebase Hosting. Copie o objeto público `firebaseConfig`: de `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId` e `appId` para as variáveis correspondentes de `.env.example`. O bucket é opcional e não é utilizado. Não compartilhe chaves administrativas, service accounts ou senhas.
3. Em **Authentication → Sign-in method**, habilite **Email/Password** (não Email Link). Em **Settings → Authorized domains**, acrescente `kaueeteixeiraa.github.io` (somente hostname). Se necessário, habilite a proteção contra enumeração e aplique política de senha de pelo menos 8 caracteres no servidor.
4. Em **Authentication → Templates**, mantenha o manipulador padrão hospedado pelo Firebase, que retorna ao jogo depois da ação, ou configure `https://kaueeteixeiraa.github.io/second-dawn/` como URL de ação personalizada seguindo a [configuração oficial](https://firebase.google.com/docs/auth/custom-email-handler). O jogo valida o código com o SDK e não aceita redirecionamento externo fornecido no link. Não use esse handler para um futuro recurso de troca de e-mail sem antes implementar `recoverEmail`.
5. Crie a base padrão **Cloud Firestore** em modo **Production**, não Test, com edição Standard. A região não é alterável após criação; escolha uma próxima dos jogadores entre as que o console oferecer. Antes de publicar a interface com acesso ao projeto, publique as regras do repositório em Firestore → Rules (ou `npx firebase deploy --only firestore:rules,firestore:indexes --project ID_DO_PROJETO`, autenticado na conta autorizada).
6. No GitHub, salve como **Actions variables** os campos públicos de `.env.example` (Repository Settings → Secrets and variables → Actions → Variables). A publicação em **Pages → Source: GitHub Actions** usa essas variáveis. Não publique com configuração incompleta. Depois de validar a mudança, retire as variáveis antigas do workflow, sem apagar o projeto ou os dados anteriores.

## Executar localmente

- `npm ci`, `npm test`, `npm run build`.
- `npm run test:firebase` executa o Emulator Suite com o projeto local `demo-second-dawn` e testa as regras; requer Java 21 ou superior.
- Para abrir a interface com backend local, rode `npx firebase emulators:start --project demo-second-dawn --only auth,firestore` e, em outro terminal, `VITE_FIREBASE_EMULATORS=true npm run dev`. O emulador não envia e-mail real. Use apenas as mensagens geradas pela instância local.
- Com o projeto real, use `.env.local` e `npm run dev`; autorize localhost no Firebase somente se precisar testar as ações de e-mail nessa origem. Não use contas reais para testes destrutivos.

## Dados e fluxo

- A criação de conta usa uma sessão separada em memória e encerra essa sessão. O perfil e a reserva do nome em minúsculas são gravados atomicamente. As regras proíbem sobrescrever ou listar reservas. Para manter a normalização verificável no servidor, nomes aceitam letras sem acento, números, `.`, `_` e `-`. Se a conta for criada mas o perfil ficar pendente, o login orienta o jogador a terminar o perfil.
- Só um e-mail confirmado e um perfil válido abrem o jogo. O login por e-mail respeita **Lembrar de mim**. O portal só inicia depois da confirmação do login e fica por pelo menos cinco segundos; não exibe slots antes de concluir a consulta ou sinalizar erro.
- Cada UID só acessa seus saves; somente IDs 01 a 10 são válidos. A tela monta slots vazios sem gravar campanhas fictícias. As preferências locais não alteram nenhuma campanha.
- Clicar em um slot abre as ações dele. Um save ocupado não pode ser sobrescrito pela criação de personagem. Excluir exige confirmação, não grava nada para um slot vazio e remove somente o documento selecionado após conferir sua versão em uma transação. Criar personagem e continuar mostram um aviso até suas próximas telas serem implementadas.
- Após publicar, teste em janela anônima com duas caixas sob controle do responsável: cadastro, e-mail recebido, login manual, recuperação, senha inválida, persistência, logout, portal, isolamento e exatamente dez slots. Registre separadamente o que foi confirmado por teste local e por teste público.

## Limites

Mantenha o [Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans), monitore as [cotas de autenticação](https://firebase.google.com/docs/auth/limits) e [Firestore](https://firebase.google.com/docs/firestore/pricing). Não use Blaze, Cloud Functions, Cloud Run ou Firebase App Hosting nesta versão.

## Criador de personagem

Abra um save vazio e selecione **Criar Personagem**. **Salvar Visual** mantém um rascunho no mesmo slot; depois use **Editar Personagem**. **Confirmar Personagem** ocupa o slot e o protege contra sobrescrita, sem iniciar capítulos. Consulte [arquitetura e testes do criador](docs/criador-de-personagem.md). Publique as regras do Firestore antes de atualizar o site.
