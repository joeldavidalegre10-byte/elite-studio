import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { Lock, Unlock, TrendingUp, TrendingDown, Minus } from 'lucide-react';

export function CashAudit() {
  const { cashRegisters, sales } = useApp();
  const sorted = [...cashRegisters].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getSalesForRegister = (reg: (typeof cashRegisters)[0]) => {
    const openDate = new Date(reg.date);
    const closeDate = reg.closedAt ? new Date(reg.closedAt) : new Date();
    return sales.filter(s => {
      const d = new Date(s.date);
      return d >= openDate && d <= closeDate;
    });
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-foreground">Auditoría de Caja</h2>
        <p className="text-muted-foreground text-sm mt-0.5">Registro histórico de aperturas y cierres de caja</p>
      </div>

      {sorted.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Lock size={32} className="mx-auto mb-3 opacity-30" />
          <p>No hay registros de caja aún.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map(reg => {
            const regSales = getSalesForRegister(reg);
            const totalSales = regSales.reduce((s, sale) => s + sale.total, 0);
            const expected = reg.openingBalance + totalSales;
            const diff = reg.difference;

            return (
              <div key={reg.id} className="bg-card border border-border rounded-xl overflow-hidden">
                {/* Header */}
                <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${reg.status === 'open' ? 'bg-green-500/20' : 'bg-muted'}`}>
                    {reg.status === 'open'
                      ? <Unlock size={14} className="text-green-400" />
                      : <Lock size={14} className="text-muted-foreground" />
                    }
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-foreground text-sm font-medium">{reg.cajaId || 'Caja'}</span>
                      <span className="text-muted-foreground text-sm">·</span>
                      <span className="text-foreground text-sm">{formatDateTime(reg.date)}</span>
                      {reg.status === 'open' && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">Abierta</span>
                      )}
                    </div>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      Abierta por: {reg.openedBy}
                      {reg.assignedUserName ? ` · Cajero asignado: ${reg.assignedUserName}` : ''}
                    </p>
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-0 divide-x divide-border">
                  <div className="px-4 py-3">
                    <p className="text-muted-foreground text-xs mb-0.5">Saldo Inicial</p>
                    <p className="text-foreground text-sm">{formatCurrency(reg.openingBalance)}</p>
                  </div>
                  <div className="px-4 py-3">
                    <p className="text-muted-foreground text-xs mb-0.5">Ventas del Turno</p>
                    <p className="text-sm" style={{ color: 'var(--gold)' }}>{formatCurrency(totalSales)}</p>
                    <p className="text-muted-foreground text-xs">{regSales.length} ventas</p>
                  </div>
                  <div className="px-4 py-3">
                    <p className="text-muted-foreground text-xs mb-0.5">Cierre Declarado</p>
                    <p className="text-foreground text-sm">
                      {reg.closingBalance !== undefined ? formatCurrency(reg.closingBalance) : '—'}
                    </p>
                    {reg.closedBy && <p className="text-muted-foreground text-xs">por {reg.closedBy}</p>}
                  </div>
                  <div className="px-4 py-3">
                    <p className="text-muted-foreground text-xs mb-0.5">Diferencia</p>
                    {diff !== undefined ? (
                      <div className="flex items-center gap-1">
                        {diff > 0 ? <TrendingUp size={14} className="text-green-400" /> : diff < 0 ? <TrendingDown size={14} className="text-red-400" /> : <Minus size={14} className="text-muted-foreground" />}
                        <span className={`text-sm ${diff > 0 ? 'text-green-400' : diff < 0 ? 'text-red-400' : 'text-muted-foreground'}`}>
                          {diff > 0 ? '+' : ''}{formatCurrency(diff)}
                        </span>
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-sm">—</p>
                    )}
                  </div>
                </div>

                {reg.closedAt && (
                  <div className="px-5 py-2 border-t border-border bg-muted/30">
                    <p className="text-muted-foreground text-xs">Cerrada: {formatDateTime(reg.closedAt)}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
