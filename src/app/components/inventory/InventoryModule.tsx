import { useState } from 'react';
import { useApp, ServiceItem, ProductItem, ArticleItem } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import { Plus, Pencil, Trash2, X, Check, Scissors, Package, Coffee, AlertCircle } from 'lucide-react';

type Tab = 'services' | 'products' | 'articles';

type EditForm = {
  name: string;
  price: string;
  barcode: string;
  stock: string;
};

const emptyForm: EditForm = { name: '', price: '', barcode: '', stock: '' };

interface ItemModalProps {
  title: string;
  hasStock: boolean;
  initial?: EditForm;
  onSave: (form: EditForm) => void;
  onClose: () => void;
}

function ItemModal({ title, hasStock, initial, onSave, onClose }: ItemModalProps) {
  const [form, setForm] = useState<EditForm>(initial || emptyForm);
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!form.name.trim()) { setError('El nombre es obligatorio.'); return; }
    const price = parseFloat(form.price);
    if (!price || price <= 0) { setError('Ingrese un precio válido mayor a 0.'); return; }
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="text-foreground">{title}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors"><X size={18} /></button>
        </div>
        <div className="p-5 space-y-3">
          <div>
            <label className="block text-foreground mb-1.5">Nombre <span className="text-destructive-foreground">*</span></label>
            <input
              value={form.name}
              onChange={e => { setForm({ ...form, name: e.target.value }); setError(''); }}
              placeholder="Nombre del ítem"
              autoFocus
              className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-foreground mb-1.5">Precio (₲) <span className="text-destructive-foreground">*</span></label>
            <input
              type="number"
              value={form.price}
              onChange={e => { setForm({ ...form, price: e.target.value }); setError(''); }}
              placeholder="0"
              className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-foreground mb-1.5">Código de Barras</label>
            <input
              value={form.barcode}
              onChange={e => setForm({ ...form, barcode: e.target.value })}
              placeholder="Ej: SRV001"
              className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
          </div>
          {hasStock && (
            <div>
              <label className="block text-foreground mb-1.5">Stock Inicial</label>
              <input
                type="number"
                value={form.stock}
                onChange={e => setForm({ ...form, stock: e.target.value })}
                placeholder="0"
                className="w-full px-4 py-2.5 bg-input-background border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              />
            </div>
          )}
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

