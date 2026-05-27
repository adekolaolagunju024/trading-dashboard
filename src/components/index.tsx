import { useSelector, useDispatch } from "react-redux";
import { AppDispatch, RootState, executeTransaction } from "../store";
import { useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "../utils/api";
import { setToken } from "../utils/auth";

// ── PnL Chart ─────────────────────────────────────────────────────────────────
export function PnLChart() {
  const { transactions, instruments } = useSelector((s: RootState) => s.app);

  const chartData = transactions.slice(0, 20).reverse().map((t, i) => {
    const inst = instruments.find(ins => ins.id === t.instrument_id);
    return {
      name: new Date(t.executed_at).toLocaleDateString("en-GB", { month: "short", day: "numeric" }),
      value: Math.round(t.total_value * (t.transaction_type === "SELL" ? 1 : -1) * 100) / 100,
      ticker: inst?.ticker ?? "—",
    };
  });

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 h-64">
      <p className="text-sm font-medium text-gray-300 mb-3">Transaction P&L Timeline</p>
      <ResponsiveContainer width="100%" height="85%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="pnl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis dataKey="name" tick={{ fill: "#6b7280", fontSize: 11 }} />
          <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} tickFormatter={v => `£${v}`} />
          <Tooltip
            contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 8 }}
            labelStyle={{ color: "#9ca3af" }}
            formatter={(v: number) => [`£${Math.abs(v).toFixed(2)}`, "Value"]}
          />
          <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="url(#pnl)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Instruments Table ─────────────────────────────────────────────────────────
export function InstrumentsTable() {
  const { instruments } = useSelector((s: RootState) => s.app);
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
      <p className="text-sm font-medium text-gray-300 mb-3">Market Instruments</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-500 border-b border-gray-800">
              <th className="pb-2 pr-4">Ticker</th>
              <th className="pb-2 pr-4">Name</th>
              <th className="pb-2 pr-4">Class</th>
              <th className="pb-2 pr-4">Currency</th>
              <th className="pb-2 text-right">Last Price</th>
            </tr>
          </thead>
          <tbody>
            {instruments.length === 0 ? (
              <tr><td colSpan={5} className="text-gray-600 text-center py-4 text-xs">No instruments loaded</td></tr>
            ) : instruments.map(inst => (
              <tr key={inst.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                <td className="py-2 pr-4 font-mono font-semibold text-blue-400">{inst.ticker}</td>
                <td className="py-2 pr-4 text-gray-300">{inst.name}</td>
                <td className="py-2 pr-4"><span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded">{inst.asset_class}</span></td>
                <td className="py-2 pr-4 text-gray-500">{inst.currency}</td>
                <td className="py-2 text-right font-mono">{inst.last_price ? `£${inst.last_price.toFixed(2)}` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Transaction History ───────────────────────────────────────────────────────
export function TransactionHistory() {
  const { transactions, instruments } = useSelector((s: RootState) => s.app);
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
      <p className="text-sm font-medium text-gray-300 mb-3">Transaction History</p>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {transactions.length === 0 ? (
          <p className="text-gray-600 text-xs text-center py-4">No transactions yet</p>
        ) : transactions.slice(0, 20).map(t => {
          const inst = instruments.find(i => i.id === t.instrument_id);
          return (
            <div key={t.id} className="flex items-center justify-between bg-gray-800/50 rounded-lg px-3 py-2">
              <div className="flex items-center gap-3">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded ${t.transaction_type === "BUY" ? "bg-green-900/50 text-green-400" : "bg-red-900/50 text-red-400"}`}>{t.transaction_type}</span>
                <span className="text-sm font-mono text-blue-400">{inst?.ticker ?? `#${t.instrument_id}`}</span>
                <span className="text-xs text-gray-500">{t.quantity} @ £{t.price.toFixed(2)}</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">£{t.total_value.toLocaleString("en-GB", { minimumFractionDigits: 2 })}</p>
                <p className="text-xs text-gray-600">{new Date(t.executed_at).toLocaleDateString("en-GB")}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Trade Panel ───────────────────────────────────────────────────────────────
export function TradePanel() {
  const dispatch = useDispatch<AppDispatch>();
  const { instruments, loading } = useSelector((s: RootState) => s.app);
  const [form, setForm] = useState({ instrument_id: "", transaction_type: "BUY" as "BUY" | "SELL", quantity: "", price: "" });
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const handleSubmit = async () => {
    if (!form.instrument_id || !form.quantity || !form.price) {
      setMessage({ text: "Please fill all fields", ok: false });
      return;
    }
    try {
      await dispatch(executeTransaction({
        instrument_id: parseInt(form.instrument_id),
        transaction_type: form.transaction_type,
        quantity: parseFloat(form.quantity),
        price: parseFloat(form.price),
      })).unwrap();
      setMessage({ text: "Transaction executed successfully", ok: true });
      setForm(f => ({ ...f, quantity: "", price: "" }));
    } catch (e: any) {
      setMessage({ text: e.detail ?? "Transaction failed", ok: false });
    }
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 h-64 flex flex-col">
      <p className="text-sm font-medium text-gray-300 mb-3">Execute Trade</p>
      <div className="space-y-2 flex-1">
        <select className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300" value={form.instrument_id} onChange={e => setForm(f => ({ ...f, instrument_id: e.target.value }))}>
          <option value="">Select instrument...</option>
          {instruments.map(i => <option key={i.id} value={i.id}>{i.ticker} — {i.name}</option>)}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setForm(f => ({ ...f, transaction_type: "BUY" }))} className={`py-2 rounded-lg text-sm font-semibold transition-colors ${form.transaction_type === "BUY" ? "bg-green-700 text-white" : "bg-gray-800 text-gray-500"}`}>BUY</button>
          <button onClick={() => setForm(f => ({ ...f, transaction_type: "SELL" }))} className={`py-2 rounded-lg text-sm font-semibold transition-colors ${form.transaction_type === "SELL" ? "bg-red-700 text-white" : "bg-gray-800 text-gray-500"}`}>SELL</button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input type="number" placeholder="Quantity" className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 w-full" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} />
          <input type="number" placeholder="Price £" className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 w-full" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
        </div>
      </div>
      <button onClick={handleSubmit} disabled={loading} className="mt-2 w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg py-2 text-sm font-semibold transition-colors">
        {loading ? "Processing..." : "Execute Trade"}
      </button>
      {message && <p className={`text-xs mt-1 text-center ${message.ok ? "text-green-400" : "text-red-400"}`}>{message.text}</p>}
    </div>
  );
}

// ── Login ─────────────────────────────────────────────────────────────────────
export default function Login({ onLogin }: { onLogin: () => void }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const body = new URLSearchParams({ username: form.username, password: form.password });
      const res  = await api.post("/auth/login", body, { headers: { "Content-Type": "application/x-www-form-urlencoded" } });
      setToken(res.data.access_token);
      onLogin();
    } catch {
      setError("Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 w-full max-w-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold">FT</div>
          <div>
            <p className="font-semibold text-white">FinTrade</p>
            <p className="text-xs text-gray-500">Financial Portfolio Manager</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Username</label>
            <input type="text" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} required />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Password</label>
            <input type="password" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
          </div>
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg py-2.5 text-sm font-semibold transition-colors">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
