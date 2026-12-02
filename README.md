# archv-service-nest
 
Backend do Archv.rooms em NestJS, com Prisma e PostgreSQL. Ele substitui o `archv-rooms-service` (Express) mantendo as mesmas rotas, os mesmos formatos de resposta e os mesmos eventos de socket, de modo que o site Angular (`archv-rooms-web`) e o app React Native (`archv-rooms-mobile`) continuam funcionando sem mudar de comportamento.
 
O Archv.rooms é uma plataforma para arquivar e jogar jogos retrô pelo navegador, com salas multiplayer, chat, ranking, amigos e planos pagos.
 
## Sumário
 
- [Tecnologias](#tecnologias)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts](#scripts)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como o Nest está organizado](#como-o-nest-está-organizado)
- [Rotas](#rotas)
- [Tempo real (socket.io)](#tempo-real-socketio)
- [A migração do Express para o Nest](#a-migração-do-express-para-o-nest)
- [O que ficou igual e o que mudou](#o-que-ficou-igual-e-o-que-mudou)
- [Como foi validado](#como-foi-validado)
- [Deploy na Render](#deploy-na-render)
- [Limitações conhecidas](#limitações-conhecidas)
## Tecnologias
 
- NestJS 10 e TypeScript
- Prisma e PostgreSQL
- JWT e Passport (login com e-mail, nick, Google e GitHub)
- class-validator para validar os dados de entrada
- socket.io para o chat e a lista de salas em tempo real
- Cloudinary (imagens e arquivos), Brevo (e-mails), Mercado Pago (pagamentos) e notificações push do Expo
- Swagger para documentar a API
## Como rodar
 
Requisitos: Node 20 ou superior e um banco PostgreSQL.
 
```
cp .env.example .env
npm install
npx prisma migrate deploy
npm run seed
npm run start:dev
```
 
- No Windows, use `copy .env.example .env` no lugar do `cp`.
- O `npm install` já gera o cliente do Prisma.
- `prisma migrate deploy` e `seed` só devem ser usados em um banco novo. Em um banco que já tem dados, o `seed` não deve ser executado sem revisão.
- O servidor sobe na porta definida em `PORT` (padrão 3000). Ao abrir `http://localhost:3000`, a resposta é `Archv.rooms OS API Online!`.
- A documentação das rotas fica em `/docs` (JSON em `/docs.json`).
## Variáveis de ambiente
 
Todas estão listadas em `.env.example`.
 
| Variável | Para que serve |
| --- | --- |
| `PORT` | Porta do servidor (padrão 3000) |
| `DATABASE_URL` | Conexão com o PostgreSQL |
| `JWT_SECRET` | Segredo que assina os tokens. Precisa ser o mesmo do serviço anterior para manter os logins válidos |
| `JWT_EXPIRES_IN` | Validade do token (por exemplo `7d`) |
| `FRONTEND_URL` | Endereço do site, usado nos redirecionamentos do login social e nos links dos e-mails |
| `BACKEND_URL` | Endereço público deste serviço |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Login com Google |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_CALLBACK_URL` | Login com GitHub |
| `BREVO_API_KEY` | Envio de e-mails |
| `MP_ACCESS_TOKEN` | Pagamentos pelo Mercado Pago |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Upload de imagens e arquivos |
 
Só `DATABASE_URL` e `JWT_SECRET` são necessárias para o servidor subir. As demais habilitam cada recurso: sem as chaves do Google e do GitHub o login social não funciona, e o login por e-mail ou nick continua normal. As URLs de retorno do login social precisam ser as mesmas cadastradas nos consoles do Google e do GitHub.
 
## Scripts
 
| Comando | O que faz |
| --- | --- |
| `npm run start:dev` | Sobe o servidor com recarga automática |
| `npm run build` | Gera o cliente do Prisma e compila para `dist` |
| `npm start` | Roda a versão compilada |
| `npm run prisma:migrate` | Aplica as migrations no banco |
| `npm run seed` | Cria os planos e os jogos iniciais |
 
## Estrutura do projeto
 
```
src/
  main.ts            ponto de entrada
  app.setup.ts       configuração global (validação, erros, CORS, limite de corpo)
  app.module.ts      módulo raiz
  swagger.ts         documentação da API
  common/            filtro global de exceções
  prisma/            acesso ao banco
  auth/              cadastro, login, JWT, Google e GitHub, guards
  users/             perfil, avatar, favoritos, pagamentos do usuário
  games/             catálogo de jogos
  platforms/         consoles e contagem de jogos
  library/           biblioteca do usuário
  rooms/             salas multiplayer
  sessions/          sessões de jogo
  saves/             saves por jogo e slot
  leaderboard/       ranking e perfil de jogador
  friends/           amigos e convites
  chat/              conversas e mensagens
  notifications/     notificações do usuário
  realtime/          gateway do socket.io
  push/              notificações push (Expo)
  admin/             usuários, planos, vendas, categorias e jogos (admin)
  theme/             tema global do site
  plans/             planos e assinatura
  payments/          checkout, doações e webhook do Mercado Pago
  upload/            upload de arquivos (admin)
  email/             envio de e-mails (Brevo)
  cloudinary/        integração com o Cloudinary
prisma/
  schema.prisma      modelo de dados
  migrations/        histórico do banco
  seed.js            dados iniciais
```
 
## Como o Nest está organizado
 
Cada área do sistema é um módulo, e cada módulo segue o mesmo padrão:
 
- **Controller:** define as rotas, recebe a requisição e devolve a resposta.
- **Service:** guarda a regra de negócio e conversa com o banco pelo Prisma.
- **DTO:** classe que descreve e valida os dados de entrada. Um `ValidationPipe` global descarta campos não declarados e devolve só o primeiro erro de validação.
- **Guards:** regras que rodam antes do controller. `JwtAuthGuard` exige login, `OptionalJwtAuthGuard` aceita visitantes, `AdminGuard` exige administrador, e há guards para o login com Google e GitHub.
- **Filtro de exceções:** um filtro global padroniza todos os erros no formato `{ success: false, data: {}, message }` e traduz erros do Prisma (registro não encontrado, vínculo inválido, valor duplicado) e de corpo de requisição grande ou inválido.
- **Gateway:** `RealtimeGateway` cuida do socket.io.
As respostas de sucesso têm sempre o formato `{ success: true, data, message }`.
 
O login usa JWT. Cada conta tem uma única sessão ativa: entrar em outro dispositivo invalida o token anterior.
 
## Rotas
 
Todas as rotas começam com `/api`, exceto as do login social e do webhook. A lista completa e atualizada fica em `/docs`.
 
| Grupo | Prefixo | Exemplos |
| --- | --- | --- |
| Autenticação | `/api/auth` | cadastro, login, recuperar e redefinir senha, verificar e-mail |
| Login social | `/auth` | `/auth/google`, `/auth/github` e os respectivos callbacks |
| Usuário | `/api/user` | perfil, nome, username, avatar, push token, favoritos |
| Jogos | `/api/games` | listar, detalhar e (admin) criar, editar, apagar |
| Plataformas | `/api/platforms` | consoles e total de jogos |
| Biblioteca | `/api/library` | jogos disponíveis ao usuário |
| Salas | `/api/rooms` | criar, listar, entrar, sair, estado, pronto, mensagens, iniciar |
| Sessões | `/api/sessions` | iniciar, encerrar, histórico |
| Saves | `/api/saves` | listar, salvar e apagar por jogo e slot |
| Ranking | `/api/leaderboard` | ranking global, histórico, perfil de jogador |
| Amigos | `/api/friends` | buscar, convidar, aceitar ou recusar, listar, atividade |
| Chat | `/api/chat` | conversas e mensagens |
| Notificações | `/api/notifications` | listar, contar não lidas, marcar como lidas, apagar |
| Planos | `/api/plans` | listar e assinar |
| Pagamentos | `/api/checkout`, `/api/donation`, `/webhook/mercadopago` | checkout e doação pelo Mercado Pago e o webhook de confirmação |
| Admin | `/api/admin` | usuários (papel, status, banimento, plano), planos, vendas, categorias, jogos, tema |
| Upload | `/api/upload` | envio de arquivos (admin) |
 
## Tempo real (socket.io)
 
| Evento | Direção | Quando acontece |
| --- | --- | --- |
| `join_conversation` | cliente para servidor | o cliente entra no canal de uma conversa |
| `leave_conversation` | cliente para servidor | o cliente sai do canal |
| `new_message` | servidor para cliente | chega uma nova mensagem na conversa |
| `rooms_updated` | servidor para cliente | a lista de salas mudou |
 
## A migração do Express para o Nest
 
A migração foi feita com a regra de **paridade primeiro**: cada rota nova devia responder como a antiga, e só depois vieram as melhorias.
 
1. **Inventário:** as rotas do Express foram listadas e comparadas com as do Nest por um script. Todas as 96 foram portadas, sem nenhuma a mais.
2. **Divisão em módulos:** o trabalho seguiu a ordem de dependência, partindo da base e da autenticação, passando por usuários, jogos, salas, login social, sessões, saves, ranking, amigos e chat, até admin, pagamentos e infraestrutura.
3. **Um pull request por parte**, cada um em sua branch e com squash merge, mantendo um histórico limpo.
4. **Conferência com os clientes:** as chamadas do site Angular e do app React Native foram verificadas contra as rotas novas para garantir que todas estão cobertas.
5. **Mesmo banco e mesmo segredo:** o Nest usa o banco já existente e a mesma `JWT_SECRET`, então não houve migração de dados nem logout em massa.
## O que ficou igual e o que mudou
 
**Ficou igual**
 
- As mesmas rotas e os mesmos formatos de resposta.
- O mesmo banco de dados e o mesmo esquema de tokens.
- Login por nick ou e-mail, Google e GitHub, salas, chat, ranking, planos e doações.
- O servidor de netplay, que é outro serviço e não faz parte desta migração.
**Mudou**
 
- O código ficou organizado em módulos tipados, com validação centralizada em DTOs.
- As respostas do admin não devolvem mais hash de senha nem tokens.
- A troca de tema e o upload de arquivos passaram a exigir administrador.
- O chat só deixa ler e enviar mensagens quem participa da conversa.
- Corpo de requisição acima do limite (15 MB) responde 413, em vez de 500.
- Editar um jogo não apaga mais a imagem.
- O webhook do Mercado Pago aceita os nomes de campo nos dois formatos.
- Há documentação automática da API em `/docs` e uma limpeza periódica de salas abandonadas.
- Banimento temporário responde com uma mensagem explícita, porque a coluna necessária nunca existiu no banco (veja as limitações).
## Como foi validado
 
- A aplicação compila sem erros e todos os módulos sobem.
- Durante a migração, cada parte foi testada subindo a aplicação com um banco simulado em memória e fazendo requisições HTTP e de socket reais.
- Depois do deploy, o fluxo foi conferido contra o servidor no ar: cadastro, login por nick e por e-mail, sala com dois jogadores, sessões, saves, amigos, chat em tempo real e proteção das rotas.
- Os fluxos principais foram testados manualmente no site e no app.
- O pagamento real pelo Mercado Pago é o ponto mais difícil de validar fora de produção.
## Deploy na Render
 
- **Build command:** `npm install --include=dev && npm run build`. A opção `--include=dev` é necessária quando `NODE_ENV=production` está definida, porque o compilador (`@nestjs/cli`) está nas dependências de desenvolvimento.
- **Start command:** `npm start`
- **`DATABASE_URL`:** use a Internal Database URL quando o serviço e o banco estão no mesmo workspace e na mesma região. Em outro caso, use a External Database URL e acrescente `?sslmode=require`.
- **Domínio:** manter o mesmo domínio do serviço anterior faz com que o site, o app e os consoles de login social continuem funcionando sem alterações.
- **Plano gratuito:** o serviço dorme depois de um tempo sem uso, e a primeira chamada pode levar cerca de 1 minuto.
- Para voltar ao serviço anterior, basta restaurar o repositório, o build e o start antigos nas configurações do serviço.
## Limitações conhecidas
 
- **Banimento temporário:** depende de uma coluna `bannedUntil` que não existe no banco e já não funcionava no Express. Para ativá-lo, é preciso criar a coluna com uma migration.
- **Status de assinatura:** aparece como `ACTIVE` no checkout e `active` no admin. Foi mantido assim para não quebrar o que já existe.
- **Entrada simultânea em salas:** duas pessoas entrando ao mesmo tempo na última vaga podem causar uma condição de corrida.
- **Socket do chat:** o evento `join_conversation` não exige token.
- **Testes automatizados:** ainda não fazem parte do repositório.
- **Arquivos locais:** o Express servia `/uploads`. No Nest os arquivos vão para o Cloudinary.
 
