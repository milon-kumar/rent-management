import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { MainLayout } from './components/layout/MainLayout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { BuildingList } from './pages/buildings/BuildingList';
import { BuildingForm } from './pages/buildings/BuildingForm';
import { BuildingEdit } from './pages/buildings/BuildingEdit';
import { UnitList } from './pages/units/UnitList';
import { UnitForm } from './pages/units/UnitForm';
import { UnitEdit } from './pages/units/UnitEdit';
import { TenantList } from './pages/tenants/TenantList';
import { TenantForm } from './pages/tenants/TenantForm';
import { TenantView } from './pages/tenants/TenantView';
import { TenantEdit } from './pages/tenants/TenantEdit';
import { InvoiceList } from './pages/invoices/InvoiceList';
import { InvoiceGenerate } from './pages/invoices/InvoiceGenerate';
import { InvoiceDetail } from './pages/invoices/InvoiceDetail';
import { InvoiceEdit } from './pages/invoices/InvoiceEdit';
import { Collections } from './pages/Collections';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';

function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
            </div>
        );
    }
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    return children;
}

export const router = createBrowserRouter([
    {
        path: '/login',
        element: <Login />,
    },
    {
        path: '/',
        element: (
            <ProtectedRoute>
                <MainLayout />
            </ProtectedRoute>
        ),
        children: [
            { index: true, element: <Dashboard /> },
            { path: 'buildings', element: <BuildingList /> },
            { path: 'buildings/new', element: <BuildingForm /> },
            { path: 'buildings/:id/edit', element: <BuildingEdit /> },
            { path: 'units', element: <UnitList /> },
            { path: 'units/new', element: <UnitForm /> },
            { path: 'units/:id/edit', element: <UnitEdit /> },
            { path: 'tenants', element: <TenantList /> },
            { path: 'tenants/new', element: <TenantForm /> },
            { path: 'tenants/:id', element: <TenantView /> },
            { path: 'tenants/:id/edit', element: <TenantEdit /> },
            { path: 'invoices', element: <InvoiceList /> },
            { path: 'invoices/generate', element: <InvoiceGenerate /> },
            { path: 'invoices/:id', element: <InvoiceDetail /> },
            { path: 'invoices/:id/edit', element: <InvoiceEdit /> },
            { path: 'collections', element: <Collections /> },
            { path: 'reports', element: <Reports /> },
            { path: 'settings', element: <Settings /> },
        ],
    },
    { path: '*', element: <Navigate to="/" replace /> },
]);
