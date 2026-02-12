import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { formatDate, formatMonth } from '../../utils/format';

export function TenantView() {
    const { id } = useParams();
    const [tenant, setTenant] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/tenants/' + id).then(({ data }) => { setTenant(data); setLoading(false); }).catch(() => setLoading(false));
    }, [id]);

    if (loading) return <div className="p-8 text-center text-slate-500">Loading...</div>;
    if (!tenant) return <div className="p-8 text-center text-slate-500">Tenant not found.</div>;

    return (
        <div className="space-y-6 max-w-4xl">
            <div className="flex items-center gap-2">
                <Link to="/tenants" className="text-slate-600 hover:text-slate-900">Tenants</Link>
                <span className="text-slate-400">/</span>
                <span className="font-medium text-slate-900">{tenant.name}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold text-slate-900">{tenant.name}</h1>
                <Link to={'/tenants/' + id + '/edit'} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Edit</Link>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6">
                    <h2 className="font-semibold text-slate-900 mb-3">Details</h2>
                    <dl className="space-y-2 text-sm">
                        <div><dt className="text-slate-500">Building / Unit</dt><dd className="font-medium">{tenant.building?.name} / {tenant.unit?.name}</dd></div>
                        <div><dt className="text-slate-500">Profession</dt><dd>{tenant.profession || '—'}</dd></div>
                        <div><dt className="text-slate-500">Rent start</dt><dd>{formatDate(tenant.rent_start_date)}</dd></div>
                        <div><dt className="text-slate-500">Agreement</dt><dd>{formatDate(tenant.agreement_start)} to {formatDate(tenant.agreement_end)}</dd></div>
                        <div><dt className="text-slate-500">Status</dt><dd><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${tenant.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}`}>{tenant.status}</span></dd></div>
                    </dl>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-6">
                    <h2 className="font-semibold text-slate-900 mb-3">Financial</h2>
                    <dl className="space-y-2 text-sm">
                        <div><dt className="text-slate-500">Advance required</dt><dd>৳{Number(tenant.advance_required).toLocaleString()}</dd></div>
                        <div><dt className="text-slate-500">Advance paid</dt><dd className="text-emerald-600">৳{Number(tenant.advance_paid ?? 0).toLocaleString()}</dd></div>
                        <div><dt className="text-slate-500">Advance due</dt><dd className="text-amber-600 font-medium">৳{Number(tenant.advance_due ?? 0).toLocaleString()}</dd></div>
                        <div><dt className="text-slate-500">Total outstanding</dt><dd className="text-red-600 font-medium">৳{Number(tenant.total_outstanding ?? 0).toLocaleString()}</dd></div>
                    </dl>
                </div>
            </div>
            {tenant.note && <div className="bg-white rounded-xl border border-slate-200 p-6"><h2 className="font-semibold text-slate-900 mb-2">Note</h2><p className="text-sm text-slate-600">{tenant.note}</p></div>}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <h2 className="font-semibold text-slate-900 p-4 border-b border-slate-200">Invoice history</h2>
                {tenant.invoices?.length ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50"><tr><th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Month</th><th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Total</th><th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Status</th></tr></thead>
                            <tbody className="divide-y divide-slate-200">
                                {tenant.invoices.map((inv) => (
                                    <tr key={inv.id}><td className="px-4 py-2 text-sm">{formatMonth(inv.month)}</td><td className="px-4 py-2 text-sm">৳{Number(inv.total_amount).toLocaleString()}</td><td className="px-4 py-2"><span className={`px-2 py-0.5 rounded-full text-xs capitalize ${inv.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : inv.status === 'partial' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>{inv.status}</span></td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : <p className="p-4 text-slate-500 text-sm">No invoices.</p>}
            </div>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <h2 className="font-semibold text-slate-900 p-4 border-b border-slate-200">Payment history</h2>
                {tenant.payments?.length ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50"><tr><th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Date</th><th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Type</th><th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Amount</th><th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Method</th></tr></thead>
                            <tbody className="divide-y divide-slate-200">
                                {tenant.payments.map((p) => (
                                    <tr key={p.id}><td className="px-4 py-2 text-sm">{formatDate(p.payment_date)}</td><td className="px-4 py-2 text-sm capitalize">{p.type}</td><td className="px-4 py-2 text-sm font-medium">৳{Number(p.amount).toLocaleString()}</td><td className="px-4 py-2 text-sm">{p.payment_method}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : <p className="p-4 text-slate-500 text-sm">No payments.</p>}
            </div>
        </div>
    );
}
