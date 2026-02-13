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
    const [tenantIdFilter, setTenantIdFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [deleteId, setDeleteId] = useState(null);

    useEffect(() => { api.get('/tenants?per_page=100').then(({ data }) => setTenants(data.data || [])).catch(() => { }); }, []);
    const fetchInvoices = () => {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (search) params.set('search', search);
        if (tenantIdFilter) params.set('tenant_id', tenantIdFilter);
        if (statusFilter) params.set('status', statusFilter);
        api.get('/invoices?' + params).then(({ data }) => { setInvoices(data); setLoading(false); }).catch(() => setLoading(false));
    };
    useEffect(() => { setLoading(true); fetchInvoices(); }, [search, tenantIdFilter, statusFilter]);
    const [downloading, setDownloading] = useState(null);

    const handleDownloadPdf = async (tenantId, tenantName) => {
        setDownloading(tenantId);
        try {
            const response = await api.get(`/invoices/tenant/${tenantId}/pdf`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Invoice_${tenantName}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('PDF download failed', error);
        } finally {
            setDownloading(null);
        }
    };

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
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Tenant</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Total</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Paid</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Due</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {invoices.data?.map((t) => (
                                    <tr key={t.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-3">
                                            <div className="text-sm font-medium text-slate-900">{t.name}</div>
                                            <div className="text-xs text-slate-500">{t.unit?.name} · {t.building?.name}</div>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-slate-600 font-medium">৳{Number(t.total_invoiced).toLocaleString()}</td>
                                        <td className="px-4 py-3 text-sm text-emerald-600 font-medium">৳{Number(t.total_paid).toLocaleString()}</td>
                                        <td className="px-4 py-3 text-sm">
                                            <div className="font-bold text-red-600">৳{Number(t.due ?? 0).toLocaleString()}</div>
                                            <div className="mt-1 flex flex-wrap gap-1">
                                                {t.financial_summary?.advance_due > 0 && (
                                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-100">
                                                        Adv: ৳{Number(t.financial_summary.advance_due).toLocaleString()}
                                                    </span>
                                                )}
                                                {t.financial_summary?.due_breakdown?.map(item => (
                                                    <span key={item.month} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-red-50 text-red-700 border border-red-100">
                                                        {formatMonth(item.month)}: ৳{Number(item.due).toLocaleString()}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusClass(t.status)}`}>{t.status}</span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Link to={'/tenants/' + t.id} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mr-3">View Details</Link>
                                            <button
                                                onClick={() => handleDownloadPdf(t.id, t.name)}
                                                disabled={downloading === t.id}
                                                className="text-emerald-600 hover:text-emerald-800 text-sm font-medium disabled:opacity-50"
                                            >
                                                {downloading === t.id ? 'Generating...' : 'PDF'}
                                            </button>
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
