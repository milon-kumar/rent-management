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
    const [agreementModalOpen, setAgreementModalOpen] = useState(false);
    const [agreementTemplate, setAgreementTemplate] = useState('');

    useEffect(() => {
        api.get('/settings').then(({ data }) => setAgreementTemplate(data.agreement_template || ''));
    }, []);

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
                    <button type="button" onClick={() => setAgreementModalOpen(true)} className="rounded-sm border border-indigo-600 px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50">View Agreement</button>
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
                    <h2 className="font-semibold text-slate-900 mb-3 uppercase text-xs tracking-wider">Financial Summary</h2>
                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between"><dt className="text-slate-500">Advance Required</dt><dd className="font-medium text-slate-900">৳{Number(tenant.advance_required).toLocaleString()}</dd></div>
                        <div className="flex justify-between"><dt className="text-slate-500">Advance Paid</dt><dd className="text-emerald-600 font-medium">৳{Number(tenant.advance_paid ?? 0).toLocaleString()}</dd></div>
                        <div className="flex justify-between border-b border-slate-100 pb-2"><dt className="text-slate-500">Advance Due</dt><dd className="text-amber-600 font-bold">৳{Number(tenant.advance_due ?? 0).toLocaleString()}</dd></div>

                        <div className="pt-2 font-semibold text-slate-900 uppercase text-[10px] tracking-widest text-center">Dues Breakdown</div>
                        {tenant.financial_summary?.due_breakdown?.map(item => (
                            <div key={item.month} className="flex justify-between">
                                <dt className="text-slate-500">Due - {formatMonth(item.month)}</dt>
                                <dd className="text-red-500 font-medium">৳{Number(item.due).toLocaleString()}</dd>
                            </div>
                        ))}
                        <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-lg">
                            <dt className="text-slate-900">Total Due</dt>
                            <dd className="text-red-700">৳{Number(tenant.financial_summary?.total_due || 0).toLocaleString()}</dd>
                        </div>
                    </dl>
                </div>
                <div className="bg-white rounded-sm border border-slate-200 p-6">
                    <h2 className="font-semibold text-slate-900 mb-3 uppercase text-xs tracking-wider">Current Month Bill Details</h2>
                    {tenant.invoices && tenant.invoices[0] ? (
                        <dl className="space-y-1.5 text-sm">
                            <div className="flex justify-between"><span>Rent</span><span className="font-medium text-slate-700">৳{Number(tenant.invoices[0].rent_amount).toLocaleString()}</span></div>
                            <div className="flex justify-between"><span>Gas</span><span className="font-medium text-slate-700">৳{Number(tenant.invoices[0].gas).toLocaleString()}</span></div>
                            <div className="flex justify-between"><span>Water</span><span className="font-medium text-slate-700">৳{Number(tenant.invoices[0].water).toLocaleString()}</span></div>
                            {tenant.invoices[0].electricity > 0 && <div className="flex justify-between"><span>Electricity</span><span className="font-medium text-slate-700">৳{Number(tenant.invoices[0].electricity).toLocaleString()}</span></div>}
                            <div className="flex justify-between"><span>Internet</span><span className="font-medium text-slate-700">৳{Number(tenant.invoices[0].internet).toLocaleString()}</span></div>
                            {tenant.invoices[0].other > 0 && <div className="flex justify-between"><span>Other</span><span className="font-medium text-slate-700">৳{Number(tenant.invoices[0].other).toLocaleString()}</span></div>}
                            <div className="flex justify-between font-bold pt-2 border-t border-slate-200 text-base text-slate-900">
                                <span>Total Bill</span>
                                <span>৳{Number(tenant.invoices[0].total_amount).toLocaleString()}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 mt-1 uppercase">Bill Month: {formatMonth(tenant.invoices[0].month)}</div>
                        </dl>
                    ) : (
                        <p className="text-slate-400 text-center py-4">No active bill found.</p>
                    )}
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
                <h2 className="font-semibold text-slate-900 p-4 border-b border-slate-200">Payment history &amp; Math</h2>
                {tenant.payments?.length ? (
                    <div className="divide-y divide-slate-100">
                        {tenant.payments.map((p) => (
                            <div key={p.id} className="p-4 hover:bg-slate-50 flex justify-between items-start gap-4">
                                <div>
                                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter">{formatDate(p.payment_date)}</div>
                                    <div className="text-sm font-semibold text-indigo-600">{p.invoice ? formatMonth(p.invoice.month) : (p.type === 'advance' ? 'Advance Installment' : 'Other Payment')}</div>
                                    {p.math && (
                                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                            <span>৳{Number(p.math.total - p.math.paid_before).toLocaleString()}</span>
                                            <span>−</span>
                                            <span className="text-emerald-600">৳{Number(p.math.this_payment).toLocaleString()}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="text-right">
                                    <div className="text-base font-bold text-slate-900">৳{Number(p.amount).toLocaleString()}</div>
                                    {p.math && <div className="text-[10px] text-red-500 font-medium">Remaining: ৳{Number(p.math.remaining).toLocaleString()}</div>}
                                    <div className="text-[10px] text-slate-400 capitalize">{p.payment_method} • {p.type}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : <p className="p-4 text-slate-500 text-sm">No payments recorded.</p>}
            </div>
            <PaymentModal open={paymentModalOpen} tenantId={tenant.id} onSuccess={fetchTenant} onClose={() => setPaymentModalOpen(false)} />

            {/* Agreement Modal */}
            {agreementModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
                    <div className="bg-white rounded-md w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200">
                        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">A</div>
                                <div>
                                    <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Lease Agreement</h2>
                                    <p className="text-[10px] text-slate-500 font-medium">Digital Document Preview</p>
                                </div>
                            </div>
                            <button onClick={() => setAgreementModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <span className="text-2xl leading-none">&times;</span>
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto bg-slate-100 p-8 flex justify-center">
                            <div className="bg-white shadow-lg w-full max-w-[800px] p-16 min-h-[1000px] print:p-0 print:shadow-none print:w-full">
                                <style dangerouslySetInnerHTML={{
                                    __html: `
                                    @media print {
                                        body * { visibility: hidden; }
                                        .agreement-printable, .agreement-printable * { visibility: visible; }
                                        .agreement-printable { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 0 !important; }
                                    }
                                `}} />
                                <div
                                    className="agreement-printable prose prose-slate max-w-none prose-p:text-slate-700 prose-p:leading-relaxed prose-h1:text-slate-900 prose-h3:text-slate-800 prose-h3:mt-8 prose-h3:mb-4"
                                    dangerouslySetInnerHTML={{
                                        __html: (() => {
                                            const mockData = {
                                                '{{DATE}}': new Date(tenant.created_at).toLocaleDateString(),
                                                '{{OWNER_NAME}}': 'Mr. Hashim Ahmed', // Default owner name
                                                '{{BUILDING_NAME}}': tenant.building?.name || '—',
                                                '{{BUILDING_ADDRESS}}': tenant.building?.address || '—',
                                                '{{TENANT_NAME}}': tenant.name,
                                                '{{UNIT_NAME}}': tenant.unit?.name || '—',
                                                '{{START_DATE}}': formatDate(tenant.rent_start_date),
                                                '{{RENT_AMOUNT}}': Number(tenant.unit?.rent_amount || 0).toLocaleString(),
                                                '{{ADVANCE_AMOUNT}}': Number(tenant.advance_required || 0).toLocaleString()
                                            };
                                            let content = agreementTemplate;
                                            Object.keys(mockData).forEach(key => {
                                                content = content.replaceAll(key, mockData[key]);
                                            });
                                            return content;
                                        })()
                                    }}
                                />
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t border-slate-200 flex justify-between items-center bg-slate-50">
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Signed Document &copy; 2026 Rent Manage Pro</span>
                            <div className="flex gap-3">
                                <button onClick={() => window.print()} className="flex items-center gap-2 px-5 py-2 text-sm font-bold text-slate-700 border border-slate-300 rounded-sm bg-white hover:border-slate-400 transition-colors shadow-sm">
                                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2m-12 0v5h8v-5m-8 0h8" /></svg>
                                    Print Document
                                </button>
                                <button onClick={() => setAgreementModalOpen(false)} className="px-6 py-2 text-sm font-bold text-white bg-slate-800 rounded-sm hover:bg-slate-900 transition-colors shadow-md">
                                    Close Preview
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
