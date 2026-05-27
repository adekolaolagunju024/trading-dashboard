import { useSelector } from "react-redux";
import { RootState } from "../store";

// ── Portfolio Summary Card ─────────────────────────────────────────────────────
export default function PortfolioSummaryCard() {
  const { portfolio } = useSelector((s: RootState) => s.app);
  if (!portfolio) return <div className="text-gray-500 text-sm">Loading portfolio...</div>;

  const { portfolio: p, total_invested, total_value, pnl, pnl_percent } = portfolio;
  const isPositive = pnl >= 0;

  const cards = [
    { label: "Cash Balance",    value: `£${p.cash_balance.toLocaleString("en-GB", { minimumFractionDigits: 2 })}`, color: "text-white" },
    { label: "Total Invested",  value: `£${total_invested.toLocaleString("en-GB", { minimumFractionDigits: 2 })}`, color: "text-white" },
    { label: "Portfolio Value", value: `£${total_value.toLocaleString("en-GB", { minimumFractionDigits: 2 })}`,    color: "text-white" },
    { label: "P&L",             value: `${isPositive ? "+" : ""}£${pnl.toFixed(2)} (${pnl_percent.toFixed(2)}%)`,  color: isPositive ? "text-green-400" : "text-red-400" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map(c => (
        <div key={c.label} className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <p className="text-xs text-gray-500 mb-1">{c.label}</p>
          <p className={`text-lg font-semibold ${c.color}`}>{c.value}</p>
        </div>
      ))}
    </div>
  );
}
