# Second Dawn · Art & Love the Game

Nova base web, independente da edição anterior. React 19, TypeScript 5.9, Vite 7. O projeto não utiliza Ren'Py. Não há integração com partidas ou contas do jogo anterior.

## Rodar
Node 22.13+ recomendado (ou Node 24).
- `npm ci`
- `npm run dev`
- `npm test` e `npm run build`

O build estático sai em `dist/`. As telas usam hash de URL, portanto o servidor estático não precisa de regras de reescrita.

## Estrutura
- `src/ui/`: marca, moldura, fundo e botões com SVG.
- `src/auth/`: formulários, validação independente e a interface AuthService para um futuro backend.
- `src/styles.css`: enquadramento, animações e redução de movimento.
- `scripts/render-mist.py`: fonte das duas texturas decorativas locais. Renderizar novamente é opcional (Pillow e NumPy); não é necessário pra rodar o jogo.

A autenticação, recuperação e criação de conta reais não são habilitadas na prévia. Os formulários validam os dados e não enviam, registram ou guardam senhas. O aviso da prévia não é termo de uso do jogo futuro. Não crie lógica de credenciais no armazenamento do navegador; conecte um provedor autenticado no serviço quando essa fase for solicitada.

A moldura fica fixa, a névoa é animada com transform/opacity, sem vídeo ou JavaScript por quadro. O aplicativo respeita a preferência de redução de movimento do dispositivo.

## Passagem do cadastro para o login
O formulário de cadastro só segue para Entrar ao receber sucesso do provedor. Apenas o e-mail e o aviso passam de uma tela para outra, na memória do aplicativo. A senha não é reaproveitada; o jogador precisa digitar e enviar a senha. Se o provedor sinaliza confirmação por e-mail, o aviso explica esse passo.
Na tela Entrar, “Lembrar de mim” é exclusivamente uma preferência do identificador, nunca de senha ou sessão. Desmarcar apaga essa preferência. A publicação ainda não tem um provedor de autenticação conectado: o serviço efetivamente retorna “indisponível” sem transmitir dados. O teste com resposta de sucesso, erro e confirmação é isolado do build entregue.

## Portal pós-login
A resposta de login com status de sucesso é o único ponto que monta o portal no jogo. Após cinco segundos, o portal dá lugar aos saves sem encerrar nem recriar a sessão. O arquivo de demonstração visual não faz parte da publicação do jogo.

## Saves
A tela renderiza exatamente dez slots permanentes (`save-01` até `save-10`), sem conteúdo criado automaticamente. Selecionar um slot vazio não grava nada. O repositório de campanhas tem contrato separado, previsto para ser fornecido por jogador autenticado; a implementação em memória é para testes, não é usada na publicação. Os testes verificam isolamento de personagem, escolhas, inventário, afinidade e revisão. Quando um provedor real estiver disponível, a tela Sair exige confirmação e só volta à entrada após a confirmação de logout do serviço. O backend e o motor de capítulos não fazem parte desta etapa.

## Preferências
Saves → Configurações reutiliza a mesma navegação e moldura. As mudanças ficam em rascunho até Aplicar; Cancelar não grava; Restaurar padrões pede confirmação e volta os controles aos padrões para revisão. As preferências ficam numa chave própria no navegador, sem ler ou escrever os slots ou a autenticação. Tela cheia usa a API do navegador e pode exigir a ação Aplicar depois de reabrir. A resolução regula a escala interna das áreas de jogo; a meta de FPS apenas regula efeitos, não controla a taxa real do navegador. Áudio e leitura guardam preferências e expõem funções para os sistemas futuros, sem reprodução de áudio ou diálogos fictícios.

## Publicação e contas reais

Esta edição usa o Supabase Auth e PostgreSQL. O endereço público previsto é `https://kaueeteixeiraa.github.io/second-dawn/` (só vale depois que Pages concluir o deploy).

1. Copie `.env.example` para `.env.local`. Use apenas a URL HTTPS do projeto e sua chave publicável. A chave antiga com papel `anon` também é aceita. Nunca forneça `service_role`, `sb_secret_`, senha de banco ou SMTP ao Vite, ao repositório ou ao workflow.
2. Em um **projeto Supabase dedicado**, aplique, em ordem, as migrations em `supabase/migrations/`. Elas criam perfis a partir do nome enviado no cadastro e dão a cada conta até dez slots, protegidos por RLS. Não reutilize sem revisar um projeto que já tenha usuários ou tabelas com os mesmos nomes.
3. Publique `supabase/functions/username-login/` com a configuração em `supabase/config.toml`. A função autentica a senha no Supabase, usa a credencial administrativa padrão **somente no servidor**, limita tentativas e não devolve o e-mail na resposta. Restrinja `SECOND_DAWN_ALLOWED_ORIGINS` às origens autorizadas; o padrão de produção é `https://kaueeteixeiraa.github.io`. Para testar login por nome de usuário em outra origem, adicione-a explicitamente via secret da função. O login por e-mail usa o Auth diretamente.
4. Em Authentication → URL Configuration, escolha a URL pública final em **Site URL**. Inclua a URL da pasta do jogo terminada em `/` e as URLs de retorno com `?sd_flow=confirm` e `?sd_flow=recovery` em **Redirect URLs**. Localhost deve ser autorizado só quando for usado para testes. Mantenha confirmação de e-mail ativada e configure um [SMTP próprio](https://supabase.com/docs/guides/auth/auth-smtp) antes de abrir cadastro para o público; o remetente padrão do Supabase é limitado aos endereços da equipe. Valide também o domínio remetente no provedor de e-mail. O link de recuperação deve ser aberto no navegador onde foi solicitado.
5. No repositório dedicado, em **Settings → Secrets and variables → Actions → Variables**, adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. Para projetos que ainda usam a chave legada, use `VITE_SUPABASE_ANON_KEY` no lugar da publicável.
6. Em **Settings → Pages → Source**, escolha **GitHub Actions**. O workflow `.github/workflows/pages.yml` usa Node 24 e npm, testa, compila e publica `dist/` a cada push em `main`. A compilação de Pages para se a configuração pública estiver ausente ou se a chave não for publicável/anon.
7. Abra o link indicado pelo job **deploy**. Cadastre duas contas de teste com e-mails controlados, confirme os links e entre por e-mail e usuário. Verifique o portal, os dez slots vazios, recuperação e logout. Não use e-mails de terceiros para testes.

A sessão é persistida pelo SDK oficial, não pela opção “Lembrar de mim” (que só preenche o identificador). A abertura da área de saves verifica o usuário com o Auth e consulta apenas registros da conta. Volumes e gráficos continuam em armazenamento separado. O portal dura pelo menos cinco segundos no login novo; ao reabrir com sessão válida, o jogador vai direto aos saves. Ainda não há capítulos nem criação de personagem.
