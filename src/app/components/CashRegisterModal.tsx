import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { DollarSign, X, Lock, Unlock, AlertCircle } from 'lucide-react';

const CAJAS = ['Caja 01', 'Caja 02', 'Caja 03', 'Caja 04'];

interface Props {
  onClose: () => void;
}

export function CashRegisterModal({ onClose }: Props) {
  const { cashRegister, openCashRegister, closeCashRegister, users } = useApp();
  const [balance, setBalance] = useState('');
  const [cajaId, setCajaId] = useState('Caja 01');
  const [assignedUserId, setAssignedUserId] = useState('');
  const [closingBalance, setClosingBalance] = useState('');
  const [error, setError] = useState('');

  const cashiers = users.filter(u => u.role === 'cashier');

  const handleOpen = () => {
    const val = parseFloat(balance) || 0;
    if (!cajaId) { setError('Seleccione un identificador de caja.'); return; }
    if (!assignedUserId) { setError('Seleccione el cajero asignado.'); return; }
    if (val < 0) { setError('El saldo inicial no puede ser negativo.'); return; }
    openCashRegister(val, cajaId, assignedUserId);
    onClose();
  };

  const handleClose = () => {
    const val = parseFloat(closingBalance) || 0;
    if (val < 0) { setError('El monto de cierre no puede ser negativo.'); return; }
    closeCashRegister(val);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl" style={{ background: 'var(--gold)', color: 'var(--gold-foreground)' }}>
              <DollarSign size={16} />
            </div>
            <h2 className="text-foreground">
              {cashRegister ? 'Cerrar Caja' : 'Apertura de Caja'}
            </h2>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors p-1">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {cashRegister ? (
            <>
              {/* Current register info */}
              <div className="bg-muted rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Caja:</span>
                  <span className="text-foreground">{cashRegister.cajaId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cajero asignado:</span>
                  <span className="text-foreground">{cashRegister.assignedUserName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Abierta por:</span>
                  <span className="text-foreground">{cashRegister.openedBy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Hora apertura:</span>
                  <span className="text-foreground">{formatDateTime(cashRegister.date)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Saldo inicial:</span>
                  <span className="text-foreground">{formatCurrency(cashRegister.openingBalance)}</span>
                </div>
              </div>

              <div>
                <label className="block text-foreground mb-1.5">Monto de cierre — arqueo (₲)</label>
                <input
                  type="number"
                  value={closingBalance}
                  onChange={e => { setClosingBalance(e.target.value); setError(''); }}
                  placeholder="0"
                  className="w-full px-4 py-3 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none text-lg"
                  autoFocus
                />
                <p className="text-xs text-muted-foreground mt-1">Ingrese el total de efectivo contado en caja al cierre</p>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-destructive-foreground text-sm bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                  <AlertCircle size={14} /> {error}
                </div>
              )}

              <button onClick={handleClose}
                className="w-full py-3 rounded-xl bg-destructive text-destructive-foreground hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                <Lock size={15} /> Cerrar Caja
              </button>
            </>
          ) : (
            <>
              {/* Caja ID */}
              <div>
                <label className="block text-foreground mb-1.5">
                  Identificador de Caja <span className="text-destructive-foreground">*</span>
                </label>
                <select
                  value={cajaId}
                  onChange={e => { setCajaId(e.target.value); setError(''); }}
                  className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground focus:outline-none appearance-none cursor-pointer"
                >
                  {CAJAS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Assigned user */}
              <div>
                <label className="block text-foreground mb-1.5">
                  Usuario Asignado al Turno <span className="text-destructive-foreground">*</span>
                </label>
                <select
                  value={assignedUserId}
                  onChange={e => { setAssignedUserId(e.target.value); setError(''); }}
                  className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground focus:outline-none appearance-none cursor-pointer"
                >
                  <option value="">— Seleccione cajero —</option>
                  {cashiers.map(u => (
                    <option key={u.id} value={u.id}>{u.name} (@{u.username})</option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground mt-1">Solo los usuarios con rol Cajero pueden ser asignados</p>
              </div>

              {/* Opening balance */}
              <div>
                <label className="block text-foreground mb-1.5">Saldo Inicial (₲)</label>
                <input
                  type="number"
                  value={balance}
                  onChange={e => { setBalance(e.target.value); setError(''); }}
                  placeholder="0"
                  className="w-full px-4 py-3 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none text-lg"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 text-destructive-foreground text-sm bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                  <AlertCircle size={14} /> {error}
                </div>
              )}

              <button onClick={handleOpen}
                className="w-full py-3 rounded-xl transition-opacity hover:opacity-90 flex items-center justify-center gap-2"
                style={{ background: 'var(--gold)', color: 'var(--gold-foreground)' }}>
                <Unlock size={15} /> Abrir Caja
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
