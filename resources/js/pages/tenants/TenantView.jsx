import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { formatDate, formatMonth } from '../../utils/format';
import { PaymentModal } from '../../components/forms/PaymentModal';

export function TenantView() {
    const { id } = useParams();
    const [tenant, setTenant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);

    const fetchTenant = () => {
        api.get('/tenants/' + id).then(({ data }) => { setTenant(data); setLoading(false); }).catch(() => setLoading(false));
    };
    useEffect(() => { setLoading(true); fetchTenant(); }, [id]);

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
                <div className="flex gap-2">
                    <button type="button" onClick={() => setPaymentModalOpen(true)} className="rounded-sm bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">Add payment</button>
                    <Link to={'/tenants/' + id + '/edit'} className="rounded-sm bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Edit</Link>
                </div>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-sm border border-slate-200 p-6">
                    <h2 className="font-semibold text-slate-900 mb-3">Details</h2>
                    <dl className="space-y-2 text-sm">
                        <div><dt className="text-slate-500">Building / Unit</dt><dd className="font-medium">{tenant.building?.name} / {tenant.unit?.name}</dd></div>
                        <div><dt className="text-slate-500">NID / Passport</dt><dd>{tenant.nid_number || '—'}</dd></div>
                        <div><dt className="text-slate-500">Phone 1</dt><dd>{tenant.phone1 ? <a href={'tel:' + tenant.phone1} className="text-indigo-600">{tenant.phone1}</a> : '—'}</dd></div>
                        <div><dt className="text-slate-500">Phone 2</dt><dd>{tenant.phone2 ? <a href={'tel:' + tenant.phone2} className="text-indigo-600">{tenant.phone2}</a> : '—'}</dd></div>
                        <div><dt className="text-slate-500">Family members</dt><dd>{tenant.family_members ?? '—'}</dd></div>
                        <div><dt className="text-slate-500">Profession</dt><dd>{tenant.profession || '—'}</dd></div>
                        <div><dt className="text-slate-500">Work location</dt><dd>{tenant.work_location || '—'}</dd></div>
                        <div><dt className="text-slate-500">Rent start</dt><dd>{formatDate(tenant.rent_start_date)}</dd></div>
                        <div><dt className="text-slate-500">Agreement</dt><dd>{formatDate(tenant.agreement_start)} to {formatDate(tenant.agreement_end)}</dd></div>
                        <div><dt className="text-slate-500">Role</dt><dd className="capitalize">{(tenant.relation_status || '').replace('_', ' ')}</dd></div>
                        <div><dt className="text-slate-500">Status</dt><dd><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${tenant.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}`}>{tenant.status}</span></dd></div>
                    </dl>
                    {tenant.nid_image && <p className="mt-3 text-sm"><a href={'/storage/' + tenant.nid_image} target="_blank" rel="noopener noreferrer" className="text-indigo-600">View NID image</a></p>}
                </div>
                <div className="bg-white rounded-sm border border-slate-200 p-6">
                    <h2 className="font-semibold text-slate-900 mb-3">Financial</h2>
                    <dl className="space-y-2 text-sm">
                        <div><dt className="text-slate-500">Advance required</dt><dd>৳{Number(tenant.advance_required).toLocaleString()}</dd></div>
                        <div><dt className="text-slate-500">Advance paid</dt><dd className="text-emerald-600">৳{Number(tenant.advance_paid ?? 0).toLocaleString()}</dd></div>
                        <div><dt className="text-slate-500">Advance due</dt><dd className="text-amber-600 font-medium">৳{Number(tenant.advance_due ?? 0).toLocaleString()}</dd></div>
                        <div><dt className="text-slate-500">Total outstanding</dt><dd className="text-red-600 font-medium">৳{Number(tenant.total_outstanding ?? 0).toLocaleString()}</dd></div>
                    </dl>
                </div>
            </div>
            <div className="bg-slate-50 rounded-sm border border-slate-200 p-4">
                <details className="group">
                    <summary className="cursor-pointer text-sm font-medium text-slate-700 list-none flex items-center gap-2">
                        <span className="group-open:rotate-90 transition-transform">▶</span>
                        How advance &amp; monthly billing work
                    </summary>
                    <div className="mt-3 text-sm text-slate-600 space-y-2 pl-5">
                        <p><strong>Advance</strong> is separate from monthly rent. The tenant can pay it in <strong>several installments</strong>. Record each payment as type &quot;Advance&quot;. Advance due = Advance required − total advance paid.</p>
                        <p><strong>Monthly bill</strong>: Each month has one invoice. The tenant can pay that month&apos;s bill in <strong>several installments</strong>. Add payments with type &quot;Rent&quot; and choose the month (invoice). Paid = sum of rent payments for that invoice; Due = Total − Paid. <strong>Total outstanding</strong> = sum of all invoices − sum of all rent payments (across all months).</p>
                    </div>
                </details>
            </div>
            {tenant.note && <div className="bg-white rounded-sm border border-slate-200 p-6"><h2 className="font-semibold text-slate-900 mb-2">Note</h2><p className="text-sm text-slate-600">{tenant.note}</p></div>}
            <div className="bg-white rounded-sm border border-slate-200 overflow-hidden">
                <h2 className="font-semibold text-slate-900 p-4 border-b border-slate-200">Monthly bills (invoice history)</h2>
                <p className="px-4 pt-2 text-xs text-slate-500">Each row is one month. Paid = amount already paid for that month; Due = remaining for that month.</p>
                {tenant.invoices?.length ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Month</th>
                                    <th className="px-4 py-2 text-right text-xs font-medium text-slate-500">Total</th>
                                    <th className="px-4 py-2 text-right text-xs font-medium text-slate-500">Paid</th>
                                    <th className="px-4 py-2 text-right text-xs font-medium text-slate-500">Due</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Status</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {tenant.invoices.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-2 text-sm font-medium">{formatMonth(inv.month)}</td>
                                        <td className="px-4 py-2 text-sm text-right">৳{Number(inv.total_amount).toLocaleString()}</td>
                                        <td className="px-4 py-2 text-sm text-right text-emerald-600">৳{Number(inv.paid ?? 0).toLocaleString()}</td>
                                        <td className="px-4 py-2 text-sm text-right text-red-600 font-medium">৳{Number(inv.due ?? 0).toLocaleString()}</td>
                                        <td className="px-4 py-2"><span className={`px-2 py-0.5 rounded-full text-xs capitalize ${inv.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : inv.status === 'partial' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>{inv.status}</span></td>
                                        <td className="px-4 py-2"><Link to={'/invoices/' + inv.id} className="text-indigo-600 hover:underline text-sm">View</Link></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : <p className="p-4 text-slate-500 text-sm">No invoices.</p>}
            </div>
            <div className="bg-white rounded-sm border border-slate-200 overflow-hidden">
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
            <PaymentModal open={paymentModalOpen} tenantId={tenant.id} onSuccess={fetchTenant} onClose={() => setPaymentModalOpen(false)} />
        </div>
    );
}
