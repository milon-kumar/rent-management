import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { api } from '../../services/api';

export function TenantEdit() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [buildings, setBuildings] = useState([]);
    const [units, setUnits] = useState([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [form, setForm] = useState({
        building_id: '', unit_id: '', name: '', profession: '', work_location: '', family_members: '',
        advance_required: '0', rent_start_date: '', agreement_start: '', agreement_end: '', status: 'active', note: '',
    });

    useEffect(() => {
        api.get('/buildings?per_page=100').then(({ data }) => setBuildings(data.data || []));
    }, []);
    useEffect(() => {
        api.get('/tenants/' + id).then(({ data }) => {
            setForm({
                building_id: String(data.building_id),
                unit_id: String(data.unit_id),
                name: data.name,
                profession: data.profession || '',
                work_location: data.work_location || '',
                family_members: data.family_members != null ? String(data.family_members) : '',
                advance_required: String(data.advance_required ?? 0),
                rent_start_date: data.rent_start_date?.slice(0, 10) || '',
                agreement_start: data.agreement_start?.slice(0, 10) || '',
                agreement_end: data.agreement_end?.slice(0, 10) || '',
                status: data.status,
                note: data.note || '',
            });
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [id]);
    useEffect(() => {
        if (form.building_id) {
            api.get('/units?building_id=' + form.building_id).then(({ data }) => setUnits(data.data || []));
        } else {
            setUnits([]);
        }
    }, [form.building_id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
        if (name === 'building_id') setForm((f) => ({ ...f, unit_id: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const payload = { ...form, building_id: Number(form.building_id), unit_id: Number(form.unit_id), advance_required: Number(form.advance_required) || 0, family_members: form.family_members ? Number(form.family_members) : null };
            await api.put('/tenants/' + id, payload);
            navigate('/tenants/' + id);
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
                <Link to="/tenants" className="text-slate-600 hover:text-slate-900">Tenants</Link>
                <span className="text-slate-400">/</span>
                <Link to={'/tenants/' + id} className="text-slate-600 hover:text-slate-900">{form.name}</Link>
                <span className="text-slate-400">/</span>
                <span className="font-medium text-slate-900">Edit</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Edit Tenant</h1>
            <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Building *</label>
                    <select name="building_id" value={form.building_id} onChange={handleChange} required className="w-full rounded-lg border border-slate-300 px-3 py-2">
                        <option value="">Select building</option>
                        {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Unit *</label>
                    <select name="unit_id" value={form.unit_id} onChange={handleChange} required className="w-full rounded-lg border border-slate-300 px-3 py-2" disabled={!form.building_id}>
                        <option value="">Select unit</option>
                        {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
                    <input name="name" value={form.name} onChange={handleChange} required className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Profession</label><input name="profession" value={form.profession} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Work location</label><input name="work_location" value={form.work_location} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                </div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Family members</label><input name="family_members" type="number" min="0" value={form.family_members} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Advance required *</label><input name="advance_required" type="number" min="0" step="0.01" value={form.advance_required} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                <div className="grid grid-cols-3 gap-4">
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Rent start date *</label><input name="rent_start_date" type="date" value={form.rent_start_date} onChange={handleChange} required className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Agreement start *</label><input name="agreement_start" type="date" value={form.agreement_start} onChange={handleChange} required className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Agreement end *</label><input name="agreement_end" type="date" value={form.agreement_end} onChange={handleChange} required className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                    <select name="status" value={form.status} onChange={handleChange} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                        <option value="active">Active</option>
                        <option value="left">Left</option>
                        <option value="notice">Notice</option>
                        <option value="blacklisted">Blacklisted</option>
                    </select>
                </div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Note</label><textarea name="note" value={form.note} onChange={handleChange} rows={2} className="w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
                <div className="flex gap-2 pt-2">
                    <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
                    <Link to={'/tenants/' + id} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</Link>
                </div>
            </form>
        </div>
    );
}
