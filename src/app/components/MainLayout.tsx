import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { SalesModule } from './sales/SalesModule';
import { SalesHistory } from './sales/SalesHistory';
import { AdminPanel } from './admin/AdminPanel';
import { InventoryModule } from './inventory/InventoryModule';
import { SettingsModule } from './SettingsModule';
import { CashRegisterModal } from './CashRegisterModal';
import {
  ShoppingCart, ClipboardList, Shield, Package, Settings,
  Scissors, LogOut, Sun, Moon, DollarSign, Unlock, Lock, Info,
} from 'lucide-react';

type Module = 'sales' | 'history' | 'admin' | 'inventory' | 'settings';

interface NavItem {
  id: Module;
  label: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'sales',     label: 'Punto de Venta',      icon: <ShoppingCart size={18} /> },
  { id: 'history',   label: 'Historial de Ventas',  icon: <ClipboardList size={18} /> },
  { id: 'admin',     label: 'Panel Admin',           icon: <Shield size={18} />,   adminOnly: true },
  { id: 'inventory', label: 'Inventario',            icon: <Package size={18} />,  adminOnly: true },
  { id: 'settings',  label: 'Configuración',         icon: <Settings size={18} />, adminOnly: true },
];

const MODULE_TITLE: Record<Module, string> = {
  sales:     'Punto de Venta',
  history:   'Historial de Ventas',
  admin:     'Panel de Administración',
  inventory: 'Inventario',
  settings:  'Configuración',
};

