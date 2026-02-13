import { useState, useEffect } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { api } from '../services/api';

const DEFAULT_AGREEMENT = `
<div style="text-align: center; border-bottom: 2px solid #1e293b; padding-bottom: 20px; margin-bottom: 30px;">
    <h1 style="margin: 0; color: #1e293b; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">{{BUILDING_NAME}}</h1>
    <p style="margin: 5px 0; color: #64748b; font-size: 13px;">{{BUILDING_ADDRESS}}</p>
    <div style="margin-top: 10px; font-weight: bold; color: #6366f1; font-size: 14px;">RENTAL LEASE AGREEMENT</div>
</div>

<div style="display: table; width: 100%; margin-bottom: 30px; border: 1px solid #e2e8f0; border-radius: 4px;">
    <div style="display: table-row;">
        <div style="display: table-cell; width: 50%; padding: 20px; border-right: 1px solid #e2e8f0; background: #f8fafc;">
            <div style="font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: bold; margin-bottom: 8px;">Landlord / Owner</div>
            <div style="font-size: 15px; font-weight: bold; color: #1e293b;">{{OWNER_NAME}}</div>
            <div style="font-size: 12px; color: #64748b; margin-top: 4px;">{{BUILDING_NAME}} Management</div>
        </div>
        <div style="display: table-cell; width: 50%; padding: 20px;">
            <div style="font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: bold; margin-bottom: 8px;">Tenant Information</div>
            <div style="font-size: 15px; font-weight: bold; color: #1e293b;">{{TENANT_NAME}}</div>
            <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Unit: {{UNIT_NAME}}</div>
        </div>
    </div>
</div>

<div style="padding: 0 10px;">
    <h3 style="color: #1e293b; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px; margin-bottom: 15px;">1. AGREEMENT TERMS</h3>
    <p>This agreement is entered into on <strong>{{DATE}}</strong>. The Landlord hereby leases to the Tenant the premises identified as <strong>{{UNIT_NAME}}</strong> for residential purposes only.</p>
    
    <h3 style="color: #1e293b; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px; margin-top: 25px; margin-bottom: 15px;">2. FINANCIAL OBLIGATIONS</h3>
    <p>The Tenant agrees to pay a monthly rent of <strong>৳{{RENT_AMOUNT}}</strong>. Rent is due in advance on the 1st of each month. In addition, an advance security deposit of <strong>৳{{ADVANCE_AMOUNT}}</strong> has been received by the Landlord.</p>
    
    <h3 style="color: #1e293b; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px; margin-top: 25px; margin-bottom: 15px;">3. GENERAL CONDITIONS</h3>
    <p>The Tenant shall maintain the property in a clean and sanitary condition. Any damages beyond normal wear and tear will be deducted from the security deposit. Sub-letting is strictly prohibited without written consent.</p>
</div>

<div style="margin-top: 80px;">
    <table style="width: 100%; border-collapse: collapse;">
        <tr>
            <td style="width: 45%; border-top: 1px solid #000; padding-top: 10px; text-align: center;">
                <div style="font-weight: bold; font-size: 13px;">{{OWNER_NAME}}</div>
                <div style="font-size: 11px; color: #64748b;">Landlord / Authorized Signature</div>
            </td>
            <td style="width: 10%;"></td>
            <td style="width: 45%; border-top: 1px solid #000; padding-top: 10px; text-align: center;">
                <div style="font-weight: bold; font-size: 13px;">{{TENANT_NAME}}</div>
                <div style="font-size: 11px; color: #64748b;">Tenant Signature</div>
            </td>
        </tr>
    </table>
</div>
`;

