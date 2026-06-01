import { useState } from 'react';
import { CommissionsModule } from './CommissionsModule';
import { UsersManagement } from './UsersManagement';
import { ReportsModule } from './ReportsModule';
import { CashAudit } from './CashAudit';
import { DollarSign, Users, BarChart2, ClipboardList } from 'lucide-react';

type AdminTab = 'commissions' | 'users' | 'reports' | 'audit';

const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
  { id: 'commissions', label: 'Comisiones', icon: <DollarSign size={15} /> },
  { id: 'users', label: 'Usuarios', icon: <Users size={15} /> },
  { id: 'reports', label: 'Reportes', icon: <BarChart2 size={15} /> },
  { id: 'audit', label: 'Auditoría Caja', icon: <ClipboardList size={15} /> },
];

export function AdminPanel() {
  const [activeTab, setActiveTab] = useState<AdminTab>('commissions');

  return (
    <div className="flex h-full flex-col">
      {/* Sub-tabs */}
      <div className="flex gap-1 px-4 pt-4 border-b border-border">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-t-lg border-b-2 transition-all -mb-px ${
              activeTab === tab.id
                ? 'text-foreground border-gold'
                : 'text-muted-foreground border-transparent hover:text-foreground'
            }`}
            style={activeTab === tab.id ? { borderBottomColor: 'var(--gold)' } : {}}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'commissions' && <CommissionsModule />}
        {activeTab === 'users' && <UsersManagement />}
        {activeTab === 'reports' && <ReportsModule />}
        {activeTab === 'audit' && <CashAudit />}
      </div>
    </div>
  );
}
