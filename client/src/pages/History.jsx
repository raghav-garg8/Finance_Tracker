import { useState, useEffect } from 'react';
import {
  fetchTransactions,
  deleteTransaction,
  updateTransaction,
  exportToCSV,
} from '../services/transactions';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../utils/format';

const CATEGORIES = [
  'Food', 'Transport', 'Rent', 'Entertainment', 'Healthcare',
  'Shopping', 'Education', 'Utilities', 'Salary', 'Freelance',
  'Investment', 'Other',
];

// Inline edit form shown in a row
function EditRow({ tx, onSave, onCancel }) {
  const [form, setForm] = useState({
    amount: tx.amount,
    type: tx.type,
    category: tx.category,
    description: tx.description || '',
    date: new Date(tx.date).toISOString().slice(0, 10),
  });

  const handleSave = async () => {
    await onSave(tx._id, { ...form, amount: Number(form.amount) });
  };

  return (
    <div className="flex flex-wrap gap-2 py-3 border-b border-slate-800">
      <select
        className="input-field w-24 text-xs"
        value={form.type}
        onChange={(e) => setForm({ ...form, type: e.target.value })}
      >
        <option value="expense">Expense</option>
        <option value="income">Income</option>
      </select>
      <input
        type="number"
        className="input-field w-24 text-xs font-mono"
        value={form.amount}
        onChange={(e) => setForm({ ...form, amount: e.target.value })}
      />
      <select
        className="input-field w-32 text-xs"
        value={form.category}
        onChange={(e) => setForm({ ...form, category: e.target.value })}
      >
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <input
        type="text"
        className="input-field flex-1 min-w-0 text-xs"
        placeholder="Description"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />
      <input
        type="date"
        className="input-field w-36 text-xs"
        value={form.date}
        onChange={(e) => setForm({ ...form, date: e.target.value })}
      />
      <button onClick={handleSave} className="btn-primary text-xs px-3">Save</button>
      <button onClick={onCancel} className="btn-ghost text-xs">Cancel</button>
    </div>
  );
}

export default function History() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({ type: '', category: '' });

  const now = new Date();

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.type) params.type = filters.type;
      if (filters.category) params.category = filters.category;
      const data = await fetchTransactions(params);
      setTransactions(data);
    } catch (err) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [filters]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await deleteTransaction(id);
      toast.success('Deleted');
      setTransactions((prev) => prev.filter((t) => t._id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleSaveEdit = async (id, data) => {
    try {
      const updated = await updateTransaction(id, data);
      setTransactions((prev) => prev.map((t) => (t._id === id ? updated : t)));
      setEditingId(null);
      toast.success('Updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div className="p-8 fade-up">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Transaction history</h1>
          <p className="text-slate-500 text-sm mt-0.5">{transactions.length} transactions</p>
        </div>
        <button
          onClick={() => exportToCSV(transactions)}
          className="btn-ghost flex items-center gap-2 text-sm border border-slate-700"
          disabled={transactions.length === 0}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <select
          className="input-field w-36 text-sm"
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
        >
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select
          className="input-field w-40 text-sm"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="card p-5">
        {loading ? (
          <p className="text-slate-500 text-sm py-4">Loading...</p>
        ) : transactions.length === 0 ? (
          <p className="text-slate-600 text-sm py-6 text-center">No transactions found.</p>
        ) : (
          <div>
            {/* Table header */}
            <div className="grid grid-cols-[1fr_80px_100px_90px_70px] gap-3 text-xs font-medium text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-800">
              <span>Details</span>
              <span>Type</span>
              <span>Category</span>
              <span className="text-right">Amount</span>
              <span></span>
            </div>

            {transactions.map((tx) =>
              editingId === tx._id ? (
                <EditRow
                  key={tx._id}
                  tx={tx}
                  onSave={handleSaveEdit}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <div
                  key={tx._id}
                  className="grid grid-cols-[1fr_80px_100px_90px_70px] gap-3 items-center py-3 border-b border-slate-800 last:border-0 hover:bg-slate-800/30 rounded-lg px-1 transition-colors"
                >
                  <div>
                    <p className="text-sm text-slate-200">{tx.description || '—'}</p>
                    <p className="text-xs text-slate-500">{formatDate(tx.date)}</p>
                  </div>
                  <span
                    className={`text-xs font-medium capitalize px-2 py-0.5 rounded-full w-fit ${
                      tx.type === 'income'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-red-500/15 text-red-400'
                    }`}
                  >
                    {tx.type}
                  </span>
                  <span className="text-xs text-slate-400">{tx.category}</span>
                  <span
                    className={`text-sm font-mono font-semibold text-right ${
                      tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </span>
                  <div className="flex gap-1 justify-end">
                    <button
                      onClick={() => setEditingId(tx._id)}
                      className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 rounded transition-colors"
                      title="Edit"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(tx._id)}
                      className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                      title="Delete"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