export function Settings() {
    const [settings, setSettings] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        api.get('/settings').then(({ data }) => {
            if (!data.agreement_template) {
                data.agreement_template = DEFAULT_AGREEMENT;
            }
            setSettings(data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    const handleSave = () => {
        setSaving(true);
        api.put('/settings', settings).then(() => setSaving(false)).catch(() => setSaving(false));
    };

    const renderPreview = (content) => {
        if (!content) return '';
        const mockData = {
            '{{DATE}}': new Date().toLocaleDateString(),
            '{{OWNER_NAME}}': 'Mr. Hashim Ahmed',
            '{{BUILDING_NAME}}': 'Hashim Tower Gulshan-1',
            '{{BUILDING_ADDRESS}}': 'Road 23, Block B, Gulshan-1, Dhaka 1212',
            '{{TENANT_NAME}}': 'Camden Herrera',
            '{{UNIT_NAME}}': 'Floor 1 - Unit 1',
            '{{START_DATE}}': '01 Jan, 2026',
            '{{RENT_AMOUNT}}': '33,400',
            '{{ADVANCE_AMOUNT}}': '32,500'
        };
        let preview = content;
        Object.keys(mockData).forEach(key => {
            preview = preview.replaceAll(key, `<span class="bg-indigo-50 text-indigo-700 font-bold px-1 rounded border border-indigo-100">${mockData[key]}</span>`);
        });
        return preview;
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading…</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">System Settings</h1>
                    <p className="text-sm text-slate-500">Configure your agreement templates and global parameters.</p>
                </div>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="px-6 py-2.5 rounded-sm bg-indigo-600 text-white font-bold hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-md active:scale-95"
                >
                    {saving ? 'Saving…' : 'Save configuration'}
                </button>
            </div>

            <div className="grid xl:grid-cols-2 gap-8 items-start">
                {/* Editor Column */}
                <div className="space-y-6">
                    <div className="bg-white rounded-sm border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-slate-50 px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                                Lease Agreement Template
                            </span>
                        </div>
                        <div className="p-0 bg-white">
                            <ReactQuill
                                theme="snow"
                                value={settings.agreement_template ?? ''}
                                onChange={(val) => setSettings(s => ({ ...s, agreement_template: val }))}
                                style={{ height: '500px' }}
                                modules={{
                                    toolbar: [
                                        [{ 'header': [1, 2, 3, false] }],
                                        ['bold', 'italic', 'underline', 'strike'],
                                        [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                                        [{ 'align': [] }],
                                        ['clean']
                                    ]
                                }}
                            />
                            <div className="h-14"></div> {/* Spacer for toggle/padding */}
                        </div>
                    </div>

                    <div className="bg-white rounded-sm border border-slate-200 p-6 shadow-sm">
                        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest mb-4 border-b border-slate-100 pb-2">Global UI Settings</h3>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1.5">Invoice PDF Footer</label>
                            <textarea
                                value={settings.invoice_template ?? ''}
                                onChange={(e) => setSettings((s) => ({ ...s, invoice_template: e.target.value }))}
                                rows={2}
                                className="w-full rounded-sm border border-slate-300 px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                                placeholder="e.g. Terms & conditions apply..."
                            />
                        </div>
                    </div>
                </div>

                {/* Preview Column */}
                <div className="space-y-4 lg:sticky lg:top-6">
                    <div className="bg-slate-800 rounded-t-sm px-5 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full bg-slate-600"></div>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Document Live Preview</span>
                        </div>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">READY TO PRINT</span>
                    </div>

                    <div className="bg-white rounded-b-sm border-x border-b border-slate-200 shadow-xl p-12 min-h-[850px] overflow-y-auto">
                        <div
                            className="agreement-preview-content prose prose-slate max-w-none prose-p:text-slate-600 prose-p:leading-relaxed prose-h3:mt-8 prose-h3:mb-4"
                            dangerouslySetInnerHTML={{ __html: renderPreview(settings.agreement_template) }}
                        />
                    </div>

                    <div className="p-5 bg-amber-50 rounded-sm border border-amber-100">
                        <h4 className="text-amber-900 font-bold text-xs uppercase tracking-wider mb-2">Available Data Tags:</h4>
                        <div className="flex flex-wrap gap-2">
                            {['{{DATE}}', '{{OWNER_NAME}}', '{{BUILDING_NAME}}', '{{BUILDING_ADDRESS}}', '{{TENANT_NAME}}', '{{UNIT_NAME}}', '{{START_DATE}}', '{{RENT_AMOUNT}}', '{{ADVANCE_AMOUNT}}'].map(tag => (
                                <code key={tag} className="text-[9px] bg-white border border-amber-200 text-amber-700 px-1.5 py-0.5 rounded font-bold shadow-sm">{tag}</code>
                            ))}
                        </div>
                        <p className="text-[10px] text-amber-600 mt-3 italic">* These tags will be replaced with real-time tenant information in the viewing modal.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
