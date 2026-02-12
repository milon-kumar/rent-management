import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';

export function InvoiceGenerate() {
    const navigate = useNavigate();
    const [buildings, setBuildings] = useState([]);
    const [tenants, setTenants] = useState([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
    const [buildingId, setBuildingId] = useState('');
    const [tenantIds, setTenantIds] = useState([]);

    useEffect(() => {
        api.get('/buildings?per_page=100').then(({ data }) => setBuildings(data.data || []));
    }, []);
    useEffect(() => {
        const params = new URLSearchParams({ per_page: 500 });
        if (buildingId) params.set('building_id', buildingId);
        api.get('/tenants?' + params).then(({ data }) => setTenants(data.data || []));
    }, [buildingId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setSaving(true);
        try {
            const payload = { month };
            if (buildingId) payload.building_id = Number(buildingId);
            if (tenantIds.length) payload.tenant_ids = tenantIds.map(Number);
            const { data } = await api.post('/invoices/generate', payload);
            setMessage(`Created ${data.created} invoice(s). Skipped ${data.skipped} (already exist).`);
            if (data.created > 0) setTimeout(() => navigate('/invoices'), 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to generate.');
        } finally {
            setSaving(false);
        }
    };

    const toggleTenant = (id) => {
        setTenantIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };
    const activeTenants = tenants.filter((t) => t.status === 'active');

    return (
        <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-2">
                <Link to="/invoices" className="text-slate-600 hover:text-slate-900">Invoices</Link>
                <span className="text-slate-400">/</span>
                <span className="font-medium text-slate-900">Generate</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Generate Invoices</h1>
            <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
                {message && <div className="p-3 rounded-lg bg-emerald-50 text-emerald-700 text-sm">{message}</div>}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Month *</label>
                    <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} required className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Building (optional)</label>
                    <select value={buildingId} onChange={(e) => setBuildingId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                        <option value="">All buildings</option>
                        {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Tenants (optional – leave empty for all active)</label>
                    <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg p-2 space-y-1">
                        {activeTenants.length === 0 ? (
                            <p className="text-slate-500 text-sm">No active tenants. Add a building filter or create tenants.</p>
                        ) : (
                            activeTenants.map((t) => (
                                <label key={t.id} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                    <input type="checkbox" checked={tenantIds.includes(t.id)} onChange={() => toggleTenant(t.id)} className="rounded border-slate-300" />
                                    <span className="text-sm">{t.name} – {t.building?.name} / {t.unit?.name}</span>
                                </label>
                            ))
                        )}
                    </div>
                </div>
                <div className="flex gap-2 pt-2">
                    <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
                        {saving ? 'Generating...' : 'Generate'}
                    </button>
                    <Link to="/invoices" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</Link>
                </div>
            </form>
        </div>
    );
}
