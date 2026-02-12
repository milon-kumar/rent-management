import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, List, Pencil, Trash2, MapPin } from 'lucide-react';
import { api } from '../../services/api';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

export function BuildingList() {
    const [buildings, setBuildings] = useState({ data: [] });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'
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
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Buildings</h1>
                <div className="flex flex-wrap items-center gap-2">
                    <input type="search" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-sm border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm w-full sm:w-44 text-slate-900 dark:text-white placeholder:text-slate-400" />
                    <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-sm border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm w-full sm:w-32 text-slate-900 dark:text-white">
                        <option value="">All types</option>
                        <option value="building">Building</option>
                        <option value="shop">Shop</option>
                    </select>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-sm border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm w-full sm:w-32 text-slate-900 dark:text-white">
                        <option value="">All status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                    <div className="flex rounded-sm border border-slate-300 dark:border-slate-600 overflow-hidden">
                        <button type="button" onClick={() => setViewMode('grid')} className={`p-2 ${viewMode === 'grid' ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600' : 'bg-white dark:bg-slate-800 text-slate-500'}`} title="Grid"><LayoutGrid className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setViewMode('table')} className={`p-2 ${viewMode === 'table' ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600' : 'bg-white dark:bg-slate-800 text-slate-500'}`} title="Table"><List className="h-4 w-4" /></button>
                    </div>
                    <Link to="/buildings/new" className="inline-flex items-center justify-center rounded-sm bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 shadow-sm">Add Building</Link>
                </div>
            </div>
            {loading ? (
                <div className="p-12 text-center text-slate-500 dark:text-slate-400">Loading…</div>
            ) : viewMode === 'grid' ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {buildings.data?.map((b) => (
                        <div key={b.id} className="rms-card rounded-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 overflow-hidden shadow-sm">
                            <div className="aspect-video bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                                {b.image ? <img src={'/storage/' + b.image} alt="" className="w-full h-full object-cover" /> : <MapPin className="h-12 w-12 text-slate-400" />}
                            </div>
                            <div className="p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <h2 className="font-semibold text-slate-900 dark:text-white">{b.name}</h2>
                                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${b.status === 'active' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-400' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'}`}>{b.status}</span>
                                </div>
                                {(b.address || b.location) && <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400"><MapPin className="h-3.5 w-3.5" />{b.address || b.location}</p>}
                                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{b.units_count ?? 0} units</p>
                                <div className="mt-4 flex gap-2">
                                    <Link to={'/buildings/' + b.id + '/edit'} className="inline-flex items-center gap-1.5 rounded-sm bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"><Pencil className="h-3.5 w-3.5" />Edit</Link>
                                    <button type="button" onClick={() => setDeleteId(b.id)} className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 dark:border-slate-600 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"><Trash2 className="h-3.5 w-3.5" />Delete</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rms-card rounded-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                            <thead className="bg-slate-50 dark:bg-slate-800/80">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Name</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Type</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Units</th>
                                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                {buildings.data?.map((b) => (
                                    <tr key={b.id} className="rms-table-row">
                                        <td className="px-4 py-3 text-sm font-medium text-slate-900 dark:text-white">{b.name}</td>
                                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">{b.type}</td>
                                        <td className="px-4 py-3">
                                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${b.status === 'active' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-400' : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'}`}>{b.status}</span>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">{b.units_count ?? 0}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Link to={'/buildings/' + b.id + '/edit'} className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline text-sm font-medium mr-3">Edit</Link>
                                            <button type="button" onClick={() => setDeleteId(b.id)} className="text-red-600 dark:text-red-400 hover:underline text-sm font-medium">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            {!loading && (!buildings.data || buildings.data.length === 0) && (
                <p className="rounded-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-12 text-center text-slate-500 dark:text-slate-400">No buildings found.</p>
            )}
            <ConfirmDialog open={!!deleteId} title="Delete building?" message="This cannot be undone." confirmLabel="Delete" onConfirm={() => handleDelete(deleteId)} onCancel={() => setDeleteId(null)} />
        </div>
    );
}
