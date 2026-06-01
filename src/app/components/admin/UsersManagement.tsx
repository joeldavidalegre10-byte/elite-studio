import { useState } from 'react';
import { useApp, User, Stylist } from '../../context/AppContext';
import { Plus, Pencil, Trash2, X, Check, Shield, User as UserIcon, Scissors, AlertCircle, KeyRound } from 'lucide-react';

type Tab = 'users' | 'stylists';

interface UserForm {
  name: string;
  username: string;
  password: string;
  role: User['role'];
}

const emptyUserForm: UserForm = { name: '', username: '', password: '', role: 'cashier' };

interface UserModalProps {
  title: string;
  initial?: UserForm;
  isEdit?: boolean;
  onSave: (form: UserForm) => void;
  onClose: () => void;
}

function UserModal({ title, initial, isEdit, onSave, onClose }: UserModalProps) {
  const [form, setForm] = useState<UserForm>(initial || emptyUserForm);
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!form.name.trim()) { setError('El nombre es obligatorio.'); return; }
    if (!form.username.trim()) { setError('El usuario es obligatorio.'); return; }
    if (!isEdit && !form.password) { setError('La contraseña es obligatoria para usuarios nuevos.'); return; }
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="text-foreground">{title}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <div>
            <label className="block text-foreground mb-1.5">Nombre completo <span className="text-destructive-foreground">*</span></label>
            <input value={form.name} onChange={e => { setForm({ ...form, name: e.target.value }); setError(''); }}
              placeholder="Ej: Juan Pérez" autoFocus
              className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-foreground mb-1.5">Nombre de usuario <span className="text-destructive-foreground">*</span></label>
            <input value={form.username} onChange={e => { setForm({ ...form, username: e.target.value }); setError(''); }}
              placeholder="Ej: cajero3"
              className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-foreground mb-1.5">
              {isEdit ? 'Nueva contraseña (dejar vacío para mantener)' : <>Contraseña <span className="text-destructive-foreground">*</span></>}
            </label>
            <input type="password" value={form.password} onChange={e => { setForm({ ...form, password: e.target.value }); setError(''); }}
              placeholder={isEdit ? 'Dejar en blanco para no cambiar' : 'Mínimo 4 caracteres'}
              className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-foreground mb-1.5">Rol</label>
            <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value as User['role'] })}
              className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground focus:outline-none appearance-none cursor-pointer">
              <option value="cashier">Cajero</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
          {error && (
            <div className="flex items-center gap-2 text-destructive-foreground text-sm bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
              <AlertCircle size={13} /> {error}
            </div>
          )}
          <div className="flex gap-2 pt-1">
            <button onClick={handleSave}
              className="flex-1 py-2.5 rounded-xl text-sm text-gold-foreground flex items-center justify-center gap-1.5"
              style={{ background: 'var(--gold)' }}>
              <Check size={14} /> Guardar
            </button>
            <button onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm border border-border text-foreground hover:bg-muted transition-colors">
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function UsersManagement() {
  const { users, stylists, currentUser, addUser, updateUser, deleteUser, addStylist, updateStylist, deleteStylist, changePassword } = useApp();
  const [tab, setTab] = useState<Tab>('users');

  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [editingStylist, setEditingStylist] = useState<Stylist | null>(null);
  const [newStylist, setNewStylist] = useState(false);
  const [stylistName, setStylistName] = useState('');

  const [resetPassUser, setResetPassUser] = useState<User | null>(null);
  const [newPass, setNewPass] = useState('');
  const [resetError, setResetError] = useState('');

  const handleSaveUser = (form: UserForm) => {
    if (editingUser) {
      updateUser({ ...editingUser, name: form.name, username: form.username, role: form.role, ...(form.password ? { password: form.password } : {}) });
      setEditingUser(null);
    } else {
      addUser({ name: form.name, username: form.username, password: form.password, role: form.role });
      setShowAddUserModal(false);
    }
  };

  const saveStylist = () => {
    if (!stylistName.trim()) return;
    if (editingStylist) {
      updateStylist({ ...editingStylist, name: stylistName });
    } else {
      addStylist(stylistName.trim());
    }
    setEditingStylist(null);
    setNewStylist(false);
    setStylistName('');
  };

  const handleResetPass = () => {
    if (!resetPassUser || !newPass) return;
    if (newPass.length < 4) { setResetError('La contraseña debe tener al menos 4 caracteres.'); return; }
    changePassword(resetPassUser.id, newPass);
    setResetPassUser(null);
    setNewPass('');
    setResetError('');
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-foreground">Usuarios y Personal</h2>
        {tab === 'users' && (
          <button onClick={() => setShowAddUserModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-gold-foreground"
            style={{ background: 'var(--gold)' }}>
            <Plus size={15} /> Nuevo Usuario
          </button>
        )}
        {tab === 'stylists' && (
          <button onClick={() => { setNewStylist(true); setStylistName(''); setEditingStylist(null); }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-gold-foreground"
            style={{ background: 'var(--gold)' }}>
            <Plus size={15} /> Nuevo Estilista
          </button>
        )}
      </div>

      <div className="flex gap-1 bg-muted p-1 rounded-xl mb-6 w-fit">
        {([['users', 'Usuarios del Sistema', <UserIcon size={14} />], ['stylists', 'Estilistas', <Scissors size={14} />]] as const).map(([id, label, icon]) => (
          <button key={id} onClick={() => setTab(id as Tab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${tab === id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
            {icon} {label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="space-y-2">
          {users.map(u => (
            <div key={u.id} className="bg-card border border-border rounded-xl px-4 py-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm text-gold-foreground flex-shrink-0"
                style={{ background: u.role === 'admin' ? 'var(--gold)' : 'var(--muted-foreground)' }}>
                {u.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-foreground text-sm">{u.name}</span>
                  {u.role === 'admin' && (
                    <span className="text-xs px-1.5 py-0.5 rounded flex items-center gap-1"
                      style={{ background: 'color-mix(in srgb, var(--gold) 15%, transparent)', color: 'var(--gold)' }}>
                      <Shield size={10} /> Admin
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground text-xs">@{u.username}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => { setResetPassUser(u); setNewPass(''); setResetError(''); }}
                  className="p-1.5 text-muted-foreground hover:text-foreground transition-colors" title="Restablecer contraseña">
                  <KeyRound size={14} />
                </button>
                <button onClick={() => setEditingUser(u)}
                  className="p-1.5 text-muted-foreground hover:text-foreground transition-colors">
                  <Pencil size={14} />
                </button>
                {u.id !== currentUser?.id && u.role !== 'admin' && (
                  <button onClick={() => deleteUser(u.id)}
                    className="p-1.5 text-muted-foreground hover:text-destructive-foreground transition-colors">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'stylists' && (
        <div className="space-y-2">
          {stylists.map(s => (
            <div key={s.id} className="bg-card border border-border rounded-xl px-4 py-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-gold-foreground flex-shrink-0"
                style={{ background: 'var(--gold)' }}>
                {s.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                {editingStylist?.id === s.id ? (
                  <div className="flex items-center gap-2">
                    <input value={stylistName} onChange={e => setStylistName(e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-input-background border border-border rounded-lg text-foreground text-sm focus:outline-none"
                      autoFocus />
                    <button onClick={saveStylist} className="p-1.5 transition-colors" style={{ color: 'var(--gold)' }}><Check size={16} /></button>
                    <button onClick={() => { setEditingStylist(null); setStylistName(''); }}
                      className="p-1.5 text-muted-foreground hover:text-foreground"><X size={16} /></button>
                  </div>
                ) : (
                  <span className="text-foreground text-sm">{s.name}</span>
                )}
              </div>
              {(!editingStylist || editingStylist.id !== s.id) && (
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => { setEditingStylist(s); setStylistName(s.name); setNewStylist(false); }}
                    className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"><Pencil size={14} /></button>
                  <button onClick={() => deleteStylist(s.id)}
                    className="p-1.5 text-muted-foreground hover:text-destructive-foreground transition-colors"><Trash2 size={14} /></button>
                </div>
              )}
            </div>
          ))}

          {newStylist && (
            <div className="mt-2 flex items-center gap-2">
              <input value={stylistName} onChange={e => setStylistName(e.target.value)}
                placeholder="Nombre del estilista"
                className="flex-1 px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground text-sm focus:outline-none focus:border-primary"
                autoFocus />
              <button onClick={saveStylist}
                className="px-4 py-2.5 rounded-xl text-sm text-gold-foreground"
                style={{ background: 'var(--gold)' }}>
                Guardar
              </button>
              <button onClick={() => { setNewStylist(false); setStylistName(''); }}
                className="px-4 py-2.5 rounded-xl text-sm border border-border text-foreground hover:bg-muted">
                Cancelar
              </button>
            </div>
          )}
        </div>
      )}

      {/* Add/Edit user modal */}
      {showAddUserModal && (
        <UserModal title="Nuevo Usuario" onSave={handleSaveUser} onClose={() => setShowAddUserModal(false)} />
      )}
      {editingUser && (
        <UserModal
          title="Editar Usuario"
          isEdit
          initial={{ name: editingUser.name, username: editingUser.username, password: '', role: editingUser.role }}
          onSave={handleSaveUser}
          onClose={() => setEditingUser(null)}
        />
      )}

      {/* Reset password modal */}
      {resetPassUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-foreground">Restablecer Contraseña</h3>
              <button onClick={() => setResetPassUser(null)} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>
            <p className="text-muted-foreground text-sm mb-3">Usuario: <strong className="text-foreground">@{resetPassUser.username}</strong></p>
            <input type="password" value={newPass} onChange={e => { setNewPass(e.target.value); setResetError(''); }}
              placeholder="Nueva contraseña" autoFocus
              className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground text-sm focus:outline-none mb-2" />
            {resetError && (
              <p className="text-destructive-foreground text-xs mb-2">{resetError}</p>
            )}
            <div className="flex gap-2">
              <button onClick={handleResetPass} disabled={!newPass}
                className="flex-1 py-2.5 rounded-xl text-sm text-gold-foreground disabled:opacity-40"
                style={{ background: 'var(--gold)' }}>
                Restablecer
              </button>
              <button onClick={() => setResetPassUser(null)}
                className="flex-1 py-2.5 rounded-xl text-sm border border-border text-foreground hover:bg-muted">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
