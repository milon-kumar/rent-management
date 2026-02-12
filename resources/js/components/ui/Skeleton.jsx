export function Skeleton({ className = '', ...props }) {
    return <div className={`rms-skeleton ${className}`} {...props} />;
}

export function DashboardSkeleton() {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-28 rounded-sm" />
                ))}
            </div>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-28 rounded-sm" />
                ))}
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
                <Skeleton className="h-80 rounded-sm" />
                <Skeleton className="h-80 rounded-sm" />
            </div>
        </div>
    );
}
