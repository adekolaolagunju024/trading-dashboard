import { configureStore, createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { api } from "../utils/api";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface Instrument {
  id: number;
  ticker: string;
  name: string;
  asset_class: string;
  currency: string;
  last_price: number | null;
}

export interface Transaction {
  id: number;
  instrument_id: number;
  transaction_type: "BUY" | "SELL";
  quantity: number;
  price: number;
  total_value: number;
  executed_at: string;
}

export interface PortfolioSummary {
  portfolio: { id: number; name: string; cash_balance: number; created_at: string };
  total_invested: number;
  total_value: number;
  pnl: number;
  pnl_percent: number;
}

interface AppState {
  instruments: Instrument[];
  transactions: Transaction[];
  portfolio: PortfolioSummary | null;
  loading: boolean;
  error: string | null;
}

// ── Async thunks ──────────────────────────────────────────────────────────────
export const fetchInstruments = createAsyncThunk("app/fetchInstruments", async () => {
  const res = await api.get("/instruments/");
  return res.data as Instrument[];
});

export const fetchPortfolio = createAsyncThunk("app/fetchPortfolio", async () => {
  const res = await api.get("/portfolio/");
  return res.data as PortfolioSummary;
});

export const fetchTransactions = createAsyncThunk("app/fetchTransactions", async () => {
  const res = await api.get("/transactions/");
  return res.data as Transaction[];
});

export const executeTransaction = createAsyncThunk(
  "app/executeTransaction",
  async (payload: { instrument_id: number; transaction_type: "BUY" | "SELL"; quantity: number; price: number }) => {
    const res = await api.post("/transactions/", payload);
    return res.data as Transaction;
  }
);

// ── Slice ─────────────────────────────────────────────────────────────────────
const appSlice = createSlice({
  name: "app",
  initialState: {
    instruments: [],
    transactions: [],
    portfolio: null,
    loading: false,
    error: null,
  } as AppState,
  reducers: {
    clearError: (state) => { state.error = null; },
    updateInstrumentPrice: (state, action: PayloadAction<{ ticker: string; price: number }>) => {
      const inst = state.instruments.find(i => i.ticker === action.payload.ticker);
      if (inst) inst.last_price = action.payload.price;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInstruments.fulfilled, (state, action) => { state.instruments = action.payload; })
      .addCase(fetchPortfolio.fulfilled,   (state, action) => { state.portfolio   = action.payload; })
      .addCase(fetchTransactions.fulfilled,(state, action) => { state.transactions = action.payload; })
      .addCase(executeTransaction.fulfilled, (state, action) => {
        state.transactions.unshift(action.payload);
      })
      .addMatcher(
        (action) => action.type.endsWith("/pending"),
        (state) => { state.loading = true; state.error = null; }
      )
      .addMatcher(
        (action) => action.type.endsWith("/fulfilled") || action.type.endsWith("/rejected"),
        (state) => { state.loading = false; }
      );
  },
});

export const { clearError, updateInstrumentPrice } = appSlice.actions;

export const store = configureStore({ reducer: { app: appSlice.reducer } });
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
