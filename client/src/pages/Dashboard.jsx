import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { fetchSummary, fetchTransactions } from '../services/transactions';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/format';

ChartJS.register(ArcElement, Tooltip, Legend);

const CATEGORY_COLORS = {
  Food: '#f97316',
  Transport: '#3b82f6',
  Rent: '#8b5cf6',
  Entertainment: '#ec4899',
  Healthcare: '#14b8a6',
  Shopping: '#f59e0b',
  Education: '#6366f1',
  Utilities: '#64748b',
  Salary: '#22c55e',
  Freelance: '#10b981',
  Investment: '#06b6d4',
  Other: '#94a3b8',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  useEffect(() => {
    const load = async () => {
      try {
        const [summaryData, txData] = await Promise.all([
          fetchSummary({ month: currentMonth, year: currentYear }),
          fetchTransactions({ month: currentMonth, year: currentYear }),
        ]);
        setSummary(summaryData);
        setRecentTransactions(txData.slice(0, 5));
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const chartData = summary
    ? {
        labels: Object.keys(summary.expensesByCategory),
        datasets: [
          {
            data: Object.values(summary.expensesByCategory),
            backgroundColor: Object.keys(summary.expensesByCategory).map(
              (cat) => CATEGORY_COLORS[cat] || '#94a3b8'
            ),
            borderWidth: 0,
            hoverOffset: 4,
          },
        ],
      }
    : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          padding: 16,
          font: { size: 12 },
          usePointStyle: true,
          pointStyleWidth: 8,
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="p-8 text-slate-500 text-sm">Loading dashboard...</div>
    );
  }

  const monthLabel = now.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="p-8 fade-up">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-100">
          Hi, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-500 text-sm mt-0.5">{monthLabel} overview</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="stat-card">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Income</span>
          <span className="text-2xl font-semibold text-emerald-400 font-mono">
            {formatCurrency(summary?.totalIncome ?? 0)}
          </span>
        </div>
        <div className="stat-card">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Expenses</span>
          <span className="text-2xl font-semibold text-red-400 font-mono">
            {formatCurrency(summary?.totalExpenses ?? 0)}
          </span>
        </div>
        <div className="stat-card">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Balance</span>
          <span
            className={`text-2xl font-semibold font-mono ${
              (summary?.balance ?? 0) >= 0 ? 'text-blue-400' : 'text-red-400'
            }`}
          >
            {formatCurrency(summary?.balance ?? 0)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4 mb-6">
        {/* Spending chart */}
        <div className="col-span-3 card p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">Spending by category</h2>
          {chartData && chartData.labels.length > 0 ? (
            <div className="h-64">
              <Doughnut data={chartData} options={chartOptions} />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-600 text-sm">
              No expenses recorded this month
            </div>
          )}
        </div>

        {/* Insights */}
        <div className="col-span-2 card p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">Spending insights</h2>
          {summary?.insights?.length > 0 ? (
            <ul className="space-y-3">
              {summary.insights.map((insight, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-400">
                  <span className="text-blue-400 mt-0.5 flex-shrink-0">→</span>
                  {insight}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-600">
              Add more transactions to see insights.
            </p>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-300">Recent transactions</h2>
          <Link to="/history" className="text-xs text-blue-400 hover:text-blue-300">
            View all →
          </Link>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="text-sm text-slate-600 py-6 text-center">
            No transactions yet.{' '}
            <Link to="/add" className="text-blue-400 hover:underline">
              Add one
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {recentTransactions.map((tx) => (
              <div
                key={tx._id}
                className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                    style={{
                      background: `${CATEGORY_COLORS[tx.category]}20`,
                      color: CATEGORY_COLORS[tx.category],
                    }}
                  >
                    {tx.category[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      {tx.description || tx.category}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(tx.date)} · {tx.category}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-mono font-semibold ${
                    tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}
                  {formatCurrency(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
