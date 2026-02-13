import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

export function TenantList() {
    const [tenants, setTenants] = useState({ data: [] });
    const [buildings, setBuildings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [buildingId, setBuildingId] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [relationFilter, setRelationFilter] = useState('');
    const [deleteId, setDeleteId] = useState(null);

    useEffect(() => { api.get('/buildings?per_page=100').then(({ data }) => setBuildings(data.data || [])).catch(() => { }); }, []);
    const fetchTenants = () => {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (buildingId) params.set('building_id', buildingId);
        if (statusFilter) params.set('status', statusFilter);
        if (relationFilter) params.set('relation_status', relationFilter);
        api.get('/tenants?' + params).then(({ data }) => { setTenants(data); setLoading(false); }).catch(() => setLoading(false));
    };
    useEffect(() => { setLoading(true); fetchTenants(); }, [search, buildingId, statusFilter, relationFilter]);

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
            <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h1 className="text-2xl font-bold text-slate-900">Tenants</h1>
                    <div className="flex gap-2">
                        <Link to="/collections" className="inline-flex items-center justify-center rounded-sm bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">Collect payment</Link>
                        <Link to="/tenants/new" className="inline-flex items-center justify-center rounded-sm bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Add Tenant</Link>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <input type="search" placeholder="Search name, phone, NID..." value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-sm border border-slate-300 px-3 py-2 w-full sm:w-52" />
                    <select value={buildingId} onChange={(e) => setBuildingId(e.target.value)} className="rounded-sm border border-slate-300 px-3 py-2 w-full sm:w-40">
                        <option value="">All buildings</option>
                        {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-sm border border-slate-300 px-3 py-2 w-full sm:w-32">
                        <option value="">All status</option>
                        <option value="active">Active</option>
                        <option value="left">Left</option>
                        <option value="notice">Notice</option>
                        <option value="blacklisted">Blacklisted</option>
                    </select>
                    <select value={relationFilter} onChange={(e) => setRelationFilter(e.target.value)} className="rounded-sm border border-slate-300 px-3 py-2 w-full sm:w-40">
                        <option value="">All roles</option>
                        <option value="owner">Owner</option>
                        <option value="tenant">Tenant</option>
                        <option value="family_member">Family Member</option>
                        <option value="other">Other</option>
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
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Building / Unit</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Advance</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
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
                                        <td className="px-4 py-3 text-xs leading-relaxed">
                                            <div className="text-slate-500">Advance = ৳{Number(t.advance_required).toLocaleString()}</div>
                                            <div className="text-emerald-600 font-medium">Paid = ৳{Number(t.advance_paid || 0).toLocaleString()}</div>
                                            {t.advance_due > 0 && <div className="text-red-500 font-medium">Due = ৳{Number(t.advance_due).toLocaleString()}</div>}
                                        </td>
                                        <td className="px-4 py-3 text-xs leading-relaxed">
                                            <div className="text-slate-500">Total = ৳{Number(t.financial_summary?.current_month?.total || 0).toLocaleString()}</div>
                                            <div className="text-emerald-600 font-medium">Paid = ৳{Number(t.financial_summary?.current_month?.paid || 0).toLocaleString()}</div>
                                            <div className="text-red-600 font-medium">Due = ৳{Number(t.financial_summary?.current_month?.due || 0).toLocaleString()}</div>
                                            {t.financial_summary?.previous_due > 0 && (
                                                <div className="mt-1 pt-1 border-t border-slate-100 text-red-700 font-bold">
                                                    Prev. Due = ৳{Number(t.financial_summary.previous_due).toLocaleString()}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Link to={'/tenants/' + t.id} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mr-3">View</Link>
                                            <Link to={'/tenants/' + t.id} className="text-emerald-600 hover:text-emerald-800 text-sm font-medium mr-3">Collect</Link>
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
