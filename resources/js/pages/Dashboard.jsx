import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    AreaChart,
    Area,
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ComposedChart,
} from 'recharts';
import { api } from '../services/api';
import { formatDate, formatMonth } from '../utils/format';

const TABS = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'rent', label: 'Rent & Collection', icon: '💰' },
    { id: 'occupancy', label: 'Occupancy & Units', icon: '🚪' },
    { id: 'payments', label: 'Payments', icon: '💳' },
    { id: 'defaulters', label: 'Defaulters & Dues', icon: '⚠️' },
    { id: 'buildings', label: 'Buildings', icon: '🏢' },
];

const CHART_COLORS = {
    rent: '#6366f1',
    collected: '#10b981',
    outstanding: '#ef4444',
    advance: '#f59e0b',
    other: '#64748b',
    paid: '#10b981',
    partial: '#f59e0b',
    unpaid: '#ef4444',
};

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'];

function StatCard({ label, value, sub, variant = 'default' }) {
    const variants = {
        default: 'from-slate-50 to-white border-slate-200/80',
        primary: 'from-indigo-50 to-white border-indigo-200/80',
        success: 'from-emerald-50 to-white border-emerald-200/80',
        warning: 'from-amber-50 to-white border-amber-200/80',
        danger: 'from-red-50 to-white border-red-200/80',
        sky: 'from-sky-50 to-white border-sky-200/80',
    };
    return (
        <div className={`rounded-2xl border bg-gradient-to-br ${variants[variant]} p-4 shadow-sm`}>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
            <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">{value}</p>
            {sub != null && sub !== '' && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
        </div>
    );
}

function ChartCard({ title, children, className = '' }) {
    return (
        <div className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm ${className}`}>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-600">{title}</h3>
            {children}
        </div>
    );
}

function formatTooltipValue(value) {
    return typeof value === 'number' ? `৳${Number(value).toLocaleString()}` : value;
}

export function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [buildingId, setBuildingId] = useState('');
    const [activeTab, setActiveTab] = useState('overview');

    const fetchDashboard = () => {
        const params = buildingId ? { building_id: buildingId } : {};
        api.get('/dashboard', { params }).then(({ data: res }) => { setData(res); setLoading(false); }).catch(() => setLoading(false));
    };

    useEffect(() => {
        setLoading(true);
        fetchDashboard();
    }, [buildingId]);

    if (loading) {
        return (
            <div className="flex min-h-[40vh] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
                    <p className="text-sm text-slate-500">Loading analytics…</p>
                </div>
            </div>
        );
    }

    const buildings = data?.buildings ?? [];
    const trend = data?.monthly_trend ?? [];
    const paymentsByMonth = data?.payments_by_month ?? [];
    const paymentMethods = data?.payment_methods_breakdown ?? [];
    const paymentTypes = data?.payment_types_breakdown ?? [];
    const buildingsSummary = data?.buildings_summary ?? [];
    const invoiceStatus = data?.invoice_status_breakdown ?? { paid: 0, partial: 0, unpaid: 0 };
    const defaulters = data?.defaulters ?? [];

    const unitStatusPie = [
        { name: 'Rented', value: data?.rented_units ?? 0, color: '#10b981' },
        { name: 'Available', value: data?.available_units ?? 0, color: '#6366f1' },
        { name: 'Maintenance', value: data?.maintenance_units ?? 0, color: '#f59e0b' },
        { name: 'Reserved', value: data?.reserved_units ?? 0, color: '#8b5cf6' },
    ].filter((d) => d.value > 0);

    const duesPie = [
        { name: 'Rent outstanding', value: data?.total_outstanding ?? 0, color: '#ef4444' },
        { name: 'Advance due', value: data?.total_advance_due ?? 0, color: '#f59e0b' },
    ].filter((d) => d.value > 0);

    const invoiceStatusPie = [
        { name: 'Paid', value: invoiceStatus.paid ?? 0, color: '#10b981' },
        { name: 'Partial', value: invoiceStatus.partial ?? 0, color: '#f59e0b' },
        { name: 'Unpaid', value: invoiceStatus.unpaid ?? 0, color: '#ef4444' },
    ].filter((d) => d.value > 0);

    const defaultersChartData = defaulters.slice(0, 10).map((d) => ({ name: d.name.length > 12 ? d.name.slice(0, 12) + '…' : d.name, outstanding: d.outstanding }));

    return (
        <div className="space-y-6">
            {/* Header + filter */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Analytics Dashboard</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {buildingId ? (buildings.find((b) => String(b.id) === buildingId)?.name || 'Building') : 'All buildings'} · Filter applies to all charts
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-700">Building</span>
                        <select
                            value={buildingId}
                            onChange={(e) => setBuildingId(e.target.value)}
                            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                        >
                            <option value="">All buildings</option>
                            {buildings.map((b) => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </select>
                    </label>
                    <Link to="/collections" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white shadow-md hover:bg-emerald-700">Collect payment</Link>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-slate-200">
                <nav className="-mb-px flex flex-wrap gap-1" aria-label="Tabs">
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`inline-flex items-center gap-2 rounded-t-lg border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                                activeTab === tab.id
                                    ? 'border-indigo-500 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                            }`}
                        >
                            <span>{tab.icon}</span>
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Overview */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        <StatCard label="Buildings" value={data?.total_buildings ?? 0} variant="default" />
                        <StatCard label="Units" value={data?.total_units ?? 0} sub={`${data?.rented_units ?? 0} rented · ${data?.available_units ?? 0} available`} variant="primary" />
                        <StatCard label="Occupancy" value={`${data?.occupancy_rate ?? 0}%`} variant="sky" />
                        <StatCard label="Active tenants" value={data?.active_tenants ?? 0} variant="success" />
                    </div>
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        <StatCard label="Rent this month" value={data?.rent_this_month != null ? `৳${Number(data.rent_this_month).toLocaleString()}` : '—'} variant="primary" />
                        <StatCard label="Collected" value={data?.collected_this_month != null ? `৳${Number(data.collected_this_month).toLocaleString()}` : '—'} variant="success" />
                        <StatCard label="Collection rate" value={`${data?.collection_rate ?? 0}%`} variant="success" />
                        <StatCard label="Outstanding" value={data?.total_outstanding != null ? `৳${Number(data.total_outstanding).toLocaleString()}` : '—'} variant="danger" />
                        <StatCard label="Advance due" value={data?.total_advance_due != null ? `৳${Number(data.total_advance_due).toLocaleString()}` : '—'} variant="warning" />
                    </div>
                    <div className="grid gap-6 lg:grid-cols-2">
                        <ChartCard title="Rent vs Collected (last 12 months)">
                            <ResponsiveContainer width="100%" height={280}>
                                <AreaChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorRent" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={CHART_COLORS.rent} stopOpacity={0.4}/><stop offset="95%" stopColor={CHART_COLORS.rent} stopOpacity={0}/></linearGradient>
                                        <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={CHART_COLORS.collected} stopOpacity={0.4}/><stop offset="95%" stopColor={CHART_COLORS.collected} stopOpacity={0}/></linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${v >= 1000 ? (v/1000)+'k' : v}`} />
                                    <Tooltip formatter={formatTooltipValue} labelFormatter={(_, payload) => payload?.[0]?.payload?.label} />
                                    <Legend />
                                    <Area type="monotone" dataKey="rent" name="Rent" stroke={CHART_COLORS.rent} fill="url(#colorRent)" strokeWidth={2} />
                                    <Area type="monotone" dataKey="collected" name="Collected" stroke={CHART_COLORS.collected} fill="url(#colorCollected)" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </ChartCard>
                        <ChartCard title="Collection rate trend (%)">
                            <ResponsiveContainer width="100%" height={280}>
                                <LineChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickSuffix="%" />
                                    <Tooltip formatter={(v) => `${v}%`} />
                                    <Line type="monotone" dataKey="collection_rate" name="Collection %" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </div>
                </div>
            )}

            {/* Rent & Collection */}
            {activeTab === 'rent' && (
                <div className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-2">
                        <ChartCard title="Rent vs Collected (12 months)" className="lg:col-span-2">
                            <ResponsiveContainer width="100%" height={320}>
                                <ComposedChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${v >= 1000 ? (v/1000)+'k' : v}`} />
                                    <Tooltip formatter={formatTooltipValue} />
                                    <Legend />
                                    <Bar dataKey="rent" name="Rent" fill={CHART_COLORS.rent} radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="collected" name="Collected" fill={CHART_COLORS.collected} radius={[4, 4, 0, 0]} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </ChartCard>
                        <ChartCard title="Collection rate by month">
                            <ResponsiveContainer width="100%" height={280}>
                                <BarChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickSuffix="%" />
                                    <Tooltip formatter={(v) => `${v}%`} />
                                    <Bar dataKey="collection_rate" name="Collection %" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>
                        <ChartCard title="Rent vs Collected (area)">
                            <ResponsiveContainer width="100%" height={280}>
                                <AreaChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="ovRent" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={CHART_COLORS.rent} stopOpacity={0.3}/><stop offset="95%" stopColor={CHART_COLORS.rent} stopOpacity={0}/></linearGradient>
                                        <linearGradient id="ovCollected" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={CHART_COLORS.collected} stopOpacity={0.3}/><stop offset="95%" stopColor={CHART_COLORS.collected} stopOpacity={0}/></linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${v >= 1000 ? (v/1000)+'k' : v}`} />
                                    <Tooltip formatter={formatTooltipValue} />
                                    <Area type="monotone" dataKey="rent" name="Rent" stroke={CHART_COLORS.rent} fill="url(#ovRent)" strokeWidth={2} />
                                    <Area type="monotone" dataKey="collected" name="Collected" stroke={CHART_COLORS.collected} fill="url(#ovCollected)" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </div>
                </div>
            )}

            {/* Occupancy & Units */}
            {activeTab === 'occupancy' && (
                <div className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-2">
                        <ChartCard title="Unit status distribution">
                            {unitStatusPie.length > 0 ? (
                                <ResponsiveContainer width="100%" height={280}>
                                    <PieChart>
                                        <Pie data={unitStatusPie} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value" nameKey="name">
                                            {unitStatusPie.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                                        </Pie>
                                        <Tooltip formatter={(v) => [v, 'Units']} />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="py-12 text-center text-slate-500">No unit data</p>
                            )}
                        </ChartCard>
                        <ChartCard title="Units breakdown (counts)">
                            <div className="flex flex-wrap items-center gap-4 py-6">
                                {unitStatusPie.map((d) => (
                                    <div key={d.name} className="flex items-center gap-2">
                                        <span className="h-4 w-4 rounded" style={{ backgroundColor: d.color }} />
                                        <span className="text-sm font-medium text-slate-700">{d.name}: {d.value}</span>
                                    </div>
                                ))}
                            </div>
                            <StatCard label="Occupancy rate" value={`${data?.occupancy_rate ?? 0}%`} sub={`${data?.rented_units ?? 0} / ${data?.total_units ?? 0} units`} variant="sky" />
                        </ChartCard>
                        {buildingsSummary.length > 0 && (
                            <ChartCard title="Units & rented by building" className="lg:col-span-2">
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={buildingsSummary} margin={{ top: 10, right: 10, left: 0, bottom: 60 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="name" angle={-35} textAnchor="end" height={60} tick={{ fontSize: 10 }} />
                                        <YAxis tick={{ fontSize: 11 }} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="units_count" name="Total units" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="rented_count" name="Rented" fill="#10b981" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartCard>
                        )}
                    </div>
                </div>
            )}

            {/* Payments */}
            {activeTab === 'payments' && (
                <div className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-2">
                        <ChartCard title="Payment methods (amount)">
                            {paymentMethods.length > 0 ? (
                                <ResponsiveContainer width="100%" height={280}>
                                    <PieChart>
                                        <Pie data={paymentMethods} dataKey="total" nameKey="method" cx="50%" cy="50%" outerRadius={100} label={({ method, total }) => `${method}: ৳${Number(total).toLocaleString()}`}>
                                            {paymentMethods.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                                        </Pie>
                                        <Tooltip formatter={(v) => `৳${Number(v).toLocaleString()}`} />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="py-12 text-center text-slate-500">No payment data</p>
                            )}
                        </ChartCard>
                        <ChartCard title="Payment types (rent / advance / other)">
                            {paymentTypes.length > 0 ? (
                                <ResponsiveContainer width="100%" height={280}>
                                    <PieChart>
                                        <Pie data={paymentTypes} dataKey="total" nameKey="type" cx="50%" cy="50%" innerRadius={50} outerRadius={100}>
                                            {paymentTypes.map((entry, i) => (
                                                <Cell key={i} fill={CHART_COLORS[entry.type] || PIE_COLORS[i]} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(v) => `৳${Number(v).toLocaleString()}`} />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="py-12 text-center text-slate-500">No payment data</p>
                            )}
                        </ChartCard>
                        <ChartCard title="Payments by month (stacked by type)" className="lg:col-span-2">
                            <ResponsiveContainer width="100%" height={300}>
                                <AreaChart data={paymentsByMonth} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${v >= 1000 ? (v/1000)+'k' : v}`} />
                                    <Tooltip formatter={formatTooltipValue} />
                                    <Legend />
                                    <Area type="monotone" dataKey="rent" name="Rent" stackId="1" stroke={CHART_COLORS.rent} fill={CHART_COLORS.rent} fillOpacity={0.7} />
                                    <Area type="monotone" dataKey="advance" name="Advance" stackId="1" stroke={CHART_COLORS.advance} fill={CHART_COLORS.advance} fillOpacity={0.7} />
                                    <Area type="monotone" dataKey="other" name="Other" stackId="1" stroke={CHART_COLORS.other} fill={CHART_COLORS.other} fillOpacity={0.7} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </ChartCard>
                        <ChartCard title="Invoice status this month (count)" className="lg:col-span-2">
                            {invoiceStatusPie.length > 0 ? (
                                <ResponsiveContainer width="100%" height={240}>
                                    <BarChart data={invoiceStatusPie} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                                        <YAxis tick={{ fontSize: 11 }} />
                                        <Tooltip />
                                        <Bar dataKey="value" name="Invoices" radius={[4, 4, 0, 0]}>
                                            {invoiceStatusPie.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="py-8 text-center text-slate-500">No invoices this month</p>
                            )}
                        </ChartCard>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-600">Recent payments</h3>
                        {data?.recent_payments?.length ? (
                            <ul className="space-y-2">
                                {data.recent_payments.map((p) => (
                                    <li key={p.id} className="flex justify-between rounded-lg border border-slate-100 bg-slate-50/50 px-4 py-2 text-sm">
                                        <span>{formatDate(p.payment_date)} · {p.tenant?.name} — {p.invoice?.month ? formatMonth(p.invoice.month) : p.type}</span>
                                        <span className="font-semibold text-emerald-600">৳{Number(p.amount).toLocaleString()}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="py-6 text-center text-slate-500">No recent payments</p>
                        )}
                    </div>
                </div>
            )}

            {/* Defaulters & Dues */}
            {activeTab === 'defaulters' && (
                <div className="space-y-6">
                    <div className="grid gap-6 lg:grid-cols-2">
                        <ChartCard title="Top defaulters by outstanding amount">
                            {defaultersChartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={320}>
                                    <BarChart data={defaultersChartData} layout="vertical" margin={{ top: 5, right: 30, left: 90, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${v >= 1000 ? (v/1000)+'k' : v}`} />
                                        <YAxis type="category" dataKey="name" width={85} tick={{ fontSize: 10 }} />
                                        <Tooltip formatter={(v) => `৳${Number(v).toLocaleString()}`} />
                                        <Bar dataKey="outstanding" name="Outstanding" fill="#ef4444" radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="py-12 text-center text-emerald-600">No defaulters</p>
                            )}
                        </ChartCard>
                        <ChartCard title="Dues breakdown (outstanding vs advance due)">
                            {duesPie.length > 0 ? (
                                <ResponsiveContainer width="100%" height={280}>
                                    <PieChart>
                                        <Pie data={duesPie} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100}>
                                            {duesPie.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                                        </Pie>
                                        <Tooltip formatter={(v) => `৳${Number(v).toLocaleString()}`} />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="py-12 text-center text-slate-500">No dues</p>
                            )}
                        </ChartCard>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-600">Defaulters list</h3>
                            <Link to="/collections" className="text-sm font-medium text-indigo-600 hover:underline">Collect →</Link>
                        </div>
                        {defaulters.length > 0 ? (
                            <ul className="space-y-2">
                                {defaulters.slice(0, 12).map((d) => (
                                    <li key={d.id} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 px-4 py-2.5">
                                        <div>
                                            <Link to={`/tenants/${d.id}`} className="font-medium text-slate-900 hover:text-indigo-600 hover:underline">{d.name}</Link>
                                            {(d.building_name || d.unit_name) && !buildingId && <p className="text-xs text-slate-500">{[d.building_name, d.unit_name].filter(Boolean).join(' · ')}</p>}
                                        </div>
                                        <span className="font-semibold text-red-600">৳{Number(d.outstanding).toLocaleString()}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="py-8 text-center text-emerald-600">No defaulters</p>
                        )}
                    </div>
                </div>
            )}

            {/* Buildings */}
            {activeTab === 'buildings' && (
                <div className="space-y-6">
                    {buildingsSummary.length > 0 ? (
                        <>
                            <div className="grid gap-6 lg:grid-cols-2">
                                <ChartCard title="Rent this month by building">
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={buildingsSummary} margin={{ top: 10, right: 10, left: 0, bottom: 60 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis dataKey="name" angle={-35} textAnchor="end" height={60} tick={{ fontSize: 10 }} />
                                            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${v >= 1000 ? (v/1000)+'k' : v}`} />
                                            <Tooltip formatter={formatTooltipValue} />
                                            <Bar dataKey="rent_this_month" name="Rent" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </ChartCard>
                                <ChartCard title="Collected this month by building">
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={buildingsSummary} margin={{ top: 10, right: 10, left: 0, bottom: 60 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis dataKey="name" angle={-35} textAnchor="end" height={60} tick={{ fontSize: 10 }} />
                                            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${v >= 1000 ? (v/1000)+'k' : v}`} />
                                            <Tooltip formatter={formatTooltipValue} />
                                            <Bar dataKey="collected_this_month" name="Collected" fill="#10b981" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </ChartCard>
                                <ChartCard title="Outstanding by building" className="lg:col-span-2">
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={buildingsSummary} margin={{ top: 10, right: 10, left: 0, bottom: 60 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis dataKey="name" angle={-35} textAnchor="end" height={60} tick={{ fontSize: 10 }} />
                                            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `৳${v >= 1000 ? (v/1000)+'k' : v}`} />
                                            <Tooltip formatter={formatTooltipValue} />
                                            <Legend />
                                            <Bar dataKey="outstanding" name="Outstanding" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                            <Bar dataKey="advance_due" name="Advance due" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </ChartCard>
                            </div>
                            <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                                <table className="min-w-full divide-y divide-slate-200">
                                    <thead className="bg-slate-50"><tr><th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">Building</th><th className="px-4 py-3 text-right text-xs font-medium uppercase text-slate-500">Units</th><th className="px-4 py-3 text-right text-xs font-medium uppercase text-slate-500">Rented</th><th className="px-4 py-3 text-right text-xs font-medium uppercase text-slate-500">Occupancy</th><th className="px-4 py-3 text-right text-xs font-medium uppercase text-slate-500">Rent (month)</th><th className="px-4 py-3 text-right text-xs font-medium uppercase text-slate-500">Collected</th><th className="px-4 py-3 text-right text-xs font-medium uppercase text-slate-500">Outstanding</th><th className="px-4 py-3 text-right text-xs font-medium uppercase text-slate-500">Advance due</th></tr></thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {buildingsSummary.map((b) => (
                                            <tr key={b.id} className="hover:bg-slate-50"><td className="px-4 py-3 font-medium text-slate-900">{b.name}</td><td className="px-4 py-3 text-right text-slate-600">{b.units_count}</td><td className="px-4 py-3 text-right text-slate-600">{b.rented_count}</td><td className="px-4 py-3 text-right text-slate-600">{b.occupancy_rate}%</td><td className="px-4 py-3 text-right">৳{Number(b.rent_this_month).toLocaleString()}</td><td className="px-4 py-3 text-right text-emerald-600">৳{Number(b.collected_this_month).toLocaleString()}</td><td className="px-4 py-3 text-right text-red-600">৳{Number(b.outstanding).toLocaleString()}</td><td className="px-4 py-3 text-right text-amber-600">৳{Number(b.advance_due).toLocaleString()}</td></tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    ) : (
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-12 text-center shadow-sm">
                            <p className="text-slate-500">Select &quot;All buildings&quot; in the filter to see building comparison charts and table.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
