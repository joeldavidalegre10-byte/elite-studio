import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { KeyRound, Check, AlertCircle, User, Shield } from 'lucide-react';

export function SettingsModule() {
  const { currentUser, users, changePassword } = useApp();

  // Admin flow: select any user + assign new password directly
  const [selectedUserId, setSelectedUserId] = useState('');
  const [newPass,        setNewPass]        = useState('');
  const [confirmPass,    setConfirmPass]    = useState('');
  const [status,         setStatus]         = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg,       setErrorMsg]       = useState('');

  const selectedUser = users.find(u => u.id === selectedUserId);

  const reset = () => {
    setNewPass('');
    setConfirmPass('');
    setStatus('idle');
    setErrorMsg('');
  };

  const handleSave = () => {
    setStatus('idle');
    setErrorMsg('');

    if (!selectedUserId)         { setStatus('error'); setErrorMsg('Seleccione un usuario.'); return; }
    if (newPass.length < 4)      { setStatus('error'); setErrorMsg('La contraseña debe tener al menos 4 caracteres.'); return; }
    if (newPass !== confirmPass)  { setStatus('error'); setErrorMsg('Las contraseñas no coinciden.'); return; }

    changePassword(selectedUserId, newPass);
    setStatus('success');
    setNewPass('');
    setConfirmPass('');
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <div className="mb-6">
        <h2 className="text-foreground">Configuración</h2>
        <p className="text-muted-foreground text-sm mt-0.5">Gestión de contraseñas — solo administrador</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div
            className="p-2.5 rounded-xl"
            style={{ background: 'color-mix(in srgb, var(--gold) 15%, transparent)' }}
          >
            <KeyRound size={18} style={{ color: 'var(--gold)' }} />
          </div>
          <div>
            <h3 className="text-foreground">Restablecer Contraseña</h3>
            <p className="text-muted-foreground text-xs mt-0.5 flex items-center gap-1">
              <Shield size={10} /> Acceso exclusivo de administrador
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* User selector */}
          <div>
            <label className="block text-foreground mb-1.5">
              Seleccionar usuario <span className="text-destructive-foreground">*</span>
            </label>
            <div className="relative">
              <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <select
                value={selectedUserId}
                onChange={e => { setSelectedUserId(e.target.value); reset(); }}
                className="w-full pl-9 pr-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground focus:outline-none focus:border-primary appearance-none cursor-pointer"
              >
                <option value="">— Seleccione un usuario —</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} (@{u.username}) · {u.role === 'admin' ? 'Admin' : 'Cajero'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selected user info badge */}
          {selectedUser && (
            <div
              className="flex items-center gap-3 px-4 py-3 rounded-xl border"
              style={{
                borderColor: 'color-mix(in srgb, var(--gold) 30%, transparent)',
                background:  'color-mix(in srgb, var(--gold) 6%, transparent)',
              }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                style={{ background: 'var(--gold)', color: 'var(--gold-foreground)' }}
              >
                {selectedUser.name[0]}
              </div>
              <div>
                <p className="text-foreground text-sm">{selectedUser.name}</p>
                <p className="text-muted-foreground text-xs">@{selectedUser.username} · {selectedUser.role === 'admin' ? 'Administrador' : 'Cajero'}</p>
              </div>
            </div>
          )}

          {/* New password */}
          <div>
            <label className="block text-foreground mb-1.5">
              Nueva contraseña <span className="text-destructive-foreground">*</span>
            </label>
            <input
              type="password"
              value={newPass}
              onChange={e => { setNewPass(e.target.value); setStatus('idle'); }}
              placeholder="Mínimo 4 caracteres"
              disabled={!selectedUserId}
              className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary disabled:opacity-40 disabled:cursor-not-allowed"
            />
          </div>

          {/* Confirm password */}
          <div>
            <label className="block text-foreground mb-1.5">
              Confirmar nueva contraseña <span className="text-destructive-foreground">*</span>
            </label>
            <input
              type="password"
              value={confirmPass}
              onChange={e => { setConfirmPass(e.target.value); setStatus('idle'); }}
              placeholder="Repita la nueva contraseña"
              disabled={!selectedUserId}
              className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary disabled:opacity-40 disabled:cursor-not-allowed"
            />
          </div>

          {/* Feedback */}
          {status === 'error' && (
            <div className="flex items-center gap-2 px-4 py-3 bg-destructive/10 border border-destructive/20 rounded-xl">
              <AlertCircle size={14} className="text-destructive-foreground flex-shrink-0" />
              <p className="text-destructive-foreground text-sm">{errorMsg}</p>
            </div>
          )}
          {status === 'success' && (
            <div className="flex items-center gap-2 px-4 py-3 bg-chart-2/10 border border-chart-2/20 rounded-xl">
              <Check size={14} className="text-chart-2 flex-shrink-0" />
              <p className="text-chart-2 text-sm">
                Contraseña de <strong>{selectedUser?.name}</strong> actualizada exitosamente.
              </p>
            </div>
          )}

          <button
            onClick={handleSave}
            disabled={!selectedUserId || !newPass || !confirmPass}
            className="w-full py-3 rounded-xl transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{ background: 'var(--gold)', color: 'var(--gold-foreground)' }}
          >
            <KeyRound size={15} /> Establecer Nueva Contraseña
          </button>
        </div>
      </div>

      {/* Info note */}
      <p className="text-muted-foreground text-xs text-center mt-4 leading-relaxed">
        Como administrador, puede restablecer la contraseña de cualquier usuario sin necesidad de conocer la contraseña anterior.
      </p>
    </div>
  );
}
