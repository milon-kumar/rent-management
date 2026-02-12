import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../services/api';
import { formatDate, formatMonth } from '../../utils/format';
import { PaymentModal } from '../../components/forms/PaymentModal';

export function InvoiceDetail() {
    const { id } = useParams();
    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);

    const fetchInvoice = () => {
        api.get('/invoices/' + id).then(({ data }) => { setInvoice(data); setLoading(false); }).catch(() => setLoading(false));
    };
    useEffect(() => { setLoading(true); fetchInvoice(); }, [id]);

    if (loading) return <div className="p-8 text-center text-slate-500">Loading...</div>;
    if (!invoice) return <div className="p-8 text-center text-slate-500">Invoice not found.</div>;

    const statusClass = invoice.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : invoice.status === 'partial' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800';

    return (
        <div className="space-y-6 max-w-4xl">
            <div className="flex items-center gap-2">
                <Link to="/invoices" className="text-slate-600 hover:text-slate-900">Invoices</Link>
                <span className="text-slate-400">/</span>
                <span className="font-medium text-slate-900">{formatMonth(invoice.month)} – {invoice.tenant?.name}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold text-slate-900">Invoice #{invoice.id} – {formatMonth(invoice.month)}</h1>
                <div className="flex gap-2">
                    {(invoice.due ?? 0) > 0 && (
                        <button type="button" onClick={() => setPaymentModalOpen(true)} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">Add payment</button>
                    )}
                    <Link to={'/invoices/' + id + '/edit'} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Edit</Link>
                </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h2 className="font-semibold text-slate-900 mb-3">Bill breakdown</h2>
                <dl className="space-y-2 text-sm">
                    <div className="flex justify-between"><dt className="text-slate-600">Rent</dt><dd>৳{Number(invoice.rent_amount).toLocaleString()}</dd></div>
                    <div className="flex justify-between"><dt className="text-slate-600">Gas</dt><dd>৳{Number(invoice.gas).toLocaleString()}</dd></div>
                    <div className="flex justify-between"><dt className="text-slate-600">Water</dt><dd>৳{Number(invoice.water).toLocaleString()}</dd></div>
                    <div className="flex justify-between"><dt className="text-slate-600">Electricity</dt><dd>৳{Number(invoice.electricity).toLocaleString()}</dd></div>
                    <div className="flex justify-between"><dt className="text-slate-600">Internet</dt><dd>৳{Number(invoice.internet).toLocaleString()}</dd></div>
                    <div className="flex justify-between"><dt className="text-slate-600">Other</dt><dd>৳{Number(invoice.other).toLocaleString()}</dd></div>
                    <div className="flex justify-between font-semibold pt-2 border-t border-slate-200"><dt>Total</dt><dd>৳{Number(invoice.total_amount).toLocaleString()}</dd></div>
                </dl>
                <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap gap-4">
                    <span className="text-slate-600">Current due: <strong className="text-red-600">৳{Number(invoice.due ?? 0).toLocaleString()}</strong></span>
                    <span className="text-slate-600">Tenant outstanding: <strong className="text-red-600">৳{Number(invoice.total_outstanding ?? 0).toLocaleString()}</strong></span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusClass}`}>{invoice.status}</span>
                </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <h2 className="font-semibold text-slate-900 p-4 border-b border-slate-200">Payments</h2>
                {invoice.payments?.length ? (
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50"><tr><th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Date</th><th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Type</th><th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Amount</th><th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Method</th></tr></thead>
                        <tbody className="divide-y divide-slate-200">
                            {invoice.payments.map((p) => (
                                <tr key={p.id}><td className="px-4 py-2 text-sm">{formatDate(p.payment_date)}</td><td className="px-4 py-2 text-sm capitalize">{p.type}</td><td className="px-4 py-2 text-sm font-medium">৳{Number(p.amount).toLocaleString()}</td><td className="px-4 py-2 text-sm">{p.payment_method}</td></tr>
                            ))}
                        </tbody>
                    </table>
                ) : <p className="p-4 text-slate-500 text-sm">No payments for this invoice.</p>}
            </div>
            <PaymentModal open={paymentModalOpen} tenantId={invoice.tenant_id} invoiceId={invoice.id} type="rent" onSuccess={fetchInvoice} onClose={() => setPaymentModalOpen(false)} />
        </div>
    );
}
