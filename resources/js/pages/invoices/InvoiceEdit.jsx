import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { api } from '../../services/api';

export function InvoiceEdit() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [form, setForm] = useState({ rent_amount: '', gas: '', water: '', electricity: '', internet: '', other: '' });

    useEffect(() => {
        api.get('/invoices/' + id).then(({ data }) => {
            setForm({
                rent_amount: String(data.rent_amount ?? 0),
                gas: String(data.gas ?? 0),
                water: String(data.water ?? 0),
                electricity: String(data.electricity ?? 0),
                internet: String(data.internet ?? 0),
                other: String(data.other ?? 0),
            });
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const payload = { rent_amount: Number(form.rent_amount), gas: Number(form.gas) || 0, water: Number(form.water) || 0, electricity: Number(form.electricity) || 0, internet: Number(form.internet) || 0, other: Number(form.other) || 0 };
            await api.put('/invoices/' + id, payload);
            navigate('/invoices/' + id);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading...</div>;

    return (
        <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-2">
                <Link to="/invoices" className="text-slate-600 hover:text-slate-900">Invoices</Link>
                <span className="text-slate-400">/</span>
                <Link to={'/invoices/' + id} className="text-slate-600 hover:text-slate-900">View</Link>
                <span className="text-slate-400">/</span>
                <span className="font-medium text-slate-900">Edit</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Edit Invoice</h1>
            <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Rent amount</label><input name="rent_amount" type="number" min="0" step="0.01" value={form.rent_amount} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Gas</label><input name="gas" type="number" min="0" step="0.01" value={form.gas} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Water</label><input name="water" type="number" min="0" step="0.01" value={form.water} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Electricity</label><input name="electricity" type="number" min="0" step="0.01" value={form.electricity} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Internet</label><input name="internet" type="number" min="0" step="0.01" value={form.internet} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                </div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Other</label><input name="other" type="number" min="0" step="0.01" value={form.other} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                <div className="flex gap-2 pt-2">
                    <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
                    <Link to={'/invoices/' + id} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</Link>
                </div>
            </form>
        </div>
    );
}
