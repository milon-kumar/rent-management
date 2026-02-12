import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

export function UnitList() {
    const [units, setUnits] = useState({ data: [] });
    const [buildings, setBuildings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [buildingId, setBuildingId] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [deleteId, setDeleteId] = useState(null);

    useEffect(() => { api.get('/buildings?per_page=100').then(({ data }) => setBuildings(data.data || [])).catch(() => {}); }, []);
    const fetchUnits = () => {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (buildingId) params.set('building_id', buildingId);
        if (statusFilter) params.set('status', statusFilter);
        api.get('/units?' + params).then(({ data }) => { setUnits(data); setLoading(false); }).catch(() => setLoading(false));
    };
    useEffect(() => { setLoading(true); fetchUnits(); }, [search, buildingId, statusFilter]);

    const handleDelete = async (id) => {
        try {
            await api.delete('/units/' + id);
            setDeleteId(null);
            fetchUnits();
        } catch (e) {
            setDeleteId(null);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1 className="text-2xl font-bold text-slate-900">Units</h1>
                <div className="flex flex-wrap items-center gap-2">
                    <input type="search" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 w-full sm:w-44" />
                    <select value={buildingId} onChange={(e) => setBuildingId(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 w-full sm:w-40">
                        <option value="">All buildings</option>
                        {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 w-full sm:w-36">
                        <option value="">All status</option>
                        <option value="available">Available</option>
                        <option value="rented">Rented</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="reserved">Reserved</option>
                    </select>
                    <Link to="/units/new" className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">Add Unit</Link>
                </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-slate-500">Loading…</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Building</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Rent</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {units.data?.map((u) => (
                                    <tr key={u.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 text-sm text-slate-600">{u.building?.name}</td>
                                        <td className="px-4 py-3 text-sm font-medium text-slate-900">{u.name}</td>
                                        <td className="px-4 py-3 text-sm text-slate-600">৳{Number(u.rent_amount).toLocaleString()}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                                u.status === 'available' ? 'bg-emerald-100 text-emerald-800' :
                                                u.status === 'rented' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-800'
                                            }`}>{u.status}</span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Link to={'/units/' + u.id + '/edit'} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium mr-3">Edit</Link>
                                            <button type="button" onClick={() => setDeleteId(u.id)} className="text-red-600 hover:text-red-800 text-sm font-medium">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {!loading && (!units.data || units.data.length === 0) && (
                    <p className="p-6 text-center text-slate-500">No units found.</p>
                )}
            </div>
            <ConfirmDialog open={!!deleteId} title="Delete unit?" message="This cannot be undone." confirmLabel="Delete" onConfirm={() => handleDelete(deleteId)} onCancel={() => setDeleteId(null)} />
        </div>
    );
}
