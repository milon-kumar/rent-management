import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

export function TenantList() {
    const [tenants, setTenants] = useState({ data: [] });
    const [loading, setLoading] = useState(true);
    const [deleteId, setDeleteId] = useState(null);

    const fetchTenants = () => {
        api.get('/tenants').then(({ data }) => { setTenants(data); setLoading(false); }).catch(() => setLoading(false));
    };
    useEffect(() => { setLoading(true); fetchTenants(); }, []);

    const handleDelete = async (id) => {
        try {
            await api.delete('/tenants/' + id);
            setDeleteId(null);
            fetchTenants();
        } catch (e) {
            setDeleteId(null);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1 className="text-2xl font-bold text-slate-900">Tenants</h1>
                <Link
                    to="/tenants/new"
                    className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                    Add Tenant
                </Link>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-slate-500">Loading…</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Building / Unit</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Outstanding</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {tenants.data?.map((t) => (
                                    <tr key={t.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 text-sm font-medium text-slate-900">{t.name}</td>
                                        <td className="px-4 py-3 text-sm text-slate-600">{t.building?.name} / {t.unit?.name}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${t.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}`}>{t.status}</span>
                                        </td>
                                        <td className="px-4 py-3 text-sm font-medium text-red-600">৳{Number(t.total_outstanding ?? 0).toLocaleString()}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Link to={'/tenants/' + t.id} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mr-3">View</Link>
                                            <Link to={'/tenants/' + t.id + '/edit'} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mr-3">Edit</Link>
                                            <button type="button" onClick={() => setDeleteId(t.id)} className="text-red-600 hover:text-red-800 text-sm font-medium">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {!loading && (!tenants.data || tenants.data.length === 0) && (
                    <p className="p-6 text-center text-slate-500">No tenants found.</p>
                )}
            </div>
            <ConfirmDialog open={!!deleteId} title="Delete tenant?" message="This cannot be undone." confirmLabel="Delete" onConfirm={() => handleDelete(deleteId)} onCancel={() => setDeleteId(null)} />
        </div>
    );
}
