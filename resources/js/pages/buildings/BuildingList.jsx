import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

export function BuildingList() {
    const [buildings, setBuildings] = useState({ data: [] });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [deleteId, setDeleteId] = useState(null);

    const fetchBuildings = () => {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (typeFilter) params.set('type', typeFilter);
        if (statusFilter) params.set('status', statusFilter);
        api.get('/buildings?' + params).then(({ data }) => { setBuildings(data); setLoading(false); }).catch(() => setLoading(false));
    };

    useEffect(() => {
        setLoading(true);
        fetchBuildings();
    }, [search, typeFilter, statusFilter]);

    const handleDelete = async (id) => {
        try {
            await api.delete('/buildings/' + id);
            setDeleteId(null);
            fetchBuildings();
        } catch (e) {
            setDeleteId(null);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1 className="text-2xl font-bold text-slate-900">Buildings</h1>
                <div className="flex flex-wrap items-center gap-2">
                    <input type="search" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 w-full sm:w-44" />
                    <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 w-full sm:w-32">
                        <option value="">All types</option>
                        <option value="building">Building</option>
                        <option value="shop">Shop</option>
                    </select>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 w-full sm:w-32">
                        <option value="">All status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                    <Link to="/buildings/new" className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Add Building</Link>
                </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-slate-500">Loading...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Units</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {buildings.data?.map((b) => (
                                    <tr key={b.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 text-sm font-medium text-slate-900">{b.name}</td>
                                        <td className="px-4 py-3 text-sm text-slate-600">{b.type}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${b.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}`}>{b.status}</span>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-slate-600">{b.units_count ?? 0}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Link to={'/buildings/' + b.id + '/edit'} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mr-3">Edit</Link>
                                            <button type="button" onClick={() => setDeleteId(b.id)} className="text-red-600 hover:text-red-800 text-sm font-medium">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {!loading && (!buildings.data || buildings.data.length === 0) && (
                    <p className="p-6 text-center text-slate-500">No buildings found.</p>
                )}
            </div>
            <ConfirmDialog open={!!deleteId} title="Delete building?" message="This cannot be undone." confirmLabel="Delete" onConfirm={() => handleDelete(deleteId)} onCancel={() => setDeleteId(null)} />
        </div>
    );
}
