# React Trading Dashboard

**Real-time financial portfolio management dashboard — React 18 + TypeScript + Redux Toolkit + Recharts.**

[![CI](https://github.com/adekolaolagunju024/trading-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/adekolaolagunju024/trading-dashboard/actions)
[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](https://typescriptlang.org)

## Features

- **Real-time portfolio tracking** — P&L, cash balance, total invested, unrealised gains
- **Trade execution panel** — BUY/SELL with live instrument selector and validation
- **Transaction history** — chronological trade log with instrument details
- **P&L timeline chart** — area chart built with Recharts showing transaction value over time
- **Market instruments table** — filterable list with asset class, currency, and last price
- **JWT authentication** — secure login with auto-refresh and token management
- **Auto-refresh** — portfolio data polls every 30 seconds for live updates

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript |
| State management | Redux Toolkit + React-Redux |
| Charts | Recharts |
| HTTP client | Axios (interceptors for JWT) |
| Styling | Tailwind CSS |
| Testing | Jest + React Testing Library |
| Build | Vite |
| CI | GitHub Actions |

## Quick Start

```bash
git clone https://github.com/adekolaolagunju024/trading-dashboard
cd trading-dashboard
npm install

# Configure API endpoint
echo "VITE_API_URL=http://localhost:8000/api/v1" > .env.local

npm run dev   # http://localhost:5173
```

> Requires the [Financial API](https://github.com/adekolaolagunju024/financial-api) running locally or on AWS.

## Running Tests

```bash
npm test             # run all tests
npm test -- --coverage  # with coverage report
```

## Project Structure

```
src/
├── components/
│   ├── Dashboard.tsx          # Main layout — grid of all panels
│   ├── PortfolioSummaryCard.tsx  # Cash balance, P&L, invested value
│   ├── PnLChart.tsx           # Recharts area chart
│   ├── InstrumentsTable.tsx   # Market instruments with filtering
│   ├── TransactionHistory.tsx # Chronological trade log
│   ├── TradePanel.tsx         # BUY/SELL execution form
│   └── Login.tsx              # JWT login form
├── store/
│   └── index.ts               # Redux store, slices, async thunks
└── utils/
    ├── api.ts                 # Axios instance with JWT interceptors
    └── auth.ts                # Token storage utilities
```

---

*Built by Adekola Olagunju — MSc Computer Science (Distinction), Ulster University 2025*
