import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { formatDate } from '../utils/format';
import { PaymentModal } from '../components/forms/PaymentModal';

export function Collections() {
    const [data, setData] = useState({ data: [], summary: {} });
    const [buildings, setBuildings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [buildingId, setBuildingId] = useState('');
    const [search, setSearch] = useState('');
    const [paymentModal, setPaymentModal] = useState({ open: false, tenantId: null });

    const fetchCollections = () => {
        const params = {};
        if (buildingId) params.building_id = buildingId;
        if (search) params.search = search;
        api.get('/collections', { params })
            .then(({ data: res }) => { setData(res); setLoading(false); })
            .catch(() => setLoading(false));
    };

    useEffect(() => {
        api.get('/buildings?per_page=100').then(({ data }) => setBuildings(data.data ?? [])).catch(() => {});
    }, []);

    useEffect(() => {
        setLoading(true);
        fetchCollections();
    }, [buildingId, search]);

    const summary = data.summary || {};
    const rows = data.data || [];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Collect payment</h1>
                    <p className="mt-1 text-sm text-slate-600">See who owes money. Click &quot;Collect&quot; to record advance or rent.</p>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
                <input type="search" placeholder="Search tenant, phone, NID..." value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 w-full sm:w-56" />
                <label className="flex items-center gap-2 text-sm text-slate-700">
                    <span>Building</span>
                    <select value={buildingId} onChange={(e) => setBuildingId(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
                        <option value="">All</option>
                        {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                </label>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-sm text-slate-600">Tenants with due</p>
                    <p className="mt-1 text-xl font-bold text-slate-900">{summary.total_tenants_with_due ?? 0}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-sm text-slate-600">Advance due</p>
                    <p className="mt-1 text-xl font-bold text-amber-700">৳{Number(summary.total_advance_due ?? 0).toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-sm text-slate-600">Rent outstanding</p>
                    <p className="mt-1 text-xl font-bold text-red-600">৳{Number(summary.total_rent_outstanding ?? 0).toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-sm text-slate-600">Grand total due</p>
                    <p className="mt-1 text-xl font-bold text-slate-900">৳{Number(summary.grand_total_due ?? 0).toLocaleString()}</p>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <h2 className="font-semibold text-slate-900 p-4 border-b border-slate-200">Who to collect from</h2>
                {loading ? (
                    <div className="p-8 text-center text-slate-500">Loading…</div>
                ) : rows.length === 0 ? (
                    <p className="p-6 text-slate-500 text-sm">No tenants with dues. When a tenant has advance due or unpaid/partial rent, they will appear here.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Tenant</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Building / Unit</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Advance due</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Rent outstanding</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Total due</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Last payment</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Collect</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {rows.map((row) => (
                                    <tr key={row.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-3">
                                            <Link to={`/tenants/${row.id}`} className="text-sm font-medium text-indigo-600 hover:underline">{row.name}</Link>
                                            {row.status && row.status !== 'active' && (
                                                <span className="ml-2 px-2 py-0.5 rounded text-xs bg-slate-200 text-slate-700">{row.status}</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-slate-600">{row.building?.name ?? '—'} / {row.unit?.name ?? '—'}</td>
                                        <td className="px-4 py-3 text-sm text-right text-amber-700">৳{Number(row.advance_due ?? 0).toLocaleString()}</td>
                                        <td className="px-4 py-3 text-sm text-right text-red-600">৳{Number(row.total_outstanding ?? 0).toLocaleString()}</td>
                                        <td className="px-4 py-3 text-sm text-right font-semibold text-slate-900">৳{Number(row.total_due ?? 0).toLocaleString()}</td>
                                        <td className="px-4 py-3 text-sm text-slate-600">{row.last_payment_date ? formatDate(row.last_payment_date) : '—'}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Link to={`/tenants/${row.id}`} className="text-indigo-600 hover:underline text-sm mr-3">View</Link>
                                            <button type="button" onClick={() => setPaymentModal({ open: true, tenantId: row.id })} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700">Collect</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <PaymentModal
                open={paymentModal.open}
                tenantId={paymentModal.tenantId}
                onSuccess={() => { setPaymentModal({ open: false, tenantId: null }); fetchCollections(); }}
                onClose={() => setPaymentModal({ open: false, tenantId: null })}
            />
        </div>
    );
}
