import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { formatMonth } from '../../utils/format';

const PAYMENT_METHODS = ['Cash', 'Bank Transfer', 'bKash', 'Nagad', 'Card', 'Other'];

export function PaymentModal({ open, tenantId, invoiceId: initialInvoiceId, type: initialType, onSuccess, onClose }) {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [form, setForm] = useState({
        type: initialType || 'rent',
        invoice_id: initialInvoiceId || '',
        amount: '',
        payment_method: 'Cash',
        payment_date: new Date().toISOString().slice(0, 10),
        note: '',
    });

    useEffect(() => {
        if (!open || !tenantId) return;
        setForm((f) => ({
            ...f,
            type: initialType || 'rent',
            invoice_id: initialInvoiceId != null ? String(initialInvoiceId) : '',
        }));
        if (tenantId) {
            setLoading(true);
            api.get('/tenants/' + tenantId).then(({ data }) => {
                const list = (data.invoices || []).filter((inv) => (inv.due ?? 0) > 0).sort((a, b) => (b.month || '').localeCompare(a.month || ''));
                setInvoices(list);
                setForm((f) => ({
                    ...f,
                    type: initialType || 'rent',
                    invoice_id: (initialInvoiceId != null ? String(initialInvoiceId) : list[0]?.id ? String(list[0].id) : '') || f.invoice_id,
                    amount: list[0]?.due ? String(list[0].due) : f.amount,
                }));
                setLoading(false);
            }).catch(() => setLoading(false));
        }
    }, [open, tenantId, initialInvoiceId, initialType]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const payload = {
                tenant_id: tenantId,
                type: form.type,
                amount: Number(form.amount),
                payment_method: form.payment_method,
                payment_date: form.payment_date,
                note: form.note || undefined,
            };
            if (form.type === 'rent') payload.invoice_id = Number(form.invoice_id);
            await api.post('/payments', payload);
            onSuccess?.();
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data?.errors?.amount?.[0] || 'Failed to save payment.');
        } finally {
            setSaving(false);
        }
    };

    if (!open) return null;

    const unpaidInvoices = invoices.filter((inv) => (inv.due ?? 0) > 0);
    const selectedInvDue = form.invoice_id ? (unpaidInvoices.find((i) => String(i.id) === form.invoice_id)?.due ?? null) : null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
            <div className="bg-white rounded-sm shadow-xl max-w-md w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-lg font-semibold text-slate-900">Add payment</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <div className="p-3 rounded-sm bg-red-50 text-red-700 text-sm">{error}</div>}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                        <select name="type" value={form.type} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2">
                            <option value="rent">Rent (monthly bill)</option>
                            <option value="advance">Advance</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    {form.type === 'rent' && (
                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-slate-700">For month (invoice)</label>
                            <select name="invoice_id" value={form.invoice_id} onChange={(e) => { const id = e.target.value; const inv = unpaidInvoices.find((i) => String(i.id) === id); setForm((f) => ({ ...f, invoice_id: id, amount: inv?.due ? String(inv.due) : f.amount })); }} required={form.type === 'rent'} className="w-full rounded-sm border border-slate-300 px-3 py-2">
                                <option value="">Select month</option>
                                {loading ? <option>Loading...</option> : unpaidInvoices.map((inv) => (
                                    <option key={inv.id} value={inv.id}>{formatMonth(inv.month)} — Due ৳{Number(inv.due ?? 0).toLocaleString()}</option>
                                ))}
                                {!loading && unpaidInvoices.length === 0 && <option value="" disabled>No unpaid/partial invoices</option>}
                            </select>
                            {selectedInvDue != null && selectedInvDue > 0 && <p className="text-sm text-amber-700 font-medium">Due for this month: ৳{Number(selectedInvDue).toLocaleString()}</p>}
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Amount *</label>
                        <input name="amount" type="number" min="0.01" step="0.01" value={form.amount} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Payment method</label>
                        <select name="payment_method" value={form.payment_method} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2">
                            {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Payment date *</label>
                        <input name="payment_date" type="date" value={form.payment_date} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Note</label>
                        <input name="note" value={form.note} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2" placeholder="Optional" />
                    </div>
                    <div className="flex gap-2 pt-2">
                        <button type="submit" disabled={saving || (form.type === 'rent' && unpaidInvoices.length === 0)} className="rounded-sm bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
                            {saving ? 'Saving...' : 'Save payment'}
                        </button>
                        <button type="button" onClick={onClose} className="rounded-sm border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
