import { NavLink } from 'react-router-dom';
import { useState } from 'react';

const nav = [
    { to: '/', label: 'Dashboard', icon: '📊' },
    { to: '/buildings', label: 'Buildings', icon: '🏢' },
    { to: '/units', label: 'Units', icon: '🚪' },
    { to: '/tenants', label: 'Tenants', icon: '👥' },
    { to: '/invoices', label: 'Invoices', icon: '📄' },
    { to: '/collections', label: 'Collect payment', icon: '💰' },
    { to: '/reports', label: 'Reports', icon: '📈' },
    { to: '/settings', label: 'Settings', icon: '⚙️' },
];

export function Sidebar() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="lg:hidden fixed top-4 left-4 z-30 p-2 rounded-sm bg-slate-800 text-white shadow"
                aria-label="Open menu"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            {open && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-40"
                    onClick={() => setOpen(false)}
                    aria-hidden="true"
                />
            )}
            <aside
                className={`fixed top-0 left-0 z-50 h-full w-64 bg-slate-900 text-slate-300 transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${
                    open ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex items-center justify-between h-14 px-4 border-b border-slate-800">
                    <span className="font-semibold text-white text-lg">RMS</span>
                    <button
                        type="button"
                        onClick={() => setOpen(false)}
                        className="lg:hidden p-2 rounded hover:bg-slate-800 text-white"
                        aria-label="Close menu"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <nav className="p-4 space-y-1">
                    {nav.map(({ to, label, icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            onClick={() => setOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-medium transition-colors ${
                                    isActive ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/80 hover:text-white'
                                }`
                            }
                        >
                            <span className="text-lg">{icon}</span>
                            {label}
                        </NavLink>
                    ))}
                </nav>
            </aside>
        </>
    );
}
