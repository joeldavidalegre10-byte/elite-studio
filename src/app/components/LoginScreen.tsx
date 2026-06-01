import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Scissors, Eye, EyeOff, Sun, Moon } from 'lucide-react';

export function LoginScreen() {
  const { login, theme, toggleTheme } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const ok = login(username.trim(), password);
    if (!ok) setError('Usuario o contraseña incorrectos.');
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      {/* Background texture */}
      <div className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, var(--gold) 0px, var(--gold) 1px, transparent 1px, transparent 50%)`,
          backgroundSize: '20px 20px',
        }}
      />
      <div className="absolute top-4 right-4">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full border border-border text-muted-foreground hover:text-foreground transition-colors"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      <div className="relative w-full max-w-sm mx-4">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'var(--gold)', color: 'var(--gold-foreground)' }}>
            <Scissors size={28} />
          </div>
          <h1 className="text-foreground tracking-widest uppercase" style={{ letterSpacing: '0.2em' }}>
            Élite Studio
          </h1>
          <p className="text-muted-foreground text-xs mt-1 tracking-wider uppercase">Sistema de Gestión</p>
        </div>

        {/* Card */}
        <div className="bg-card border border-border rounded-2xl p-8 shadow-2xl">
          <h2 className="text-foreground mb-6 text-center">Iniciar Sesión</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-foreground mb-1.5">Usuario</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Ingrese su usuario"
                className="w-full px-4 py-2.5 bg-input-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors"
                style={{ '--tw-ring-color': 'var(--gold)' } as React.CSSProperties}
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="block text-foreground mb-1.5">Contraseña</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Ingrese su contraseña"
                  className="w-full px-4 py-2.5 pr-11 bg-input-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors"
                  autoComplete="current-password"
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {error && (
              <p className="text-sm text-destructive-foreground bg-destructive/20 border border-destructive/30 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg text-gold-foreground transition-all duration-200 disabled:opacity-60 mt-2"
              style={{ background: 'var(--gold)', color: 'var(--gold-foreground)' }}
            >
              {loading ? 'Verificando...' : 'Ingresar al Sistema'}
            </button>
          </form>
        </div>
        <p className="text-center text-muted-foreground text-xs mt-6">
          Credenciales por defecto: <span className="text-foreground">admin / admin</span>
        </p>
      </div>
    </div>
  );
}
