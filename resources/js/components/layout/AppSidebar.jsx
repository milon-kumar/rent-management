import { NavLink, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Building2,
    DoorOpen,
    Users,
    FileText,
    Wallet,
    BarChart3,
    Settings,
    ChevronLeft,
    ChevronRight,
    X,
} from 'lucide-react';

const nav = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/buildings', label: 'Buildings', icon: Building2 },
    { to: '/units', label: 'Units', icon: DoorOpen },
    { to: '/tenants', label: 'Tenants', icon: Users },
    { to: '/invoices', label: 'Invoices', icon: FileText },
    { to: '/collections', label: 'Collect payment', icon: Wallet },
    { to: '/reports', label: 'Reports', icon: BarChart3 },
    { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppSidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
    const location = useLocation();

    return (
        <>
            {mobileOpen && (
                <div className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden" onClick={onMobileClose} aria-hidden="true" />
            )}
            <aside
                className={`fixed top-0 left-0 z-50 h-full flex flex-col bg-[var(--rms-bg-sidebar)] text-slate-300 transition-all duration-300 ease-out lg:translate-x-0 ${
                    collapsed ? 'w-[72px]' : 'w-64'
                } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
            >
                <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-4">
                    {!collapsed && <span className="text-lg font-semibold text-white">RMS</span>}
                    <div className="flex items-center gap-1">
                        <button type="button" onClick={onToggle} className="hidden lg:flex h-9 w-9 items-center justify-center rounded-sm text-slate-400 hover:bg-white/10 hover:text-white transition-colors" aria-label={collapsed ? 'Expand' : 'Collapse'}>
                            {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
                        </button>
                        <button type="button" onClick={onMobileClose} className="lg:hidden h-9 w-9 flex items-center justify-center rounded-sm text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Close"><X className="h-5 w-5" /></button>
                    </div>
                </div>
                <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
                    {nav.map(({ to, label, icon: Icon }) => {
                        const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
                        return (
                            <NavLink
                                key={to}
                                to={to}
                                onClick={onMobileClose}
                                className={`flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-all ${
                                    isActive ? 'bg-indigo-500/20 text-white' : 'text-slate-400 hover:bg-white/10 hover:text-white'
                                } ${collapsed ? 'justify-center px-2' : ''}`}
                                title={collapsed ? label : undefined}
                            >
                                <Icon className="h-5 w-5 shrink-0" />
                                {!collapsed && <span>{label}</span>}
                            </NavLink>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}
