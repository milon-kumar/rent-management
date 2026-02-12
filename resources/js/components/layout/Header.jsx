import { useAuth } from '../../context/AuthContext';
import { useState, useRef, useEffect } from 'react';

export function Header() {
    const { user, logout } = useAuth();
    const [dropdown, setDropdown] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (ref.current && !ref.current.contains(e.target)) setDropdown(false);
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-end px-4 lg:px-6 sticky top-0 z-20">
            <div className="relative" ref={ref}>
                <button
                    type="button"
                    onClick={() => setDropdown(!dropdown)}
                    className="flex items-center gap-2 px-3 py-2 rounded-sm hover:bg-slate-100 transition-colors"
                >
                    <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-medium">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </span>
                    <span className="hidden sm:inline text-sm font-medium text-slate-700">{user?.name}</span>
                    <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </button>
                {dropdown && (
                    <div className="absolute right-0 mt-1 w-48 py-1 bg-white rounded-sm shadow-lg border border-slate-200">
                        <button
                            type="button"
                            onClick={() => { logout(); setDropdown(false); }}
                            className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}
