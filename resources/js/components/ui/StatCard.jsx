import { LucideIcon } from 'lucide-react';

export function StatCard({ label, value, sub, icon: Icon, variant = 'default' }) {
    const variants = {
        default: 'from-white to-slate-50/50 dark:from-slate-800 dark:to-slate-800/50 border-slate-200 dark:border-slate-700',
        primary: 'from-indigo-50 to-white dark:from-indigo-950/30 dark:to-slate-800 border-indigo-100 dark:border-indigo-900/50',
        success: 'from-emerald-50 to-white dark:from-emerald-950/30 dark:to-slate-800 border-emerald-100 dark:border-emerald-900/50',
        warning: 'from-amber-50 to-white dark:from-amber-950/30 dark:to-slate-800 border-amber-100 dark:border-amber-900/50',
        danger: 'from-red-50 to-white dark:from-red-950/30 dark:to-slate-800 border-red-100 dark:border-red-900/50',
    };
    const iconBg = {
        default: 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300',
        primary: 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400',
        success: 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400',
        warning: 'bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400',
        danger: 'bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400',
    };
    return (
        <div className={`rms-card rounded-sm border bg-gradient-to-br p-5 ${variants[variant]}`}>
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
                    <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900 dark:text-white rms-count">{value}</p>
                    {sub != null && sub !== '' && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}
                </div>
                {Icon && (
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-sm ${iconBg[variant]}`}>
                        <Icon className="h-6 w-6" />
                    </div>
                )}
            </div>
        </div>
    );
}
