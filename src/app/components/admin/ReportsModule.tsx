import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, isToday, isThisWeek, isThisMonth } from '../../utils/formatters';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { TrendingUp, ShoppingBag, Scissors, Coffee } from 'lucide-react';

type Period = 'day' | 'week' | 'month';

const COLORS = ['#D4AF37', '#7A9E87', '#a78bfa', '#60a5fa', '#f87171'];

export function ReportsModule() {
  const { sales, stylists } = useApp();
  const [period, setPeriod] = useState<Period>('day');

  const filterSales = (p: Period) => sales.filter(s =>
    p === 'day' ? isToday(s.date) : p === 'week' ? isThisWeek(s.date) : isThisMonth(s.date)
  );

  const filtered = filterSales(period);
  const total = filtered.reduce((sum, s) => sum + s.total, 0);
  const count = filtered.length;

  // Payment breakdown
  const paymentData = [
    { name: 'Efectivo', value: filtered.filter(s => s.paymentMethod === 'efectivo' || s.paymentDetails?.cash).reduce((sum, s) => sum + (s.paymentDetails?.cash || (s.paymentMethod === 'efectivo' ? s.total : 0)), 0) },
    { name: 'Tarjeta', value: filtered.filter(s => s.paymentMethod === 'tarjeta' || s.paymentDetails?.card).reduce((sum, s) => sum + (s.paymentDetails?.card || (s.paymentMethod === 'tarjeta' ? s.total : 0)), 0) },
    { name: 'Transferencia', value: filtered.filter(s => s.paymentMethod === 'transferencia' || s.paymentDetails?.transfer).reduce((sum, s) => sum + (s.paymentDetails?.transfer || (s.paymentMethod === 'transferencia' ? s.total : 0)), 0) },
  ].filter(d => d.value > 0);

  // Stylist breakdown
  const stylistData = stylists.map(st => {
    const stTotal = filtered.reduce((sum, sale) => {
      return sum + sale.items.filter(i => i.type === 'service' && i.stylistId === st.id).reduce((s2, i) => s2 + i.price * i.quantity, 0);
    }, 0);
    return { name: st.name.split(' ')[0], value: stTotal };
  }).filter(d => d.value > 0);

  // By type
  const typeData = [
    { name: 'Servicios', value: filtered.reduce((sum, s) => sum + s.items.filter(i => i.type === 'service').reduce((s2, i) => s2 + i.price * i.quantity, 0), 0), icon: <Scissors size={14} /> },
    { name: 'Productos', value: filtered.reduce((sum, s) => sum + s.items.filter(i => i.type === 'product').reduce((s2, i) => s2 + i.price * i.quantity, 0), 0), icon: <ShoppingBag size={14} /> },
    { name: 'Artículos', value: filtered.reduce((sum, s) => sum + s.items.filter(i => i.type === 'article').reduce((s2, i) => s2 + i.price * i.quantity, 0), 0), icon: <Coffee size={14} /> },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload?.length) {
      return (
        <div className="bg-card border border-border rounded-lg px-3 py-2 text-sm">
          <p className="text-foreground">{label || payload[0].name}</p>
          <p style={{ color: 'var(--gold)' }}>{formatCurrency(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  const periods: { id: Period; label: string }[] = [
    { id: 'day', label: 'Hoy' },
    { id: 'week', label: 'Esta Semana' },
    { id: 'month', label: 'Este Mes' },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-foreground">Reportes de Ventas</h2>
        <div className="flex gap-1 bg-muted p-1 rounded-xl">
          {periods.map(p => (
            <button key={p.id} onClick={() => setPeriod(p.id)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all ${period === p.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} style={{ color: 'var(--gold)' }} />
            <span className="text-muted-foreground text-xs">Facturación Total</span>
          </div>
          <p className="text-foreground text-lg">{formatCurrency(total)}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <ShoppingBag size={16} style={{ color: 'var(--gold)' }} />
            <span className="text-muted-foreground text-xs">Ventas Realizadas</span>
          </div>
          <p className="text-foreground text-lg">{count}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} style={{ color: 'var(--gold)' }} />
            <span className="text-muted-foreground text-xs">Ticket Promedio</span>
          </div>
          <p className="text-foreground text-lg">{formatCurrency(count > 0 ? total / count : 0)}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Payment pie */}
        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-foreground text-sm mb-4">Por Método de Pago</h3>
          {paymentData.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">Sin datos</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={paymentData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {paymentData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* By type */}
        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-foreground text-sm mb-4">Por Categoría</h3>
          <div className="space-y-3">
            {typeData.map((t, i) => (
              <div key={t.name}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    {t.icon} {t.name}
                  </div>
                  <span className="text-foreground">{formatCurrency(t.value)}</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{
                    width: total > 0 ? `${(t.value / total * 100)}%` : '0%',
                    background: COLORS[i]
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stylist bar chart */}
      {stylistData.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-foreground text-sm mb-4">Facturación por Estilista</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={stylistData}>
              <XAxis dataKey="name" tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="var(--gold)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
