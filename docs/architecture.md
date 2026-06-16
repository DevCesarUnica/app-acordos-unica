# Arquitetura do Sistema — Acordos Univa

## Visão Geral

O Acordos Univa segue **Clean Architecture** adaptada para React Native, com separação clara entre camadas e organização por feature.

## Camadas

```
┌─────────────────────────────────────────┐
│          Presentation Layer             │
│   (Screens, Components, Navigation)     │
├─────────────────────────────────────────┤
│          Application Layer              │
│      (Stores, Hooks, Use Cases)         │
├─────────────────────────────────────────┤
│            Domain Layer                 │
│     (Types, Engine, Business Rules)     │
├─────────────────────────────────────────┤
│        Infrastructure Layer             │
│   (Firebase Services, Storm Adapter)    │
└─────────────────────────────────────────┘
```

## Fluxo completo de criação de acordo

```
AgreementFormScreen
    ↓  (react-hook-form + zod validation)
handleSubmit → calculateAgreement() [ENGINE — PURE FUNCTION]
    ↓
AgreementSummaryScreen (user confirms + adjusts installments)
    ↓
agreementsService.createAgreement()
    ↓
Firestore (validated by Security Rules)
    ↓
agreementStore (Zustand) — realtime subscription
    ↓
DashboardScreen / AgreementListScreen (re-renders)
```

## Motor de cálculo (pure functions)

O arquivo `src/features/calculator/engine/agreementCalculator.ts` é **completamente puro** — sem side effects, sem chamadas externas. Isso garante:

- Testabilidade unitária trivial
- Reutilização em contextos diferentes (ex: recalcular na summary screen)
- Facilidade de auditoria das regras de negócio

## Gerenciamento de estado (Zustand)

Três stores independentes:

| Store | Responsabilidade |
|---|---|
| `authStore` | Usuário autenticado, login, logout |
| `themeStore` | Dark/Light mode, persistido via AsyncStorage |
| `agreementStore` | Lista de acordos, acordo atual, subscriptions Firestore |

## Realtime com Firestore

A `agreementStore.subscribeToAgreements()` abre um listener `onSnapshot` que atualiza a store automaticamente quando dados mudam no Firestore. O listener é cancelado via `cancelSubscription()` no `useEffect` cleanup.

## Adapter para Storm

O arquivo `src/services/external/storm.adapter.ts` implementa a interface `ExternalSystemAdapter`. Para ativar a integração:

1. Definir `STORM_API_URL` e `STORM_API_KEY` nas env vars
2. Chamar `createStormAdapter().syncAgreement(agreement)` após criar/atualizar um acordo
3. Nenhuma mudança de arquitetura necessária
