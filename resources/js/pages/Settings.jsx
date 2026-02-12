import { useState, useEffect } from 'react';
import { api } from '../services/api';

export function Settings() {
    const [settings, setSettings] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        api.get('/settings').then(({ data }) => { setSettings(data); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    const handleSave = () => {
        setSaving(true);
        api.put('/settings', settings).then(() => setSaving(false)).catch(() => setSaving(false));
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading…</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
            <div className="bg-white rounded-sm border border-slate-200 p-6 space-y-4 max-w-2xl">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Agreement template (e.g. {'{{tenant_name}}'})</label>
                    <textarea
                        value={settings.agreement_template ?? ''}
                        onChange={(e) => setSettings((s) => ({ ...s, agreement_template: e.target.value }))}
                        rows={4}
                        className="w-full rounded-sm border border-slate-300 px-3 py-2"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Invoice template</label>
                    <textarea
                        value={settings.invoice_template ?? ''}
                        onChange={(e) => setSettings((s) => ({ ...s, invoice_template: e.target.value }))}
                        rows={4}
                        className="w-full rounded-sm border border-slate-300 px-3 py-2"
                    />
                </div>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="px-4 py-2 rounded-sm bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50"
                >
                    {saving ? 'Saving…' : 'Save settings'}
                </button>
            </div>
        </div>
    );
}
