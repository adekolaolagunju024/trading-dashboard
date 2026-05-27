import { useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState, fetchInstruments, fetchPortfolio, fetchTransactions } from "../store";
import PortfolioSummaryCard from "./PortfolioSummaryCard";
import InstrumentsTable from "./InstrumentsTable";
import TransactionHistory from "./TransactionHistory";
import PnLChart from "./PnLChart";
import TradePanel from "./TradePanel";

interface Props { onLogout: () => void; }

export default function Dashboard({ onLogout }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const { portfolio, loading } = useSelector((s: RootState) => s.app);

  const refresh = useCallback(() => {
    dispatch(fetchInstruments());
    dispatch(fetchPortfolio());
    dispatch(fetchTransactions());
  }, [dispatch]);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 30000);
    return () => clearInterval(interval);
  }, [refresh]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Nav */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center font-bold text-sm">FT</div>
          <span className="font-semibold text-white">FinTrade Dashboard</span>
          <span className="text-xs text-gray-500 ml-2">Financial Services Portfolio Manager</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={refresh} className="text-xs text-gray-400 hover:text-white transition-colors">
            ↻ Refresh
          </button>
          <button onClick={onLogout} className="text-xs text-red-400 hover:text-red-300 transition-colors">
            Sign out
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 grid grid-cols-12 gap-4">
        {/* Portfolio summary row */}
        <div className="col-span-12">
          <PortfolioSummaryCard />
        </div>

        {/* Chart + Trade panel */}
        <div className="col-span-12 lg:col-span-8">
          <PnLChart />
        </div>
        <div className="col-span-12 lg:col-span-4">
          <TradePanel />
        </div>

        {/* Instruments table */}
        <div className="col-span-12 lg:col-span-7">
          <InstrumentsTable />
        </div>

        {/* Transaction history */}
        <div className="col-span-12 lg:col-span-5">
          <TransactionHistory />
        </div>
      </main>
    </div>
  );
}
