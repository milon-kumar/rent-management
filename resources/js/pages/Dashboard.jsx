import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { formatDate, formatMonth } from '../utils/format';

export function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/dashboard').then(({ data }) => { setData(data); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
            </div>
        );
    }

    const cards = [
        { label: 'Buildings', value: data?.total_buildings ?? 0, color: 'bg-slate-100 text-slate-800' },
        { label: 'Units', value: data?.total_units ?? 0, color: 'bg-indigo-100 text-indigo-800' },
        { label: 'Rented', value: data?.rented_units ?? 0, color: 'bg-emerald-100 text-emerald-800' },
        { label: 'Available', value: data?.available_units ?? 0, color: 'bg-amber-100 text-amber-800' },
        { label: 'Rent this month', value: data?.rent_this_month != null ? `৳${Number(data.rent_this_month).toLocaleString()}` : '—', color: 'bg-sky-100 text-sky-800' },
        { label: 'Collected', value: data?.collected_this_month != null ? `৳${Number(data.collected_this_month).toLocaleString()}` : '—', color: 'bg-emerald-100 text-emerald-800' },
        { label: 'Outstanding', value: data?.total_outstanding != null ? `৳${Number(data.total_outstanding).toLocaleString()}` : '—', color: 'bg-red-100 text-red-800' },
        { label: 'Advance due', value: data?.total_advance_due != null ? `৳${Number(data.total_advance_due).toLocaleString()}` : '—', color: 'bg-amber-100 text-amber-800' },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {cards.map(({ label, value, color }) => (
                    <div key={label} className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm`}>
                        <p className="text-sm text-slate-600">{label}</p>
                        <p className={`mt-1 text-lg font-semibold ${color.replace('bg-', 'text-').split(' ')[1] || 'text-slate-900'}`}>{value}</p>
                    </div>
                ))}
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                    <h2 className="font-semibold text-slate-900 mb-3">Defaulters</h2>
                    {data?.defaulters?.length ? (
                        <ul className="space-y-2">
                            {data.defaulters.slice(0, 8).map((d) => (
                                <li key={d.id} className="flex justify-between text-sm">
                                    <Link to={`/tenants/${d.id}`} className="text-indigo-600 hover:underline">{d.name}</Link>
                                    <span className="text-red-600 font-medium">৳{Number(d.outstanding).toLocaleString()}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-slate-500 text-sm">No defaulters</p>
                    )}
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                    <h2 className="font-semibold text-slate-900 mb-3">Recent payments</h2>
                    {data?.recent_payments?.length ? (
                        <ul className="space-y-2">
                            {data.recent_payments.map((p) => (
                                <li key={p.id} className="flex justify-between text-sm">
                                    <span>{formatDate(p.payment_date)} · {p.tenant?.name} — {p.invoice?.month ? formatMonth(p.invoice.month) : p.type}</span>
                                    <span className="font-medium">৳{Number(p.amount).toLocaleString()}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-slate-500 text-sm">No recent payments</p>
                    )}
                </div>
            </div>
        </div>
    );
}
