# Acordos Univa — Aplicativo de Gestão de Acordos Financeiros

> Sistema mobile para cálculo, criação e acompanhamento de acordos financeiros com parceiros. Desenvolvido para a **Unica Promotora**.

---

## Sumário

- [Visão Geral](#visão-geral)
- [Stack Tecnológico](#stack-tecnológico)
- [Arquitetura](#arquitetura)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Regras de Negócio](#regras-de-negócio)
- [Firestore — Modelagem do Banco](#firestore--modelagem-do-banco)
- [Segurança](#segurança)
- [Instalação e Execução](#instalação-e-execução)
- [Configuração do Firebase](#configuração-do-firebase)
- [Workflow Git](#workflow-git)
- [Contribuição](#contribuição)

---

## Visão Geral

O **Acordos Univa** automatiza o processo de cálculo de viabilidade e gestão de acordos financeiros com parceiros. Elimina planilhas manuais, garante rastreabilidade e prepara o terreno para integração com o sistema Storm.

### Funcionalidades principais

| Feature | Descrição |
|---|---|
| Motor de cálculo | Calcula produção média, comissão, retenção e viabilidade automaticamente |
| Tipos de acordo | Via Produção ou Via PIX (com juros configuráveis) |
| Parcelamento automático | Define prazo ideal com base no valor do débito |
| Gestão de acordos | Listagem, filtros, histórico de pagamentos, progresso |
| Dark / Light mode | Toggle em todas as telas, persistido entre sessões |
| Controle de acesso | 3 perfis: Admin, Gerente, Operador |
| Segurança Firestore | Regras granulares por perfil, sem escrita indevida |

---

## Stack Tecnológico

```
Frontend:   React Native + Expo SDK 51
Linguagem:  TypeScript (strict mode)
Estado:     Zustand + Immer
Forms:      React Hook Form + Zod
Navegação:  React Navigation v6 (stack + bottom tabs)
Backend:    Firebase (Auth + Firestore)
Integração: Adapter para Storm API (preparado)
```

---

## Arquitetura

O projeto segue **Clean Architecture** com organização por **features**:

```
Presentation  →  features/**/screens + components
Application   →  features/**/hooks + store
Domain        →  types + engine (calculator)
Infrastructure→  services (Firebase, Storm adapter)
```

### Fluxo de dados

```
Tela (Screen)
  ↓ react-hook-form + zod
Store (Zustand)
  ↓ action
Service (Firebase)
  ↓ Firestore SDK
Firestore (com Security Rules)
```

---

## Estrutura de Pastas

```
src/
├── features/
│   ├── auth/
│   │   ├── screens/        LoginScreen, RegisterScreen, ProfileScreen
│   │   ├── hooks/
│   │   └── components/     AuthGuard
│   ├── agreements/
│   │   ├── screens/        List, Detail, Form, Summary, PaymentUpdate
│   │   ├── hooks/
│   │   └── components/
│   ├── calculator/
│   │   └── engine/         agreementCalculator.ts  ← CORE
│   └── dashboard/
│       └── screens/        DashboardScreen
│
├── components/
│   ├── common/             Button, Input, Card, StatusBadge, Loading
│   └── layout/             Screen
│
├── services/
│   ├── firebase/           config, auth.service, firestore.service
│   ├── agreements/         agreements.service
│   └── external/           storm.adapter  ← preparado para integração
│
├── store/                  authStore, themeStore, agreementStore
├── hooks/                  useTheme, useNotification
├── utils/                  formatters, validators, constants
├── types/                  auth.types, agreement.types, navigation.types
├── theme/                  colors (light/dark), typography, spacing
└── navigation/             AppNavigator, AuthNavigator, MainNavigator
```

---

## Regras de Negócio

### Motor de cálculo

```
1. Produção média  = (mês1 + mês2 + mês3) / 3
2. Comissão média  = produção_média × (% comissão / 100)
3. Retenção        = comissão_média × 20%

4. Parcelamento automático:
   - débito ≤ R$ 500      → à vista (1x)
   - débito ≤ R$ 5.000    → até 4x
   - débito ≤ R$ 10.000   → até 6x
   - débito > R$ 10.000   → até 10x

5. Parcela mínima  = débito_total / n_parcelas

6. Viabilidade:
   - VIÁVEL     : retenção ≥ parcela_mínima
   - NÃO VIÁVEL : retenção < parcela_mínima

7. PIX: aplica juros compostos mensais sobre o valor total
   total_com_juros = débito × (1 + taxa)^parcelas
```

---

## Firestore — Modelagem do Banco

### Coleção: `users`
```
{
  uid:        string
  email:      string
  name:       string
  role:       "admin" | "manager" | "operator"
  isActive:   boolean
  createdAt:  Timestamp
  updatedAt:  Timestamp
}
```

### Coleção: `agreements`
```
{
  id:                  string (auto)
  partnerId:           string
  partnerCode:         string
  partnerName:         string
  type:                "production" | "pix"
  status:              "active" | "completed" | "cancelled" | "overdue"
  debitAmount:         number
  totalAmount:         number
  paidAmount:          number
  remainingAmount:     number
  commissionPercentage: number
  retentionPercentage: number
  averageProduction:   number
  averageCommission:   number
  totalInstallments:   number
  installmentAmount:   number
  paidInstallments:    number
  viability:           "viable" | "not_viable" | "pending"
  pixInterestRate?:    number
  productionMonths:    Array<{ month: string, value: number }>
  paymentHistory:      Array<PaymentRecord>
  createdBy:           string (uid)
  createdAt:           Timestamp
  updatedAt:           Timestamp
  completedAt?:        Timestamp
}
```

### Coleção: `weeklyUpdates`
```
{
  agreementId:        string
  weekProduction:     number
  expectedInstallment: number
  difference:         number
  performanceStatus:  "above" | "on_target" | "below"
  registeredAt:       Timestamp
  registeredBy:       string (uid)
}
```

---

## Segurança

### Princípios aplicados

1. **Autenticação obrigatória** em todas as coleções
2. **Perfis hierárquicos**: Admin > Gerente > Operador
3. **Escrita protegida**: somente Gerentes e Admins criam/atualizam acordos
4. **Imutabilidade**: campos críticos (`debitAmount`, `createdBy`, `createdAt`) não podem ser alterados após criação
5. **Validação no servidor**: valores de amount, percentage e status são validados nas Firestore Rules
6. **Audit logs**: imutáveis após criação (`allow update, delete: if false`)
7. **Deny all**: regra final nega tudo que não foi explicitamente permitido

### Configuração das rules

O arquivo `firestore.rules` já está pronto para deploy:

```bash
firebase deploy --only firestore:rules
```

---

## Instalação e Execução

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Expo CLI: `npm install -g expo-cli`
- Conta Firebase com projeto configurado

### Passos

```bash
# 1. Clone o repositório
git clone https://github.com/unicapromotora/app-acordos-univa.git
cd app-acordos-univa

# 2. Instale as dependências
npm install

# 3. Configure o Firebase (veja próxima seção)

# 4. Execute
npx expo start

# Para Android
npx expo start --android

# Para iOS
npx expo start --ios
```

---

## Configuração do Firebase

1. Acesse [console.firebase.google.com](https://console.firebase.google.com)
2. Crie um projeto: `acordos-univa`
3. Ative **Authentication → Email/Senha**
4. Crie o banco **Firestore** (modo produção)
5. Copie as credenciais e configure em `app.json`:

```json
"extra": {
  "firebaseApiKey": "AIza...",
  "firebaseAuthDomain": "acordos-univa.firebaseapp.com",
  "firebaseProjectId": "acordos-univa",
  "firebaseStorageBucket": "acordos-univa.appspot.com",
  "firebaseMessagingSenderId": "123456789",
  "firebaseAppId": "1:123456789:web:abc123"
}
```

6. Deploy das regras de segurança:
```bash
firebase deploy --only firestore:rules
```

---

## Workflow Git

### Branches

```
main          ← produção (protegida)
dev           ← integração
feature/*     ← novas funcionalidades
fix/*         ← correções
```

### Branches por colaborador

| Colaborador | Branch padrão |
|---|---|
| cesaraaugustoo | `feature/cesar-*` |
| sergiobdamasceno | `feature/sergio-*` |
| DevCesarUnica | `feature/devcesar-*` |
| JuliaFialhoUnica | `feature/julia-*` |
| LeoUnica | `feature/leo-*` |

### Fluxo de trabalho

```bash
# Criar branch a partir de dev
git checkout dev
git pull origin dev
git checkout -b feature/seu-nome-descricao

# Desenvolver e commitar
git add .
git commit -m "feat: descrição do que foi feito"

# Push e Pull Request para dev
git push origin feature/seu-nome-descricao
# Abrir PR no GitHub: feature/* → dev
```

### Padrão de commit (Conventional Commits)

```
feat:     nova funcionalidade
fix:      correção de bug
refactor: refatoração sem mudança de comportamento
chore:    tarefas de manutenção
docs:     documentação
test:     testes
```

---

## Contribuição

1. Faça fork ou clone o repositório
2. Crie sua branch a partir de `dev`
3. Siga o padrão de código TypeScript strict
4. Abra Pull Request com descrição clara
5. Aguarde review de pelo menos 1 colaborador

---

*Unica Promotora © 2024 — Todos os direitos reservados*
