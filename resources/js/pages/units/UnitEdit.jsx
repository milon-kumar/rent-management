import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { api } from '../../services/api';

export function UnitEdit() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [buildings, setBuildings] = useState([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [form, setForm] = useState({
        building_id: '', name: '', rent_amount: '', advance_required: '0',
        gas_default: '0', water_default: '0', electricity_type: 'fixed',
        internet_default: '0', other_default: '0', status: 'available',
    });

    useEffect(() => {
        api.get('/buildings?per_page=100').then(({ data }) => setBuildings(data.data || []));
    }, []);
    useEffect(() => {
        api.get('/units/' + id).then(({ data }) => {
            setForm({
                building_id: String(data.building_id),
                name: data.name,
                rent_amount: String(data.rent_amount),
                advance_required: String(data.advance_required ?? 0),
                gas_default: String(data.gas_default ?? 0),
                water_default: String(data.water_default ?? 0),
                electricity_type: data.electricity_type,
                internet_default: String(data.internet_default ?? 0),
                other_default: String(data.other_default ?? 0),
                status: data.status,
            });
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
            const payload = {
                ...form,
                building_id: Number(form.building_id),
                rent_amount: Number(form.rent_amount),
                advance_required: Number(form.advance_required) || 0,
                gas_default: Number(form.gas_default) || 0,
                water_default: Number(form.water_default) || 0,
                internet_default: Number(form.internet_default) || 0,
                other_default: Number(form.other_default) || 0,
            };
            await api.put('/units/' + id, payload);
            navigate('/units');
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
                <Link to="/units" className="text-slate-600 hover:text-slate-900">Units</Link>
                <span className="text-slate-400">/</span>
                <span className="font-medium text-slate-900">Edit</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Edit Unit</h1>
            <form onSubmit={handleSubmit} className="bg-white rounded-sm border border-slate-200 p-6 space-y-4">
                {error && <div className="p-3 rounded-sm bg-red-50 text-red-700 text-sm">{error}</div>}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Building *</label>
                    <select name="building_id" value={form.building_id} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2">
                        <option value="">Select building</option>
                        {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
                    <input name="name" value={form.name} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Rent amount *</label>
                    <input name="rent_amount" type="number" min="0" step="0.01" value={form.rent_amount} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Advance required</label><input name="advance_required" type="number" min="0" step="0.01" value={form.advance_required} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Electricity type</label><select name="electricity_type" value={form.electricity_type} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2"><option value="fixed">Fixed</option><option value="meter">Meter</option></select></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Gas default</label><input name="gas_default" type="number" min="0" step="0.01" value={form.gas_default} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Water default</label><input name="water_default" type="number" min="0" step="0.01" value={form.water_default} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Internet default</label><input name="internet_default" type="number" min="0" step="0.01" value={form.internet_default} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Other default</label><input name="other_default" type="number" min="0" step="0.01" value={form.other_default} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2" /></div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                    <select name="status" value={form.status} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2">
                        <option value="available">Available</option>
                        <option value="rented">Booked</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="reserved">Reserved</option>
                    </select>
                </div>
                <div className="flex gap-2 pt-2">
                    <button type="submit" disabled={saving} className="rounded-sm bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
                    <Link to="/units" className="rounded-sm border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</Link>
                </div>
            </form>
        </div>
    );
}