export function MainLayout() {
  const { currentUser, logout, theme, toggleTheme, cashRegister, activeModule, setActiveModule } = useApp();
  const [showCashModal, setShowCashModal]   = useState(false);
  const [sidebarOpen,   setSidebarOpen]     = useState(true);
  const [cajaAlert,     setCajaAlert]       = useState(false);

  const isAdmin  = currentUser?.role === 'admin';
  const active   = activeModule as Module;
  const visibleNav = NAV_ITEMS.filter(n => !n.adminOnly || isAdmin);

  // Auto-dismiss alert after 3 s
  useEffect(() => {
    if (!cajaAlert) return;
    const t = setTimeout(() => setCajaAlert(false), 3000);
    return () => clearTimeout(t);
  }, [cajaAlert]);

  const handleCashClick = () => {
    if (!isAdmin && cashRegister) {
      // Cajero: caja ya abierta → solo mostrar aviso
      setCajaAlert(true);
      return;
    }
    setShowCashModal(true);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">

      {/* ───── Sidebar ───── */}
      <aside
        className="flex flex-col flex-shrink-0 transition-all duration-300"
        style={{
          width: sidebarOpen ? '220px' : '60px',
          background: 'var(--sidebar)',
          borderRight: '1px solid var(--sidebar-border)',
        }}
      >
        {/* Logo — la tijera ES el toggle */}
        <div
          className="flex items-center gap-3 px-4 py-5 border-b"
          style={{ borderColor: 'var(--sidebar-border)' }}
        >
          <button
            onClick={() => setSidebarOpen(o => !o)}
            title={sidebarOpen ? 'Contraer menú' : 'Expandir menú'}
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-opacity hover:opacity-75 active:scale-95"
            style={{ background: 'var(--gold)', color: 'var(--gold-foreground)' }}
          >
            <Scissors size={16} />
          </button>

          {sidebarOpen && (
            <div className="overflow-hidden">
              <p className="text-xs tracking-widest uppercase" style={{ color: 'var(--gold)' }}>Élite</p>
              <p className="text-xs opacity-60" style={{ color: 'var(--sidebar-foreground)' }}>Studio</p>
            </div>
          )}
        </div>

        {/* Cash register status chip */}
        <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--sidebar-border)' }}>
          <button
            onClick={handleCashClick}
            title={cashRegister ? 'Estado de caja' : 'Abrir caja'}
            className="w-full flex items-center gap-2 px-2 py-2 rounded-lg transition-colors"
            style={{
              background: cashRegister
                ? 'rgba(0,186,124,0.10)'
                : 'color-mix(in srgb, var(--gold) 8%, transparent)',
            }}
          >
            <span className="flex-shrink-0">
              {cashRegister
                ? <Unlock size={15} className="text-chart-2" />
                : <Lock size={15} style={{ color: 'var(--gold)' }} />}
            </span>
            {sidebarOpen && (
              <span className="text-xs truncate" style={{ color: cashRegister ? 'var(--chart-2)' : 'var(--gold)' }}>
                {cashRegister ? `${cashRegister.cajaId} · Abierta` : 'Abrir Caja'}
              </span>
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {visibleNav.map(item => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveModule(item.id)}
                title={!sidebarOpen ? item.label : undefined}
                className="w-full flex items-center gap-3 px-2 py-2.5 rounded-xl text-sm transition-all"
                style={
                  isActive
                    ? {
                        background: 'color-mix(in srgb, var(--gold) 12%, transparent)',
                        color: 'var(--gold)',
                      }
                    : { color: 'var(--sidebar-foreground)', opacity: 0.55 }
                }
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.opacity = '1'; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.opacity = '0.55'; }}
              >
                <span className="flex-shrink-0">{item.icon}</span>
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom: theme toggle + user info + logout */}
        <div className="px-3 py-3 border-t space-y-0.5" style={{ borderColor: 'var(--sidebar-border)' }}>
          <button
            onClick={toggleTheme}
            title={!sidebarOpen ? (theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro') : undefined}
            className="w-full flex items-center gap-3 px-2 py-2 rounded-xl text-sm transition-all"
            style={{ color: 'var(--sidebar-foreground)', opacity: 0.55 }}
            onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '0.55')}
          >
            {theme === 'dark'
              ? <Sun  size={16} className="flex-shrink-0" />
              : <Moon size={16} className="flex-shrink-0" />}
            {sidebarOpen && <span>{theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro'}</span>}
          </button>

          {sidebarOpen && (
            <div className="px-2 py-1.5">
              <p className="text-xs truncate" style={{ color: 'var(--sidebar-foreground)' }}>{currentUser?.name}</p>
              <p className="text-xs opacity-40" style={{ color: 'var(--sidebar-foreground)' }}>
                {currentUser?.role === 'admin' ? 'Administrador' : 'Cajero'}
              </p>
            </div>
          )}

          <button
            onClick={logout}
            title={!sidebarOpen ? 'Cerrar sesión' : undefined}
            className="w-full flex items-center gap-3 px-2 py-2 rounded-xl text-sm text-red-400 transition-all"
            style={{ opacity: 0.65 }}
            onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '0.65')}
          >
            <LogOut size={16} className="flex-shrink-0" />
            {sidebarOpen && <span>Cerrar Sesión</span>}
          </button>
        </div>
      </aside>

      {/* ───── Main content ───── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-card flex-shrink-0">
          <h1 className="text-foreground">{MODULE_TITLE[active]}</h1>

          {/* Cash register button — only visible for admin in the top bar */}
          {isAdmin && (
            <button
              onClick={() => setShowCashModal(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm border border-border hover:bg-muted transition-colors"
            >
              <DollarSign size={14} style={{ color: 'var(--gold)' }} />
              <span className="text-foreground">{cashRegister ? 'Gestionar Caja' : 'Abrir Caja'}</span>
            </button>
          )}
        </header>

        {/* Module content */}
        <main className="flex-1 overflow-hidden">
          {active === 'sales'     && <SalesModule />}
          {active === 'history'   && <SalesHistory />}
          {active === 'admin'     && isAdmin && <AdminPanel />}
          {active === 'inventory' && isAdmin && <InventoryModule />}
          {active === 'settings'  && isAdmin && <SettingsModule />}
        </main>
      </div>

      {/* Cash register modal (admin only) */}
      {showCashModal && <CashRegisterModal onClose={() => setShowCashModal(false)} />}

      {/* ───── "Caja ya abierta" toast (cajero) ───── */}
      {cajaAlert && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-card border border-border rounded-2xl px-5 py-3.5 shadow-2xl pointer-events-none">
          <Info size={16} style={{ color: 'var(--gold)' }} />
          <p className="text-foreground text-sm">Su caja ya está abierta</p>
        </div>
      )}
    </div>
  );
}