export function InventoryModule() {
  const {
    services, products, articles,
    addService, updateService, deleteService,
    addProduct, updateProduct, deleteProduct,
    addArticle, updateArticle, deleteArticle,
  } = useApp();

  const [tab, setTab] = useState<Tab>('services');
  const [editingItem, setEditingItem] = useState<ServiceItem | ProductItem | ArticleItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlineForm, setInlineForm] = useState<EditForm>(emptyForm);

  const hasStock = tab !== 'services';

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'services', label: 'Servicios', icon: <Scissors size={14} /> },
    { id: 'products', label: 'Productos', icon: <Package size={14} /> },
    { id: 'articles', label: 'Artículos', icon: <Coffee size={14} /> },
  ];

  const currentItems: (ServiceItem | ProductItem | ArticleItem)[] =
    tab === 'services' ? services : tab === 'products' ? products : articles;

  const startInlineEdit = (item: ServiceItem | ProductItem | ArticleItem) => {
    setInlineEditId(item.id);
    setInlineForm({
      name: item.name,
      price: item.price.toString(),
      barcode: item.barcode,
      stock: 'stock' in item ? item.stock.toString() : '',
    });
  };

  const saveInlineEdit = () => {
    if (!inlineEditId) return;
    const price = parseFloat(inlineForm.price) || 0;
    const stock = parseInt(inlineForm.stock) || 0;
    if (tab === 'services') updateService({ id: inlineEditId, name: inlineForm.name, price, barcode: inlineForm.barcode });
    else if (tab === 'products') updateProduct({ id: inlineEditId, name: inlineForm.name, price, barcode: inlineForm.barcode, stock });
    else updateArticle({ id: inlineEditId, name: inlineForm.name, price, barcode: inlineForm.barcode, stock });
    setInlineEditId(null);
  };

  const handleAdd = (form: EditForm) => {
    const price = parseFloat(form.price) || 0;
    const stock = parseInt(form.stock) || 0;
    if (tab === 'services') addService({ name: form.name, price, barcode: form.barcode });
    else if (tab === 'products') addProduct({ name: form.name, price, barcode: form.barcode, stock });
    else addArticle({ name: form.name, price, barcode: form.barcode, stock });
    setShowAddModal(false);
  };

  const del = (id: string) => {
    if (tab === 'services') deleteService(id);
    else if (tab === 'products') deleteProduct(id);
    else deleteArticle(id);
  };

  const addLabel = tab === 'services' ? 'Nuevo Servicio' : tab === 'products' ? 'Nuevo Producto' : 'Nuevo Artículo';

  return (
    <div className="p-6 h-full flex flex-col max-w-4xl mx-auto w-full">
      <div className="mb-5 flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-foreground">Inventario</h2>
          <p className="text-muted-foreground text-sm mt-0.5">Gestión de servicios, productos y artículos</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-gold-foreground transition-opacity hover:opacity-90"
          style={{ background: 'var(--gold)' }}
        >
          <Plus size={15} /> {addLabel}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted p-1 rounded-xl mb-4 w-fit flex-shrink-0">
        {tabs.map(t => (
          <button key={t.id} onClick={() => { setTab(t.id); setInlineEditId(null); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${t.id === tab ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Scrollable table */}
      <div className="flex-1 overflow-hidden flex flex-col bg-card border border-border rounded-xl min-h-0">
        {/* Table header */}
        <div className={`grid ${hasStock ? 'grid-cols-[2fr_80px_1fr_1fr_80px]' : 'grid-cols-[2fr_1fr_1fr_80px]'} gap-3 px-4 py-2.5 border-b border-border bg-muted text-xs text-muted-foreground flex-shrink-0`}>
          <span>Nombre</span>
          {hasStock && <span>Stock</span>}
          <span>Código</span>
          <span>Precio</span>
          <span></span>
        </div>

        {/* Scrollable rows */}
        <div className="overflow-y-auto flex-1">
          {currentItems.length === 0 && (
            <div className="text-center py-10 text-muted-foreground text-sm">
              No hay ítems registrados. Presione "{addLabel}" para agregar.
            </div>
          )}
          {currentItems.map(item => (
            <div key={item.id} className="border-b border-border last:border-b-0">
              {inlineEditId === item.id ? (
                <div className="px-4 py-3 bg-muted/50">
                  <div className={`grid ${hasStock ? 'grid-cols-[2fr_80px_1fr_1fr]' : 'grid-cols-[2fr_1fr_1fr]'} gap-2 mb-2`}>
                    <input value={inlineForm.name} onChange={e => setInlineForm({ ...inlineForm, name: e.target.value })}
                      className="px-3 py-1.5 bg-input-background border border-border rounded-lg text-foreground text-sm focus:outline-none" autoFocus />
                    {hasStock && (
                      <input type="number" value={inlineForm.stock} onChange={e => setInlineForm({ ...inlineForm, stock: e.target.value })}
                        className="px-3 py-1.5 bg-input-background border border-border rounded-lg text-foreground text-sm focus:outline-none" />
                    )}
                    <input value={inlineForm.barcode} onChange={e => setInlineForm({ ...inlineForm, barcode: e.target.value })}
                      className="px-3 py-1.5 bg-input-background border border-border rounded-lg text-foreground text-sm focus:outline-none" />
                    <input type="number" value={inlineForm.price} onChange={e => setInlineForm({ ...inlineForm, price: e.target.value })}
                      className="px-3 py-1.5 bg-input-background border border-border rounded-lg text-foreground text-sm focus:outline-none" />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={saveInlineEdit}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-gold-foreground"
                      style={{ background: 'var(--gold)' }}>
                      <Check size={12} /> Guardar
                    </button>
                    <button onClick={() => setInlineEditId(null)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-border text-foreground hover:bg-muted transition-colors">
                      <X size={12} /> Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <div className={`grid ${hasStock ? 'grid-cols-[2fr_80px_1fr_1fr_80px]' : 'grid-cols-[2fr_1fr_1fr_80px]'} gap-3 items-center px-4 py-3 hover:bg-muted/30 transition-colors`}>
                  <span className="text-foreground text-sm truncate">{item.name}</span>
                  {hasStock && <span className="text-foreground text-sm">{'stock' in item ? item.stock : '—'}</span>}
                  <span className="text-muted-foreground text-xs">{item.barcode || '—'}</span>
                  <span className="text-sm font-medium" style={{ color: 'var(--gold)' }}>{formatCurrency(item.price)}</span>
                  <div className="flex gap-1 justify-end">
                    <button onClick={() => startInlineEdit(item)} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors">
                      <Pencil size={13} />
                    </button>
                    <button onClick={() => del(item.id)} className="p-1.5 text-muted-foreground hover:text-destructive-foreground transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Add modal */}
      {showAddModal && (
        <ItemModal
          title={addLabel}
          hasStock={hasStock}
          onSave={handleAdd}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}
