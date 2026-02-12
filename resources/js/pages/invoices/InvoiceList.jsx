import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { formatMonth } from '../../utils/format';

export function InvoiceList() {
    const [invoices, setInvoices] = useState({ data: [] });
    const [loading, setLoading] = useState(true);
    const [deleteId, setDeleteId] = useState(null);

    const fetchInvoices = () => {
        api.get('/invoices').then(({ data }) => { setInvoices(data); setLoading(false); }).catch(() => setLoading(false));
    };
    useEffect(() => { setLoading(true); fetchInvoices(); }, []);

    const handleDelete = async (id) => {
        try {
            await api.delete('/invoices/' + id);
            setDeleteId(null);
            fetchInvoices();
        } catch (e) {
            setDeleteId(null);
        }
    };

    const statusClass = (s) => {
        if (s === 'paid') return 'bg-emerald-100 text-emerald-800';
        if (s === 'partial') return 'bg-amber-100 text-amber-800';
        return 'bg-red-100 text-red-800';
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1 className="text-2xl font-bold text-slate-900">Invoices</h1>
                <Link
                    to="/invoices/generate"
                    className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                    Generate Invoice
                </Link>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-slate-500">Loading…</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Month</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Tenant</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Total</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Due</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {invoices.data?.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 text-sm font-medium text-slate-900">{formatMonth(inv.month)}</td>
                                        <td className="px-4 py-3 text-sm text-slate-600">{inv.tenant?.name}</td>
                                        <td className="px-4 py-3 text-sm text-slate-600">৳{Number(inv.total_amount).toLocaleString()}</td>
                                        <td className="px-4 py-3 text-sm font-medium text-red-600">৳{Number(inv.due ?? 0).toLocaleString()}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusClass(inv.status)}`}>{inv.status}</span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Link to={'/invoices/' + inv.id} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mr-3">View</Link>
                                            <Link to={'/invoices/' + inv.id + '/edit'} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mr-3">Edit</Link>
                                            <button type="button" onClick={() => setDeleteId(inv.id)} className="text-red-600 hover:text-red-800 text-sm font-medium">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {!loading && (!invoices.data || invoices.data.length === 0) && (
                    <p className="p-6 text-center text-slate-500">No invoices found.</p>
                )}
            </div>
            <ConfirmDialog open={!!deleteId} title="Delete invoice?" message="This cannot be undone." confirmLabel="Delete" onConfirm={() => handleDelete(deleteId)} onCancel={() => setDeleteId(null)} />
        </div>
    );
}
