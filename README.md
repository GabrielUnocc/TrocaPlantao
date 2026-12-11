# Troca Plantão

App mobile para atendentes de suporte (N1, N2, N3) e gestores organizarem as trocas de turno/plantão.
Trabalho da disciplina de Desenvolvimento de Dispositivos Móveis.

## Funcionalidades

**Atendente**
- Login e cadastro
- Feed com as trocas disponíveis dos colegas
- Publicar uma troca (equipe, data, turno e nível)
- Acompanhar as próprias trocas (cancelar ou confirmar proposta)

**Gestor** (login: `gestor@trocaplantao.com` / senha: `gestor123`)
- Painel com resumo das trocas
- Aprovar ou recusar trocas, com alerta de conflitos
- Gerenciar a equipe (férias, afastamento e limite de trocas no mês)

Os dados são fixos no código (sem backend), como pedido na disciplina.

## Tecnologias

- React Native com Expo SDK 57
- Expo Router
- TypeScript
- Context API

## Como rodar

Precisa ter o Node.js (LTS) e o Git instalados.

```bash
git clone https://github.com/GabrielUnocc/TrocaPlantao.git
cd TrocaPlantao/TrocaPlantaoExpo
npm install
npx expo start
```

Depois é só ler o QR code com o app Expo Go no celular (mesma rede Wi-Fi do computador)
ou apertar `a` no terminal para abrir no emulador Android.

Se o celular não conectar, tente `npx expo start --tunnel`.

## Gerando o APK

Pelo EAS (nuvem da Expo):

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

Ou localmente, com o Android Studio instalado e o emulador aberto:

```bash
npx expo run:android --variant release
```

O APK gerado fica em `android/app/build/outputs/apk/release/`.

## Estrutura

```
TrocaPlantaoExpo/
  app/
    login.tsx, register.tsx
    (tabs)/      telas do atendente (trocas, criar, minhas-trocas)
    gestor/      telas do gestor (painel, aprovacoes, equipe)
  components/
    atoms/       InputField e PrimaryButton
    molecules/   LoginForm (campos + botão de login)
  hooks/         use-atendente e use-gestor (Context API)
  constants/     dados fixos e funções de data
```
