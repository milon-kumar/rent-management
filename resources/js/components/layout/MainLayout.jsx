import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';

export function MainLayout() {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-[var(--rms-bg-page)]">
            <AppSidebar
                collapsed={sidebarCollapsed}
                onToggle={() => setSidebarCollapsed((c) => !c)}
                mobileOpen={mobileMenuOpen}
                onMobileClose={() => setMobileMenuOpen(false)}
            />
            <div
                className={`flex flex-1 flex-col min-w-0 transition-[margin] duration-300 ${
                    sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
                }`}
            >
                <AppHeader sidebarCollapsed={sidebarCollapsed} onMobileMenuOpen={() => setMobileMenuOpen(true)} />
                <main className="flex-1 p-4 sm:p-6 overflow-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
