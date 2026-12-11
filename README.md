# Troca Plantão

App mobile para atendentes de suporte (N1, N2, N3) e gestores organizarem as trocas de turno/plantão.
Trabalho da disciplina de Desenvolvimento de Dispositivos Móveis.

O projeto tem duas partes:

- `TrocaPlantaoExpo/`: o app (React Native + Expo)
- `TrocaPlantaoApi/`: a API REST (Node.js + Express + SQLite) que guarda usuários e trocas

## Funcionalidades

**Atendente**
- Cadastro e login
- Feed com as trocas abertas dos colegas e botão para pedir a troca
- Publicar uma troca (equipe, data, turno e nível)
- Acompanhar as próprias trocas: aceitar ou recusar a proposta de um colega e cancelar

**Gestor**
- Painel com resumo das trocas e alertas
- Aprovar ou recusar trocas (com motivo) e desfazer decisões
- Gerenciar a equipe: férias, afastamento e limite de trocas por mês

Fluxo de uma troca: `aberta` → `negociacao` (um colega pediu) → `pendente` (com o gestor) → `aprovada` ou `recusada`.

## Contas de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Gestor | gestor@trocaplantao.com | gestor123 |
| Atendente | atendente@trocaplantao.com | atendente123 |
| Outros atendentes | nome.sobrenome@trocaplantao.com (ex: mariana.alves@trocaplantao.com) | 123456 |

## Tecnologias

- App: React Native, Expo SDK 57, Expo Router, TypeScript, Context API
- API: Node.js 22, Express, SQLite (better-sqlite3), bcryptjs para as senhas

## Rodando a API

```bash
cd TrocaPlantaoApi
npm install
npm start
```

A API sobe em `http://localhost:3000`. Na primeira vez ela cria o arquivo `trocaplantao.db` com os dados de exemplo.

### Rotas

| Método | Rota | O que faz |
|---|---|---|
| POST | /auth/login | Login |
| POST | /auth/cadastro | Cadastro de atendente |
| GET | /usuarios | Lista os atendentes |
| PATCH | /usuarios/:matricula/situacao | Muda para ativo, férias ou afastado |
| GET | /trocas | Lista as trocas |
| POST | /trocas | Publica uma troca |
| PATCH | /trocas/:id/solicitar | Colega pede a troca |
| PATCH | /trocas/:id/confirmar | Dono aceita e manda para o gestor |
| PATCH | /trocas/:id/recusar-proposta | Dono não aceita, troca volta a ficar aberta |
| PATCH | /trocas/:id/cancelar | Cancela uma troca aberta |
| PATCH | /trocas/:id/aprovar | Gestor aprova |
| PATCH | /trocas/:id/recusar | Gestor recusa (precisa de motivo) |
| PATCH | /trocas/:id/desfazer | Gestor desfaz a decisão |
| GET / PUT | /config | Limite de trocas por mês |

### Publicando no Render (grátis)

1. Crie uma conta em [render.com](https://render.com)
2. New → Web Service → Public Git Repository → cole o link deste repositório
3. Root Directory: `TrocaPlantaoApi` · Build Command: `npm install` · Start Command: `npm start` · Instance: Free
4. Depois do deploy, copie a URL (ex: `https://trocaplantao-api.onrender.com`)

No plano grátis o servidor "dorme" depois de 15 minutos sem uso, então o primeiro acesso pode demorar
até 1 minuto. O banco também volta para os dados de exemplo quando o servidor reinicia.

## Rodando o app

O endereço da API fica em `TrocaPlantaoExpo/constants/api.ts`. Coloque ali a URL do Render
(ou `http://10.0.2.2:3000` para usar a API rodando no computador com o emulador Android).

```bash
cd TrocaPlantaoExpo
npm install
npx expo start
```

Depois é só ler o QR code com o Expo Go ou apertar `a` para abrir no emulador Android.

## Gerando o APK

Com a URL do Render configurada em `constants/api.ts`:

```bash
cd TrocaPlantaoExpo
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

Ou localmente, com o Android Studio instalado e o emulador aberto: `npx expo run:android --variant release`.

## Estrutura

```
TrocaPlantaoApi/
  src/
    index.js     servidor Express
    db.js        banco SQLite e criação das tabelas
    seed.js      dados de exemplo
    routes/      auth, usuarios, trocas e config
TrocaPlantaoExpo/
  app/
    login.tsx, register.tsx
    (tabs)/      telas do atendente (trocas, criar, minhas-trocas)
    gestor/      telas do gestor (painel, aprovacoes, equipe)
  components/
    atoms/       InputField e PrimaryButton
    molecules/   LoginForm (campos + botão de login)
  hooks/         use-sessao, use-atendente e use-gestor (Context API)
  services/      api.ts, chamadas para a API
  constants/     tipos, endereço da API e funções de data
```
