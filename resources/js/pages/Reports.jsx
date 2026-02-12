import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { formatDate } from '../utils/format';

export function Reports() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [from, setFrom] = useState(new Date().toISOString().slice(0, 7) + '-01');
    const [to, setTo] = useState(new Date().toISOString().slice(0, 10));

    useEffect(() => {
        const params = new URLSearchParams({ date_from: from, date_to: to });
        api.get('/reports?' + params).then(({ data }) => { setData(data); setLoading(false); }).catch(() => setLoading(false));
    }, [from, to]);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
            <p className="text-slate-600 text-sm">Period: {formatDate(from)} to {formatDate(to)}</p>
            <div className="flex flex-wrap gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">From</label>
                    <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">To</label>
                    <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2" />
                </div>
            </div>
            {loading ? (
                <div className="p-8 text-center text-slate-500">Loading…</div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                        <p className="text-sm text-slate-600">Total collected</p>
                        <p className="text-xl font-semibold text-emerald-600">৳{Number(data?.total_collected ?? 0).toLocaleString()}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                        <p className="text-sm text-slate-600">Total due</p>
                        <p className="text-xl font-semibold text-red-600">৳{Number(data?.total_due ?? 0).toLocaleString()}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                        <p className="text-sm text-slate-600">Advance due</p>
                        <p className="text-xl font-semibold text-amber-600">৳{Number(data?.advance_due ?? 0).toLocaleString()}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
