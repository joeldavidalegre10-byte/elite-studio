import { useState } from 'react';
import { useApp, Sale } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ChevronLeft, Percent, User } from 'lucide-react';

export function CommissionsModule() {
  const { stylists, sales } = useApp();
  const [selectedStylist, setSelectedStylist] = useState<string | null>(null);
  const [commission, setCommission] = useState<Record<string, number>>({});

  const getStylistServices = (stylistId: string) => {
    const result: { sale: Sale; itemName: string; price: number; date: string }[] = [];
    sales.forEach(sale => {
      sale.items.forEach(item => {
        if (item.type === 'service' && item.stylistId === stylistId) {
          for (let i = 0; i < item.quantity; i++) {
            result.push({ sale, itemName: item.name, price: item.price, date: sale.date });
          }
        }
      });
    });
    return result;
  };

  const getStylistTotal = (stylistId: string) => {
    return getStylistServices(stylistId).reduce((sum, s) => sum + s.price, 0);
  };

  const stylistData = stylists.map(s => ({
    ...s,
    services: getStylistServices(s.id),
    total: getStylistTotal(s.id),
  }));

  const selected = selectedStylist ? stylistData.find(s => s.id === selectedStylist) : null;
  const pct = commission[selectedStylist || ''] ?? 0;
  const commissionAmount = selected ? (selected.total * pct) / 100 : 0;

  if (selected) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <button
          onClick={() => setSelectedStylist(null)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-5 text-sm"
        >
          <ChevronLeft size={16} /> Volver a Estilistas
        </button>

        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-gold-foreground text-lg"
            style={{ background: 'var(--gold)' }}>
            {selected.name[0]}
          </div>
          <div>
            <h2 className="text-foreground">{selected.name}</h2>
            <p className="text-muted-foreground text-sm">{selected.services.length} servicio{selected.services.length !== 1 ? 's' : ''} realizados</p>
          </div>
        </div>

        {/* Commission calculator */}
        <div className="bg-card border rounded-xl p-5 mb-5" style={{ borderColor: 'var(--gold)', boxShadow: '0 0 0 1px color-mix(in srgb, var(--gold) 20%, transparent)' }}>
          <h3 className="text-foreground mb-4">Liquidación de Comisión</h3>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="bg-muted rounded-xl p-3 text-center">
              <p className="text-muted-foreground text-xs mb-1">Total Servicios</p>
              <p className="text-foreground">{formatCurrency(selected.total)}</p>
            </div>
            <div className="bg-muted rounded-xl p-3 text-center">
              <p className="text-muted-foreground text-xs mb-1">Comisión %</p>
              <div className="flex items-center justify-center gap-1">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={pct}
                  onChange={e => setCommission({ ...commission, [selected.id]: Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)) })}
                  className="w-14 text-center bg-input-background border border-border rounded-lg py-1 text-foreground focus:outline-none"
                />
                <Percent size={14} className="text-muted-foreground" />
              </div>
            </div>
            <div className="rounded-xl p-3 text-center" style={{ background: 'color-mix(in srgb, var(--gold) 12%, transparent)', border: '1px solid color-mix(in srgb, var(--gold) 30%, transparent)' }}>
              <p className="text-xs mb-1" style={{ color: 'var(--gold)' }}>Pago Final</p>
              <p className="text-foreground">{formatCurrency(commissionAmount)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Percent size={11} />
            <span>{formatCurrency(selected.total)} × {pct}% = {formatCurrency(commissionAmount)}</span>
          </div>
        </div>

        {/* Service list */}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-foreground text-sm">Historial de Servicios</h3>
          </div>
          {selected.services.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">No hay servicios registrados</div>
          ) : (
            <div className="divide-y divide-border">
              {selected.services.map((s, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-foreground text-sm">{s.itemName}</p>
                    <p className="text-muted-foreground text-xs">{formatDate(s.date)}</p>
                  </div>
                  <span className="text-foreground text-sm">{formatCurrency(s.price)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-foreground">Comisiones de Estilistas</h2>
        <p className="text-muted-foreground text-sm mt-0.5">Haga clic en un estilista para ver sus servicios y calcular la comisión</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {stylistData.map(s => (
          <button
            key={s.id}
            onClick={() => setSelectedStylist(s.id)}
            className="bg-card border border-border rounded-xl p-4 text-left hover:border-gold transition-all group"
            style={{ '--hover-border': 'var(--gold)' } as React.CSSProperties}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--gold)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = '')}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-gold-foreground"
                style={{ background: 'var(--gold)' }}>
                {s.name[0]}
              </div>
              <div>
                <p className="text-foreground text-sm">{s.name}</p>
                <p className="text-muted-foreground text-xs">{s.services.length} servicios</p>
              </div>
            </div>
            <div className="pt-3 border-t border-border">
              <p className="text-muted-foreground text-xs mb-0.5">Total Acumulado</p>
              <p className="text-foreground">{formatCurrency(s.total)}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
