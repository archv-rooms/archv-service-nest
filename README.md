# archv-rooms-nest

Backend do Archv.rooms em NestJS, com Prisma e PostgreSQL. Substitui o `archv-rooms-service` (Express) mantendo as mesmas rotas, respostas e eventos de socket.

## Requisitos

- Node 20 ou superior
- Banco PostgreSQL

## Como rodar

```
cp .env.example .env
npm install
npx prisma migrate deploy
npm run seed
npm run start:dev
```

A documentação das rotas fica em `/docs` (JSON em `/docs.json`).

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run start:dev` | Sobe o servidor com recarga automática |
| `npm run build` | Gera o cliente do Prisma e compila para `dist` |
| `npm start` | Roda a versão compilada |
| `npm run prisma:migrate` | Aplica as migrations no banco |
| `npm run seed` | Cria os planos e os jogos iniciais |

## Variáveis de ambiente

Todas estão listadas em `.env.example`. Para o login com Google e GitHub, as URLs de retorno precisam ser as mesmas cadastradas nos respectivos consoles.

## Deploy na Render

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Manter o mesmo domínio do serviço anterior para que o front, o app mobile e os consoles de OAuth continuem funcionando.
