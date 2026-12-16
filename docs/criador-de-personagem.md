# Second Dawn · Criador de personagem
## Entrega técnica

### O que foi implementado
- Ateliê aberto a partir do save vazio ou de um rascunho. Personagem de corpo inteiro, retrato sincronizado, navegação por categorias, galerias e paginação, nome editável, Aleatório, Padrão e confirmação antes de descartar edições.
- O cenário permanece separado. As peças são vetoriais e independentes, com cores por componente, cabelos com frente e verso, acessórios controlados por zona e roupas desenhadas em partes para acompanhar as articulações. Avatares e retratos usam o mesmo renderizador.
- Seletor visual do navegador, matiz, hexadecimal, amostras e paleta personalizada durante a sessão. A cor efetivamente usada em cada peça é salva no visual.
- Salvar Visual cria ou altera um rascunho no próprio slot. Confirmar Personagem valida o nome, fecha a edição e mostra o slot ocupado, sem iniciar capítulo ou criar um segundo save. Personagens confirmadas não podem voltar a rascunho nem ser substituídas pelo criador.

### Catálogo real
| Categoria | Opções |
|---|---:|
| Corpos, poses, penteados e formatos de olhos | 10 de cada |
| Narizes e bocas | 10 de cada |
| Chifres e caudas | 10 modelos de cada, mais a opção sem peça |
| Pupilas | 4 |
| Roupas completas e acessórios | 10 de cada |

A arte de cenário foi gerada a partir da composição da referência e otimizada em WebP (aprox. 174 KiB). A protagonista não é um recorte dessa referência: é uma arte vetorial modular, com acabamento diferente da pintura original. A galeria usa miniaturas renderizadas das próprias peças; não carrega um conjunto separado de imagens de cada opção. A arquitetura das roupas separa corpo, parte inferior, mangas e calçados e deixa a venda/seleção avulsa para expansão.

### Principais arquivos
- `src/creator/CreatorPage.tsx`, `creator.css`: interface, ações, cores e responsividade.
- `src/creator/Avatar.tsx`, `IdentityArt.tsx`, `WardrobeArt.tsx`, `catalog.ts`: composição, poses, peças e catálogo.
- `src/creator/model.ts`: nomes, aparência versionada, aleatório e serialização.
- `public/vesper-atelier.webp`: cenário independente; marca e ornamentos reutilizam componentes aprovados.
- `src/App.tsx`, `src/saves/{SaveGrid,SavePage,SaveSlotDialogs,SaveSlotInteraction}.tsx` e `saves.css`: entrada a partir dos saves, estados e retratos. Login, cadastro, portal, configurações e créditos não foram refeitos.
- `src/saves/{repository,firebaseRepository}.ts`, `firestore.rules`: persistência e proteção.
- `tests/creator.test.mjs`, `tests/firebase-rules.spec.mjs`: validações automatizadas.

### Dados e autorização
No mesmo documento `users/{uid}/saves/{slot}`, `creatorStatus` identifica rascunho (`draft`) ou personagem confirmada (`ready`). `gameState.appearance` guarda versão 1, IDs das opções, cores e acessórios. Nome, revisão e datas ficam no documento do save; não há foto em Storage, usuário novo, ou banco paralelo. Saves antigos sem `creatorStatus` continuam válidos. As regras exigem UID do dono, e-mail verificado, slot permitido e aparência válida. A transação compara a revisão e o estado do slot antes de gravar. A confirmação não pode sobrescrever um save ocupado.

### Verificação
- `npm test`: 24 testes, incluindo 500 combinações aleatórias na validação do modelo, nomes com acentos, acessórios incompatíveis e concorrência de rascunhos.
- `npm run test:firebase`: Auth e regras do Firestore no emulador, incluindo isolamento de conta, defesa contra reabertura e alteração do visual confirmado.
- `npm run build`: TypeScript e build Vite passaram. O criador e o desenho da personagem são carregados sob demanda. O Vite mantém o aviso já existente sobre o tamanho do pacote Firebase.
- Chromium com duas contas fictícias no emulador: galerias e cores independentes, corpo e pose, aleatório/padrão, cancelamento de descarte, rascunho persistido após recarregar, confirmação com retrato, falha de rede sem perder a edição e sem criar save, e layout em desktop, tablet e celular.
- A validação de desenho não é uma inspeção manual de todas as combinações possíveis. O acabamento da arte vetorial pode evoluir sem alterar o formato dos saves.

### Publicação
Antes do deploy do site, publicar as regras do Firestore no projeto já existente. A versão em produção e as contas reais não foram alteradas neste trabalho.
