import { Outlet, Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import LoadingOverlay from '../components/loaders/LoadingOverlay';
import { LogOut, Menu, X, Users, ClipboardList } from 'lucide-react';

export default function Layout() {
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const logout = () => { window.location.href = '/login'; };

  const menu = [
    { to: '/users', label: 'Usuarios', icon: <Users className="w-4 h-4 mr-2" /> },
    { to: '/products', label: 'Productos', icon: <ClipboardList className="w-4 h-4 mr-2" /> },
    { to: '/inventory', label: 'Inventario', icon: <ClipboardList className="w-4 h-4 mr-2" /> },
  ];

  return (
    <div className="flex min-h-screen bg-orange-50 text-slate-800">
      {/* Sidebar */}
      <aside
        className={`fixed z-30 md:static md:translate-x-0 transform transition-transform duration-300 bg-[#E55228] text-white w-64 p-5 space-y-4 shadow-lg ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold tracking-tight">Inventory App</h1>
          <button className="md:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="w-6 h-6 text-orange-100" />
          </button>
        </div>

        <nav className="space-y-2">
          {menu.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center px-3 py-2 rounded-lg transition-colors ${pathname === m.to
                ? 'bg-[#c2411e] text-white shadow-md'
                : 'hover:bg-[#c2411e]/80 text-orange-100 hover:text-white'
                }`}
            >
              {m.icon}
              {m.label}
            </Link>
          ))}
        </nav>

        <button
          onClick={logout}
          className="mt-6 flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-[#c2411e] hover:bg-[#a63617] transition-colors text-white"
        >
          <LogOut className="w-4 h-4" />
          Cerrar sesión
        </button>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="flex items-center justify-between bg-white shadow-sm px-6 py-3 border-b">
          <button className="md:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <Menu className="w-6 h-6 text-[#E55228]" />
          </button>
          <h2 className="font-semibold text-lg text-[#c2411e]">Panel principal</h2>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#E55228] text-white flex items-center justify-center font-bold">
              A
            </div>
            <span className="text-sm font-medium text-slate-700">Admin</span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <LoadingOverlay />
    </div>
  );
}
