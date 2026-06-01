import { useState } from 'react';
import { useApp, Sale } from '../../context/AppContext';
import { formatCurrency, formatDateTime, isToday, isThisWeek, isThisMonth } from '../../utils/formatters';
import { Trash2, X, ShieldAlert, ChevronDown, ChevronUp, Lock } from 'lucide-react';

type Period = 'day' | 'week' | 'month';

const PERIOD_LABELS: Record<Period, string> = {
  day:   'Ventas del Día',
  week:  'Ventas de la Semana',
  month: 'Ventas del Mes',
};

function filterByPeriod(sales: Sale[], period: Period) {
  return sales.filter(s =>
    period === 'day'  ? isToday(s.date) :
    period === 'week' ? isThisWeek(s.date) :
    isThisMonth(s.date)
  );
}

const PM_LABEL: Record<string, string> = {
  efectivo:      'Efectivo',
  tarjeta:       'Tarjeta',
  transferencia: 'Transf.',
  mixto:         'Mixto',
};

const PM_COLOR: Record<string, string> = {
  efectivo:      '#00BA7C',
  tarjeta:       '#1D9BF0',
  transferencia: '#7856FF',
  mixto:         '#FF7A00',
};

export function SalesHistory() {
  const { sales, deleteSale, currentUser } = useApp();
  const isAdmin = currentUser?.role === 'admin';

  // Cajeros solo pueden ver "hoy" y no pueden cambiar de período
  const [period, setPeriod] = useState<Period>('day');
  const effectivePeriod: Period = isAdmin ? period : 'day';

  const [deleteTarget, setDeleteTarget] = useState<Sale | null>(null);
  const [adminUser,    setAdminUser]    = useState('');
  const [adminPass,    setAdminPass]    = useState('');
  const [deleteError,  setDeleteError]  = useState('');
  const [expandedId,   setExpandedId]   = useState<string | null>(null);

  const filtered = filterByPeriod(
    [...sales].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    effectivePeriod
  );
  const periodTotal = filtered.reduce((sum, s) => sum + s.total, 0);

  const handleDelete = () => {
    if (!deleteTarget) return;
    const ok = deleteSale(deleteTarget.id, adminUser.trim(), adminPass);
    if (ok) {
      setDeleteTarget(null);
      setAdminUser('');
      setAdminPass('');
      setDeleteError('');
    } else {
      setDeleteError('Credenciales de administrador incorrectas.');
    }
  };

  const periods: { id: Period; label: string }[] = [
    { id: 'day',   label: 'Hoy'    },
    { id: 'week',  label: 'Semana' },
    { id: 'month', label: 'Mes'    },
  ];

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <div>
            <h2 className="text-foreground">{PERIOD_LABELS[effectivePeriod]}</h2>
            <p className="text-muted-foreground text-sm mt-0.5">
              {filtered.length} venta{filtered.length !== 1 ? 's' : ''} · Total:{' '}
              <span className="text-foreground font-medium">{formatCurrency(periodTotal)}</span>
            </p>
          </div>

          {/* Period selector — solo admin */}
          {isAdmin ? (
            <div className="flex gap-1 bg-muted p-1 rounded-xl">
              {periods.map(p => (
                <button
                  key={p.id}
                  onClick={() => setPeriod(p.id)}
                  className={`px-4 py-2 rounded-lg text-sm transition-all ${
                    period === p.id
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          ) : (
            /* Cajero: badge de restricción */
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-muted-foreground text-xs">
              <Lock size={12} />
              Solo ventas del día actual
            </div>
          )}
        </div>

        {/* Sales list */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p>No hay ventas registradas en este período.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(sale => (
              <div key={sale.id} className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-foreground text-sm">{formatDateTime(sale.date)}</span>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{
                          background: PM_COLOR[sale.paymentMethod] + '22',
                          color:      PM_COLOR[sale.paymentMethod],
                        }}
                      >
                        {PM_LABEL[sale.paymentMethod]}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      {sale.cashierName} · {sale.items.length} ítem{sale.items.length !== 1 ? 's' : ''}
                    </p>
                  </div>

                  <span className="text-foreground font-medium text-sm">{formatCurrency(sale.total)}</span>

                  <button
                    onClick={() => setExpandedId(expandedId === sale.id ? null : sale.id)}
                    className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {expandedId === sale.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>

                  <button
                    onClick={() => { setDeleteTarget(sale); setDeleteError(''); }}
                    className="p-1.5 text-muted-foreground hover:text-destructive-foreground transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                {expandedId === sale.id && (
                  <div className="border-t border-border px-4 py-3 bg-muted/40">
                    <div className="space-y-1.5">
                      {sale.items.map(item => (
                        <div key={item.cartId} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            {item.name}{item.quantity > 1 ? ` ×${item.quantity}` : ''}
                            {item.stylistName ? ` · ${item.stylistName}` : ''}
                          </span>
                          <span className="text-foreground">{formatCurrency(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Efectivo: mostrar monto recibido si aplica */}
                    {sale.paymentMethod === 'efectivo' &&
                      sale.paymentDetails?.cash &&
                      sale.paymentDetails.cash > sale.total && (
                        <div className="mt-2 pt-2 border-t border-border text-xs flex justify-between text-muted-foreground">
                          <span>Monto recibido</span>
                          <span>{formatCurrency(sale.paymentDetails.cash)}</span>
                        </div>
                    )}

                    {/* Mixto: desglose */}
                    {sale.paymentMethod === 'mixto' && sale.paymentDetails && (
                      <div className="mt-2 pt-2 border-t border-border space-y-1 text-xs text-muted-foreground">
                        {sale.paymentDetails.cash     ? <div className="flex justify-between"><span>Efectivo</span><span>{formatCurrency(sale.paymentDetails.cash)}</span></div>     : null}
                        {sale.paymentDetails.card     ? <div className="flex justify-between"><span>Tarjeta</span><span>{formatCurrency(sale.paymentDetails.card)}</span></div>     : null}
                        {sale.paymentDetails.transfer ? <div className="flex justify-between"><span>Transferencia</span><span>{formatCurrency(sale.paymentDetails.transfer)}</span></div> : null}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl">
            <div className="p-5 text-center">
              <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3">
                <ShieldAlert size={22} className="text-destructive-foreground" />
              </div>
              <h3 className="text-foreground mb-1">Anular Venta</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Esta acción requiere autorización del administrador.
              </p>
              <div className="space-y-2.5 text-left">
                <input
                  type="text"
                  value={adminUser}
                  onChange={e => setAdminUser(e.target.value)}
                  placeholder="Usuario administrador"
                  className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none text-sm"
                />
                <input
                  type="password"
                  value={adminPass}
                  onChange={e => setAdminPass(e.target.value)}
                  placeholder="Contraseña administrador"
                  className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none text-sm"
                />
                {deleteError && <p className="text-destructive-foreground text-xs">{deleteError}</p>}
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => { setDeleteTarget(null); setAdminUser(''); setAdminPass(''); setDeleteError(''); }}
                  className="flex-1 py-2.5 rounded-xl border border-border text-foreground text-sm hover:bg-muted transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 py-2.5 rounded-xl bg-destructive text-destructive-foreground text-sm hover:opacity-90 transition-opacity"
                >
                  Anular
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
