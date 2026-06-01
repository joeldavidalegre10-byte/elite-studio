import { useState, useRef } from 'react';
import { useApp, CartItem, PaymentMethod, Sale } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import {
  Search, ShoppingCart, Trash2, Plus, Minus, CreditCard,
  Banknote, ArrowLeftRight, Layers, Package, Coffee, Scissors, X, CheckCircle, User, Lock,
  ArrowDown
} from 'lucide-react';

type TabType = 'services' | 'products' | 'articles';

interface PaymentState {
  cash: string;
  card: string;
  transfer: string;
}

export function SalesModule() {
  const { cashRegister, currentUser, services, products, articles, stylists, addSale } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('services');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [lastChange, setLastChange] = useState<number | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo');
  const [paymentState, setPaymentState] = useState<PaymentState>({ cash: '', card: '', transfer: '' });
  const [montoRecibido, setMontoRecibido] = useState('');
  const [pendingStylistItem, setPendingStylistItem] = useState<{ id: string; name: string; price: number } | null>(null);
  const [selectedStylist, setSelectedStylist] = useState('');
  const [success, setSuccess] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const isBlocked = currentUser?.role === 'cashier' && !cashRegister;
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const montoNum = parseFloat(montoRecibido) || 0;
  const vuelto = montoNum - cartTotal;

  const filterItems = <T extends { name: string; barcode: string }>(items: T[]) => {
    if (!search) return items;
    const q = search.toLowerCase();
    return items.filter(i => i.name.toLowerCase().includes(q) || i.barcode.toLowerCase().includes(q));
  };

  const addToCart = (id: string, type: CartItem['type'], name: string, price: number, stylistId?: string, stylistName?: string) => {
    if (cart.length === 0) setLastChange(null);
    const existing = cart.find(c => c.id === id && c.type === type && c.stylistId === stylistId);
    if (existing) {
      setCart(cart.map(c => c.cartId === existing.cartId ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      const cartId = `${id}-${stylistId || 'none'}-${Date.now()}`;
      setCart(prev => [...prev, { cartId, id, type, name, price, quantity: 1, stylistId, stylistName }]);
    }
  };

  const handleServiceClick = (id: string, name: string, price: number) => {
    setPendingStylistItem({ id, name, price });
    setSelectedStylist('');
  };

  const confirmStylist = () => {
    if (!pendingStylistItem || !selectedStylist) return;
    const stylist = stylists.find(s => s.id === selectedStylist);
    addToCart(pendingStylistItem.id, 'service', pendingStylistItem.name, pendingStylistItem.price, stylist?.id, stylist?.name);
    setPendingStylistItem(null);
    setSelectedStylist('');
  };

  const removeFromCart = (cartId: string) => setCart(cart.filter(c => c.cartId !== cartId));

  const updateQty = (cartId: string, delta: number) => {
    setCart(cart.map(c => {
      if (c.cartId !== cartId) return c;
      const newQty = c.quantity + delta;
      return newQty <= 0 ? null : { ...c, quantity: newQty };
    }).filter(Boolean) as CartItem[]);
  };

  const getMixedTotal = () => {
    return (parseFloat(paymentState.cash) || 0) + (parseFloat(paymentState.card) || 0) + (parseFloat(paymentState.transfer) || 0);
  };

  const canCompleteSale = () => {
    if (cart.length === 0) return false;
    if (paymentMethod === 'efectivo') return montoNum >= cartTotal;
    if (paymentMethod === 'mixto') return getMixedTotal() >= cartTotal;
    return true;
  };

  const completeSale = () => {
    if (!canCompleteSale() || !currentUser) return;
    const paymentDetails: Sale['paymentDetails'] = {};
    if (paymentMethod === 'efectivo') {
      paymentDetails.cash = montoNum;
      setLastChange(vuelto);
    } else if (paymentMethod === 'tarjeta') {
      paymentDetails.card = cartTotal;
    } else if (paymentMethod === 'transferencia') {
      paymentDetails.transfer = cartTotal;
    } else {
      paymentDetails.cash = parseFloat(paymentState.cash) || 0;
      paymentDetails.card = parseFloat(paymentState.card) || 0;
      paymentDetails.transfer = parseFloat(paymentState.transfer) || 0;
    }
    addSale({
      date: new Date().toISOString(),
      items: cart,
      total: cartTotal,
      paymentMethod,
      paymentDetails,
      cashierId: currentUser.id,
      cashierName: currentUser.name,
    });
    setCart([]);
    setShowPayment(false);
    setPaymentState({ cash: '', card: '', transfer: '' });
    setMontoRecibido('');
    setPaymentMethod('efectivo');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2500);
  };

  if (isBlocked) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-6 text-center p-8">
        <div className="w-20 h-20 rounded-full flex items-center justify-center border-2 border-border">
          <Lock size={32} className="text-muted-foreground" />
        </div>
        <div>
          <h2 className="text-foreground mb-2">Caja no habilitada</h2>
          <p className="text-muted-foreground max-w-xs">El administrador debe realizar la <strong>Apertura de Caja</strong> antes de iniciar las operaciones de venta.</p>
        </div>
      </div>
    );
  }

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'services', label: 'Servicios', icon: <Scissors size={15} /> },
    { id: 'products', label: 'Productos', icon: <Package size={15} /> },
    { id: 'articles', label: 'Artículos', icon: <Coffee size={15} /> },
  ];

  const pmethods: { id: PaymentMethod; label: string; icon: React.ReactNode }[] = [
    { id: 'efectivo', label: 'Efectivo', icon: <Banknote size={15} /> },
    { id: 'tarjeta', label: 'Tarjeta', icon: <CreditCard size={15} /> },
    { id: 'transferencia', label: 'Transf.', icon: <ArrowLeftRight size={15} /> },
    { id: 'mixto', label: 'Mixto', icon: <Layers size={15} /> },
  ];

  return (
    <div className="flex h-full gap-0 overflow-hidden">
      {/* Left: Item selection */}
      <div className="flex-1 flex flex-col gap-3 p-4 min-w-0 border-r border-border">
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={searchRef}
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre o código de barras..."
            className="w-full pl-10 pr-4 py-2.5 bg-muted border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
          />
        </div>

        <div className="flex gap-1 bg-muted p-1 rounded-xl">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm transition-all ${
                activeTab === tab.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 lg:grid-cols-3 gap-2 content-start">
          {activeTab === 'services' && filterItems(services).map(item => (
            <button key={item.id} onClick={() => handleServiceClick(item.id, item.name, item.price)}
              className="bg-card border border-border rounded-xl p-3 text-left hover:border-primary transition-all">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center mb-2"
                style={{ background: 'color-mix(in srgb, var(--gold) 15%, transparent)' }}>
                <Scissors size={13} style={{ color: 'var(--gold)' }} />
              </div>
              <p className="text-foreground text-sm leading-tight mb-0.5">{item.name}</p>
              <p className="text-xs text-muted-foreground mb-1">{item.barcode}</p>
              <p className="text-sm font-medium" style={{ color: 'var(--gold)' }}>{formatCurrency(item.price)}</p>
            </button>
          ))}
          {activeTab === 'products' && filterItems(products).map(item => (
            <button key={item.id} onClick={() => addToCart(item.id, 'product', item.name, item.price)}
              className="bg-card border border-border rounded-xl p-3 text-left hover:border-primary transition-all">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center mb-2 bg-chart-2/10">
                <Package size={13} className="text-chart-2" />
              </div>
              <p className="text-foreground text-sm leading-tight mb-0.5">{item.name}</p>
              <p className="text-xs text-muted-foreground mb-1">{item.barcode} · Stock: {item.stock}</p>
              <p className="text-sm font-medium" style={{ color: 'var(--gold)' }}>{formatCurrency(item.price)}</p>
            </button>
          ))}
          {activeTab === 'articles' && filterItems(articles).map(item => (
            <button key={item.id} onClick={() => addToCart(item.id, 'article', item.name, item.price)}
              className="bg-card border border-border rounded-xl p-3 text-left hover:border-primary transition-all">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center mb-2 bg-chart-5/10">
                <Coffee size={13} className="text-chart-5" />
              </div>
              <p className="text-foreground text-sm leading-tight mb-0.5">{item.name}</p>
              <p className="text-xs text-muted-foreground mb-1">{item.barcode} · Stock: {item.stock}</p>
              <p className="text-sm font-medium" style={{ color: 'var(--gold)' }}>{formatCurrency(item.price)}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Cart */}
      <div className="w-80 flex flex-col bg-card">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <ShoppingCart size={16} style={{ color: 'var(--gold)' }} />
          <h3 className="text-foreground">Carrito</h3>
          {cart.length > 0 && (
            <span className="ml-auto text-xs px-2 py-0.5 rounded-full text-gold-foreground" style={{ background: 'var(--gold)' }}>
              {cart.reduce((s, c) => s + c.quantity, 0)}
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-center py-8">
              <ShoppingCart size={28} className="text-muted-foreground opacity-30" />
              <p className="text-muted-foreground text-sm">El carrito está vacío</p>
            </div>
          ) : cart.map(item => (
            <div key={item.cartId} className="bg-muted rounded-xl p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-foreground text-sm leading-tight truncate">{item.name}</p>
                  {item.stylistName && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <User size={10} /> {item.stylistName}
                    </p>
                  )}
                </div>
                <button onClick={() => removeFromCart(item.cartId)} className="text-muted-foreground hover:text-destructive-foreground transition-colors">
                  <X size={13} />
                </button>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-1">
                  <button onClick={() => updateQty(item.cartId, -1)} className="w-6 h-6 flex items-center justify-center rounded-md bg-card text-muted-foreground hover:text-foreground">
                    <Minus size={11} />
                  </button>
                  <span className="text-foreground text-sm w-6 text-center">{item.quantity}</span>
                  <button onClick={() => updateQty(item.cartId, 1)} className="w-6 h-6 flex items-center justify-center rounded-md bg-card text-muted-foreground hover:text-foreground">
                    <Plus size={11} />
                  </button>
                </div>
                <span className="text-sm font-medium" style={{ color: 'var(--gold)' }}>{formatCurrency(item.price * item.quantity)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Last change indicator — persists between sales */}
        {lastChange !== null && cart.length === 0 && (
          <div className="mx-3 mb-2 px-3 py-2.5 rounded-xl border flex items-center justify-between"
            style={{ borderColor: 'var(--gold)', background: 'color-mix(in srgb, var(--gold) 8%, transparent)' }}>
            <div className="flex items-center gap-2">
              <ArrowDown size={14} style={{ color: 'var(--gold)' }} />
              <span className="text-xs text-muted-foreground">Último Vuelto</span>
            </div>
            <span className="font-medium text-sm" style={{ color: 'var(--gold)' }}>{formatCurrency(lastChange)}</span>
          </div>
        )}

        <div className="p-4 border-t border-border space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground text-sm">Total</span>
            <span className="text-xl text-foreground font-medium">{formatCurrency(cartTotal)}</span>
          </div>
          <button
            disabled={cart.length === 0}
            onClick={() => setShowPayment(true)}
            className="w-full py-3 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed text-gold-foreground"
            style={{ background: 'var(--gold)' }}
          >
            Cobrar
          </button>
        </div>
      </div>

      {/* Stylist selector modal */}
      {pendingStylistItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div>
                <h3 className="text-foreground">Asignar Estilista</h3>
                <p className="text-muted-foreground text-xs mt-0.5">{pendingStylistItem.name} · {formatCurrency(pendingStylistItem.price)}</p>
              </div>
              <button onClick={() => setPendingStylistItem(null)} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-3">
              <div className="space-y-2">
                {stylists.filter(s => s.active).map(s => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedStylist(s.id)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left"
                    style={selectedStylist === s.id
                      ? { borderColor: 'var(--gold)', background: 'color-mix(in srgb, var(--gold) 8%, transparent)' }
                      : { borderColor: 'var(--border)' }}
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs text-gold-foreground"
                      style={{ background: 'var(--gold)' }}>
                      {s.name[0]}
                    </div>
                    <span className="text-foreground text-sm">{s.name}</span>
                  </button>
                ))}
              </div>
              <button disabled={!selectedStylist} onClick={confirmStylist}
                className="w-full py-2.5 rounded-xl transition-all disabled:opacity-40 text-gold-foreground"
                style={{ background: 'var(--gold)' }}>
                Agregar al Carrito
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h3 className="text-foreground">Cerrar Venta</h3>
              <button onClick={() => { setShowPayment(false); setMontoRecibido(''); }} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              {/* Items summary */}
              <div className="bg-muted rounded-xl p-3 space-y-1.5">
                {cart.map(item => (
                  <div key={item.cartId} className="flex justify-between text-sm">
                    <span className="text-muted-foreground truncate max-w-[200px]">
                      {item.name}{item.quantity > 1 ? ` ×${item.quantity}` : ''}{item.stylistName ? ` · ${item.stylistName}` : ''}
                    </span>
                    <span className="text-foreground ml-2">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-2 flex justify-between mt-1">
                  <span className="text-foreground font-medium">TOTAL</span>
                  <span className="font-medium" style={{ color: 'var(--gold)' }}>{formatCurrency(cartTotal)}</span>
                </div>
              </div>

              {/* Payment methods */}
              <div>
                <label className="block text-foreground mb-2 text-sm">Método de pago</label>
                <div className="grid grid-cols-2 gap-2">
                  {pmethods.map(pm => (
                    <button key={pm.id} onClick={() => { setPaymentMethod(pm.id); setMontoRecibido(''); }}
                      className="flex items-center gap-2 p-2.5 rounded-xl border text-sm transition-all"
                      style={paymentMethod === pm.id
                        ? { borderColor: 'var(--gold)', background: 'color-mix(in srgb, var(--gold) 10%, transparent)', color: 'var(--gold)' }
                        : { borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}>
                      {pm.icon} {pm.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Efectivo: monto recibido + vuelto */}
              {paymentMethod === 'efectivo' && (
                <div className="space-y-2">
                  <div>
                    <label className="block text-foreground mb-1.5 text-sm">Monto Recibido (₲)</label>
                    <input
                      type="number"
                      value={montoRecibido}
                      onChange={e => setMontoRecibido(e.target.value)}
                      placeholder={cartTotal.toString()}
                      className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none text-lg focus:border-primary"
                      autoFocus
                    />
                  </div>
                  {montoNum > 0 && (
                    <div className={`flex items-center justify-between px-4 py-3 rounded-xl border ${vuelto >= 0 ? 'border-chart-2/30 bg-chart-2/5' : 'border-destructive/30 bg-destructive/5'}`}>
                      <span className="text-sm text-muted-foreground">Vuelto / Cambio</span>
                      <span className={`font-medium text-lg ${vuelto >= 0 ? 'text-chart-2' : 'text-destructive-foreground'}`}>
                        {vuelto >= 0 ? '' : '-'}{formatCurrency(Math.abs(vuelto))}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Mixto breakdown */}
              {paymentMethod === 'mixto' && (
                <div className="space-y-2">
                  <p className="text-muted-foreground text-xs">Desglose del pago mixto</p>
                  {(['cash', 'card', 'transfer'] as const).map((key, i) => (
                    <div key={key} className="flex items-center gap-2">
                      <span className="text-muted-foreground text-sm w-24">{['Efectivo', 'Tarjeta', 'Transf.'][i]}</span>
                      <input type="number" value={paymentState[key]}
                        onChange={e => setPaymentState({ ...paymentState, [key]: e.target.value })}
                        placeholder="0"
                        className="flex-1 px-3 py-2 bg-input-background border border-border rounded-lg text-foreground text-sm focus:outline-none" />
                    </div>
                  ))}
                  <div className="flex justify-between text-sm pt-1">
                    <span className="text-muted-foreground">Ingresado:</span>
                    <span className={getMixedTotal() >= cartTotal ? 'text-chart-2' : 'text-destructive-foreground'}>
                      {formatCurrency(getMixedTotal())}
                    </span>
                  </div>
                </div>
              )}

              <button onClick={completeSale} disabled={!canCompleteSale()}
                className="w-full py-3 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-gold-foreground"
                style={{ background: 'var(--gold)' }}>
                <CheckCircle size={16} /> Confirmar Venta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success toast */}
      {success && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-card border border-border rounded-2xl px-5 py-4 shadow-2xl">
          <CheckCircle size={18} style={{ color: 'var(--gold)' }} />
          <div>
            <p className="text-foreground text-sm font-medium">Venta registrada</p>
            <p className="text-muted-foreground text-xs">Procesada exitosamente</p>
          </div>
        </div>
      )}
    </div>
  );
}
