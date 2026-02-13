import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';

const RELATION_OPTIONS = [
    { value: 'tenant', label: 'Tenant' },
    { value: 'owner', label: 'Owner' },
    { value: 'family_member', label: 'Family Member' },
    { value: 'other', label: 'Other' },
];

export function TenantForm() {
    const navigate = useNavigate();
    const [buildings, setBuildings] = useState([]);
    const [units, setUnits] = useState([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const photoInputRef = useRef(null);
    const nidInputRef = useRef(null);
    const [form, setForm] = useState({
        building_id: '',
        unit_id: '',
        name: '',
        nid_number: '',
        phone1: '',
        phone2: '',
        profession: '',
        work_location: '',
        family_members: '0',
        advance_required: '0',
        rent_start_date: '',
        agreement_start: '',
        agreement_end: '',
        status: 'active',
        relation_status: 'tenant',
        agreement_accepted: false,
        note: '',
    });
    const [photoFiles, setPhotoFiles] = useState([]);
    const [photoPreviews, setPhotoPreviews] = useState([]);
    const [nidFile, setNidFile] = useState(null);
    const [nidPreview, setNidPreview] = useState(null);

    useEffect(() => {
        api.get('/buildings?per_page=100').then(({ data }) => setBuildings(data.data || []));
    }, []);
    useEffect(() => {
        if (form.building_id) {
            api.get('/units?building_id=' + form.building_id + '&status=available').then(({ data }) => setUnits(data.data || []));
        } else {
            setUnits([]);
        }
    }, [form.building_id]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((f) => {
            const newForm = { ...f, [name]: type === 'checkbox' ? checked : value };
            if (name === 'building_id') {
                newForm.unit_id = '';
                newForm.advance_required = '0';
            }
            if (name === 'unit_id' && value) {
                const selectedUnit = units.find(u => u.id == value);
                if (selectedUnit) {
                    newForm.advance_required = selectedUnit.advance_required || '0';
                }
            }
            return newForm;
        });
    };

    const handlePhotoChange = (e) => {
        const files = Array.from(e.target.files || []);
        setPhotoFiles(files);
        setPhotoPreviews(files.map((f) => URL.createObjectURL(f)));
    };
    const removePhoto = (index) => {
        setPhotoFiles((p) => p.filter((_, i) => i !== index));
        setPhotoPreviews((p) => p.filter((_, i) => i !== index));
    };

    const handleNidChange = (e) => {
        const file = e.target.files?.[0];
        setNidFile(file || null);
        setNidPreview(file ? URL.createObjectURL(file) : null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const fd = new FormData();
            fd.append('building_id', form.building_id);
            fd.append('unit_id', form.unit_id);
            fd.append('name', form.name.trim());
            fd.append('nid_number', form.nid_number.trim());
            fd.append('phone1', form.phone1.trim());
            if (form.phone2) fd.append('phone2', form.phone2.trim());
            if (form.profession) fd.append('profession', form.profession.trim());
            if (form.work_location) fd.append('work_location', form.work_location.trim());
            fd.append('family_members', form.family_members === '' ? '0' : form.family_members);
            fd.append('advance_required', form.advance_required || '0');
            fd.append('rent_start_date', form.rent_start_date);
            fd.append('agreement_start', form.agreement_start);
            fd.append('agreement_end', form.agreement_end);
            fd.append('status', form.status);
            fd.append('relation_status', form.relation_status);
            fd.append('agreement_accepted', form.agreement_accepted ? '1' : '0');
            if (form.note) fd.append('note', form.note);
            if (nidFile) fd.append('nid_image', nidFile);
            photoFiles.forEach((f) => fd.append('photos[]', f));
            await api.post('/tenants', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            navigate('/tenants');
        } catch (err) {
            setError(err.response?.data?.message || Object.values(err.response?.data?.errors || {}).flat()[0] || 'Failed to save.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-2">
                <Link to="/tenants" className="text-slate-600 hover:text-slate-900">Tenants</Link>
                <span className="text-slate-400">/</span>
                <span className="font-medium text-slate-900">Add Tenant</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Add Tenant</h1>
            <form onSubmit={handleSubmit} className="bg-white rounded-sm border border-slate-200 p-6 space-y-5">
                {error && <div className="p-3 rounded-sm bg-red-50 text-red-700 text-sm">{error}</div>}

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                    <input name="name" value={form.name} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2" placeholder="Full name" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">NID / Passport Number *</label>
                        <input name="nid_number" value={form.nid_number} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">NID Image *</label>
                        <input ref={nidInputRef} type="file" accept="image/*" onChange={handleNidChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm" />
                        {nidPreview && (
                            <div className="mt-2 relative inline-block">
                                <img src={nidPreview} alt="NID preview" className="h-24 rounded border object-cover" />
                                <button type="button" onClick={() => { setNidFile(null); setNidPreview(null); if (nidInputRef.current) nidInputRef.current.value = ''; }} className="absolute -top-1 -right-1 rounded-full bg-red-500 text-white w-5 h-5 text-xs">×</button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number 1 *</label>
                        <input name="phone1" type="tel" value={form.phone1} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2" placeholder="Numbers only" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number 2</label>
                        <input name="phone2" type="tel" value={form.phone2} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2" />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Building *</label>
                        <select name="building_id" value={form.building_id} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2">
                            <option value="">Select building</option>
                            {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Unit / Flat *</label>
                        <select name="unit_id" value={form.unit_id} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2" disabled={!form.building_id}>
                            <option value="">Select unit</option>
                            {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Number of Family Members *</label>
                    <input name="family_members" type="number" min="0" value={form.family_members} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Profession</label>
                        <input name="profession" value={form.profession} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Work Location</label>
                        <input name="work_location" value={form.work_location} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Status (role)</label>
                    <select name="relation_status" value={form.relation_status} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2">
                        {RELATION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Photo (multiple)</label>
                    <input ref={photoInputRef} type="file" accept="image/*" multiple onChange={handlePhotoChange} className="w-full rounded-sm border border-slate-300 px-3 py-2 text-sm" />
                    {photoPreviews.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                            {photoPreviews.map((src, i) => (
                                <div key={i} className="relative">
                                    <img src={src} alt="" className="h-20 w-20 rounded border object-cover" />
                                    <button type="button" onClick={() => removePhoto(i)} className="absolute -top-1 -right-1 rounded-full bg-red-500 text-white w-5 h-5 text-xs">×</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Advance required *</label>
                    <input name="advance_required" type="number" min="0" step="0.01" value={form.advance_required} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2" />
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Rent start *</label><input name="rent_start_date" type="date" value={form.rent_start_date} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Agreement start *</label><input name="agreement_start" type="date" value={form.agreement_start} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Agreement end *</label><input name="agreement_end" type="date" value={form.agreement_end} onChange={handleChange} required className="w-full rounded-sm border border-slate-300 px-3 py-2" /></div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Tenant status</label>
                    <select name="status" value={form.status} onChange={handleChange} className="w-full rounded-sm border border-slate-300 px-3 py-2">
                        <option value="active">Active</option>
                        <option value="left">Left</option>
                        <option value="notice">Notice</option>
                        <option value="blacklisted">Blacklisted</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Note</label>
                    <textarea name="note" value={form.note} onChange={handleChange} rows={2} className="w-full rounded-sm border border-slate-300 px-3 py-2" />
                </div>

                <div className="flex items-start gap-2">
                    <input id="agreement_accepted" name="agreement_accepted" type="checkbox" checked={form.agreement_accepted} onChange={handleChange} required className="mt-1 rounded border-slate-300" />
                    <label htmlFor="agreement_accepted" className="text-sm font-medium text-slate-700">I accept the rental agreement *</label>
                </div>

                <div className="flex gap-2 pt-2">
                    <button type="submit" disabled={saving} className="rounded-sm bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
                    <Link to="/tenants" className="rounded-sm border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</Link>
                </div>
            </form>
        </div>
    );
}
