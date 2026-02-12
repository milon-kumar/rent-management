import { useState, useRef, useEffect } from 'react';
import { Search, Bell, ChevronDown, Sun, Moon, LogOut, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export function AppHeader({ sidebarCollapsed, onMobileMenuOpen }) {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [searchFocused, setSearchFocused] = useState(false);
    const [userDropdown, setUserDropdown] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const userRef = useRef(null);
    const notifRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (userRef.current && !userRef.current.contains(e.target)) setUserDropdown(false);
            if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-4 border-b border-[var(--rms-border)] bg-[var(--rms-bg-header)] px-4 shadow-sm lg:px-6">
            <button
                type="button"
                onClick={onMobileMenuOpen}
                className="lg:hidden flex h-10 w-10 items-center justify-center rounded-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                aria-label="Open menu"
            >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>

            {/* Search */}
            <div
                className={`hidden sm:flex flex-1 max-w-md items-center gap-2 rounded-sm border bg-slate-50 dark:bg-slate-800/50 px-3 py-2 transition-all ${
                    searchFocused ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-[var(--rms-border)]'
                }`}
            >
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                    type="search"
                    placeholder="Search buildings, tenants, invoices…"
                    className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setSearchFocused(false)}
                />
            </div>

            <div className="flex items-center gap-1">
                {/* Theme toggle */}
                <button
                    type="button"
                    onClick={toggleTheme}
                    className="flex h-10 w-10 items-center justify-center rounded-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 dark:text-slate-400"
                    aria-label="Toggle theme"
                >
                    {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </button>

                {/* Notifications */}
                <div className="relative" ref={notifRef}>
                    <button
                        type="button"
                        onClick={() => setNotifOpen((o) => !o)}
                        className="relative flex h-10 w-10 items-center justify-center rounded-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 dark:text-slate-400"
                        aria-label="Notifications"
                    >
                        <Bell className="h-5 w-5" />
                        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500" />
                    </button>
                    {notifOpen && (
                        <div className="absolute right-0 mt-2 w-80 rounded-sm border border-[var(--rms-border)] bg-[var(--rms-bg-card)] py-2 shadow-lg">
                            <div className="px-4 py-2 text-sm font-medium text-slate-500 dark:text-slate-400">Notifications</div>
                            <div className="px-4 py-6 text-center text-sm text-slate-400">No new notifications</div>
                        </div>
                    )}
                </div>

                {/* User dropdown */}
                <div className="relative" ref={userRef}>
                    <button
                        type="button"
                        onClick={() => setUserDropdown((d) => !d)}
                        className="flex items-center gap-2 rounded-sm px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                    >
                        <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-indigo-500 text-sm font-medium text-white">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                        <div className="hidden md:block text-left">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">{user?.name || 'User'}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Account</p>
                        </div>
                        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${userDropdown ? 'rotate-180' : ''}`} />
                    </button>
                    {userDropdown && (
                        <div className="absolute right-0 mt-2 w-56 rounded-sm border border-[var(--rms-border)] bg-[var(--rms-bg-card)] py-2 shadow-lg">
                            <div className="border-b border-[var(--rms-border)] px-4 py-3">
                                <p className="text-sm font-medium text-slate-900 dark:text-white">{user?.name}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
                            </div>
                            <button
                                type="button"
                                className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5"
                            >
                                <User className="h-4 w-4" /> Profile
                            </button>
                            <button
                                type="button"
                                onClick={() => { logout(); setUserDropdown(false); }}
                                className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
                            >
                                <LogOut className="h-4 w-4" /> Log out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
