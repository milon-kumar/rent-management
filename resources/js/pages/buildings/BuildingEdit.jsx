import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { api } from '../../services/api';

export function BuildingEdit() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [form, setForm] = useState({ name: '', type: 'building', address: '', location: '', description: '', status: 'active' });
    const [imageFile, setImageFile] = useState(null);

    useEffect(() => {
        api.get('/buildings/' + id).then(({ data }) => {
            setForm({ name: data.name, type: data.type, address: data.address || '', location: data.location || '', description: data.description || '', status: data.status });
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const data = new FormData();
            Object.entries(form).forEach(([k, v]) => data.append(k, v));
            if (imageFile) data.append('image', imageFile);
            await api.put('/buildings/' + id, data);
            navigate('/buildings');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading...</div>;

    return (
        <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-2">
                <Link to="/buildings" className="text-slate-600 hover:text-slate-900">Buildings</Link>
                <span className="text-slate-400">/</span>
                <span className="font-medium text-slate-900">Edit</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Edit Building</h1>
            <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
                    <input name="name" value={form.name} onChange={handleChange} required className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                    <select name="type" value={form.type} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                        <option value="building">Building</option>
                        <option value="shop">Shop</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                    <input name="address" value={form.address} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                    <input name="location" value={form.location} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Image</label>
                    <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                    <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                    <select name="status" value={form.status} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>
                <div className="flex gap-2 pt-2">
                    <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
                    <Link to="/buildings" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</Link>
                </div>
            </form>
        </div>
    );
}
