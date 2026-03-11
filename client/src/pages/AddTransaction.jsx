import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTransaction } from '../services/transactions';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'Food', 'Transport', 'Rent', 'Entertainment', 'Healthcare',
  'Shopping', 'Education', 'Utilities', 'Salary', 'Freelance',
  'Investment', 'Other',
];

const defaultForm = {
  amount: '',
  type: 'expense',
  category: 'Food',
  description: '',
  date: new Date().toISOString().slice(0, 10),
};

export default function AddTransaction() {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    setLoading(true);
    try {
      await createTransaction({ ...form, amount: Number(form.amount) });
      toast.success('Transaction added!');
      setForm(defaultForm);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 fade-up max-w-lg">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-100">Add transaction</h1>
        <p className="text-slate-500 text-sm mt-0.5">Record a new income or expense</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        {/* Type toggle */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Type</label>
          <div className="flex gap-2">
            {['expense', 'income'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setForm({ ...form, type: t })}
                className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                  form.type === t
                    ? t === 'expense'
                      ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-600'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Amount</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono">$</span>
            <input
              type="number"
              name="amount"
              className="input-field pl-7 font-mono"
              placeholder="0.00"
              step="0.01"
              min="0"
              value={form.amount}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Category</label>
          <select name="category" className="input-field" value={form.category} onChange={handleChange}>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Description <span className="text-slate-600">(optional)</span>
          </label>
          <input
            type="text"
            name="description"
            className="input-field"
            placeholder="e.g. Grocery run at Trader Joe's"
            maxLength={200}
            value={form.description}
            onChange={handleChange}
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Date</label>
          <input
            type="date"
            name="date"
            className="input-field"
            value={form.date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn-ghost flex-1"
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary flex-1" disabled={loading}>
            {loading ? 'Saving...' : 'Add transaction'}
          </button>
        </div>
      </form>
    </div>
  );
}
