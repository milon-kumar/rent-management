import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { formatMonth } from '../../utils/format';

export function InvoiceList() {
    const [invoices, setInvoices] = useState({ data: [] });
    const [tenants, setTenants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [monthFilter, setMonthFilter] = useState('');
    const [tenantIdFilter, setTenantIdFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [deleteId, setDeleteId] = useState(null);

    useEffect(() => { api.get('/tenants?per_page=100').then(({ data }) => setTenants(data.data || [])).catch(() => {}); }, []);
    const fetchInvoices = () => {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (monthFilter) params.set('month', monthFilter);
        if (tenantIdFilter) params.set('tenant_id', tenantIdFilter);
        if (statusFilter) params.set('status', statusFilter);
        api.get('/invoices?' + params).then(({ data }) => { setInvoices(data); setLoading(false); }).catch(() => setLoading(false));
    };
    useEffect(() => { setLoading(true); fetchInvoices(); }, [search, monthFilter, tenantIdFilter, statusFilter]);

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
            <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h1 className="text-2xl font-bold text-slate-900">Invoices</h1>
                    <Link to="/invoices/generate" className="inline-flex items-center justify-center rounded-sm bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Generate Invoice</Link>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <input type="search" placeholder="Search tenant..." value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-sm border border-slate-300 px-3 py-2 w-full sm:w-44" />
                    <input type="month" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className="rounded-sm border border-slate-300 px-3 py-2 w-full sm:w-40" />
                    <select value={tenantIdFilter} onChange={(e) => setTenantIdFilter(e.target.value)} className="rounded-sm border border-slate-300 px-3 py-2 w-full sm:w-48">
                        <option value="">All tenants</option>
                        {tenants.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-sm border border-slate-300 px-3 py-2 w-full sm:w-36">
                        <option value="">All status</option>
                        <option value="paid">Paid</option>
                        <option value="partial">Partial</option>
                        <option value="unpaid">Unpaid</option>
                    </select>
                </div>
            </div>
            <div className="bg-white rounded-sm border border-slate-200 overflow-hidden">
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
