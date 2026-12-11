# Troca Plantão

Aplicativo mobile para atendentes de suporte (N1, N2, N3) e líderes/gestores solicitarem e gerenciarem trocas de turno de forma prática.

## Funcionalidades

As regras completas estão em [REGRAS_DE_NEGOCIO.md](REGRAS_DE_NEGOCIO.md).

**Colaborador**
- Publica um plantão que não pode cumprir (com observação opcional)
- Vê as trocas abertas da equipe e aceita cobrir um plantão
- Cancela a própria troca, ou desiste de cobrir, enquanto o gestor não decide
- Acompanha o status e o histórico de cada troca

**Gestor**
- Dashboard: pendentes, taxa de aprovação, trocas por equipe, próximas a vencer
- Aprova, **aprova com ressalvas** ou reprova (motivo opcional); tudo fica no histórico
- Escala do dia: quem trabalha em cada turno, já considerando as trocas aprovadas
- Escala 12x36 gerada automaticamente; o gestor pode escalar ou remover pessoas
- Regras de jornada validadas no servidor: um plantão por dia, 11h de descanso entre plantões (CLT art. 66) e no máximo 60h em 7 dias

## Tecnologias

- [React Native](https://reactnative.dev/) + [Expo](https://expo.dev/) SDK 57 + TypeScript
- [Expo Router](https://docs.expo.dev/router/introduction/): Stack, Tabs, grupo `(auth)` e rota dinâmica `troca/[id]`
- Axios, NetInfo, AsyncStorage (cache offline) e SecureStore (token)
- Backend: API REST em Node.js puro (sem dependências), dados salvos em JSON

## Relação com as aulas

| Aula | Onde aparece no projeto |
|---|---|
| React Native + Expo | Projeto criado com `create-expo-app`, roda no Expo Go |
| Componentes Core | `View`, `Text`, `TextInput`, `Pressable`, `ScrollView`, `FlatList`, `SectionList` |
| Atomic Design | `components/atoms` → `molecules` → `organisms` → `templates` → telas em `app/` |
| Expo Router | `app/_layout.tsx` (Stack), `(auth)`, `(tabs)` e `gestor/` (Tabs), `router.replace` após o login |
| Hooks, formulários e listas | `InputField` com label/attributes, `LoginForm`/`CadastroForm` com `useState` e erro, `TrocaListItem` → `TrocaList` (FlatList + `ListEmptyComponent`), `useEffect` |
| Conectividade e API | `services/api.ts` (axios), `types/`, `hooks/useNetworkStatus.ts` (NetInfo), `services/cache.ts` (AsyncStorage com fallback), `services/tokenStorage.ts` (SecureStore), 4 estados (`hooks/useRequisicao.ts`) |
| Gerar APK | `eas.json` + `eas build --platform android` |

---

## Como rodar o projeto

> **Resumo rápido** (se você já tem Node.js, Git e o Expo Go):
>
> ```bash
> git clone https://github.com/GabrielUnocc/TrocaPlantao.git
> cd TrocaPlantao
>
> # Terminal 1 — backend (porta 3333)
> node backend/server.js
>
> # Terminal 2 — app
> cd TrocaPlantaoExpo
> npm install
> npx expo start
> ```
>
> Logins de demonstração: colaborador `atendente@trocaplantao.com` / `123456` · gestor `gestor@trocaplantao.com` / `gestor123`
> (outros colaboradores: `mariana@`, `rafael@`, `juliana@`, `ana@`, `beatriz@`, `paulo@` — todos com senha `123456`)

### 1. Pré-requisitos

| Ferramenta | Como verificar | Onde baixar |
|---|---|---|
| Node.js (versão LTS) | `node --version` | [nodejs.org](https://nodejs.org) |
| Git | `git --version` | [git-scm.com](https://git-scm.com) |
| Expo Go (no celular) | — | [Android](https://play.google.com/store/apps/details?id=host.exp.exponent) · [iPhone](https://apps.apple.com/app/expo-go/id982107779) |

No Linux (Ubuntu/Debian), dá para instalar o Node.js e o Git pelo terminal:

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs git
```

Depois de instalar, feche e abra o terminal novamente.

### 2. Clonar o repositório

```bash
git clone https://github.com/GabrielUnocc/TrocaPlantao.git
cd TrocaPlantao/TrocaPlantaoExpo
```

> O código do app fica dentro da pasta **`TrocaPlantaoExpo`**. Todos os comandos abaixo devem ser rodados dentro dela.

### 3. Instalar as dependências

```bash
npm install
```

Pode demorar alguns minutos na primeira vez.

### 4. Subir o backend

Em um terminal, na raiz do repositório:

```bash
node backend/server.js
```

A API sobe em `http://0.0.0.0:3333`. Os dados ficam em `backend/data/db.json`.
Para voltar aos dados de demonstração: `node backend/server.js --reset`.

### 5. Rodar o app

```bash
npx expo start
```

O terminal vai exibir um QR code:

- **Android:** abra o Expo Go e escaneie o QR code
- **iPhone:** abra a câmera, aponte para o QR code e toque na notificação
- **Emulador Android:** pressione `a` no terminal
- **Navegador:** pressione `w` no terminal

> O celular e o computador precisam estar na **mesma rede Wi-Fi**. O app descobre sozinho o IP do
> computador (o mesmo do Expo) e acessa a API na porta 3333. Se o firewall bloquear, libere a porta 3333.

### 6. Gerar o APK

No APK não existe o servidor do Expo, então informe o endereço do backend antes do build:

```bash
EXPO_PUBLIC_API_URL=http://SEU-IP:3333 eas build --platform android --profile preview
```

### Scripts disponíveis

Rode dentro de `TrocaPlantaoExpo`:

| Comando | O que faz |
|---|---|
| `npm start` | Inicia o servidor do Expo |
| `npm run android` | Abre no emulador/dispositivo Android |
| `npm run ios` | Abre no simulador iOS (somente macOS) |
| `npm run web` | Abre no navegador |
| `npm run lint` | Verifica o código com o ESLint |

---

## Problemas comuns

**"Unable to find expo in this project" ou "Error loading Metro config"**
Confira se você está dentro da pasta `TrocaPlantaoExpo` e rode `npm install` novamente.

**App não carrega no Expo Go / "Network response timed out"**
Verifique se celular e computador estão na mesma rede Wi-Fi. Se não resolver, use o modo tunnel:

```bash
npx expo start --tunnel
```

**"Não foi possível conectar ao servidor"**
Confira se o backend está rodando (`node backend/server.js`), se o celular está na mesma rede e se a porta 3333 está liberada no firewall.

**"Command not found: npm"**
O Node.js não foi instalado corretamente. Reinstale pelo passo 1.

**App abre em tela branca ou trava**
No terminal do Expo, pressione `r` para recarregar.

---

## Estrutura do repositório

```
TrocaPlantao/
├── REGRAS_DE_NEGOCIO.md
├── backend/
│   ├── server.js                 # API REST + regras de negócio
│   ├── jornada.js                # Regras de jornada (descanso, limite semanal)
│   └── seed.js                   # Dados de demonstração
└── TrocaPlantaoExpo/             # App (Expo)
    ├── app/                      # Telas (rotas do Expo Router)
    │   ├── _layout.tsx           # Stack raiz + AuthProvider
    │   ├── index.tsx             # Redireciona conforme sessão/perfil
    │   ├── (auth)/               # login, register
    │   ├── (tabs)/               # Colaborador: disponíveis, nova troca, minhas trocas
    │   ├── gestor/               # Gestor: dashboard, aprovações, escala do dia
    │   ├── troca/[id].tsx        # Detalhe, ações e histórico da troca
    │   └── escala/nova.tsx       # Gestor escala um colaborador
    ├── components/
    │   ├── atoms/                # AppText, InputField, PrimaryButton, Badge, Chip, Avatar
    │   ├── molecules/            # LoginForm, CadastroForm, TrocaListItem, DecisaoForm, ...
    │   ├── organisms/            # TopBar, TrocaList, EscalaList, HistoricoTimeline
    │   └── templates/            # TelaTemplate
    ├── services/                 # api.ts (axios), authApi, trocasApi, cache, tokenStorage
    ├── hooks/                    # use-auth, useRequisicao, useNetworkStatus
    ├── types/                    # usuario.ts, troca.ts
    ├── constants/ · utils/
    └── app.json · eas.json · package.json
```
