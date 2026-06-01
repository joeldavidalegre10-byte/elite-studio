import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type UserRole = 'admin' | 'cashier';
export type PaymentMethod = 'efectivo' | 'tarjeta' | 'transferencia' | 'mixto';
export type ItemType = 'service' | 'product' | 'article';

export interface User {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  name: string;
}

export interface Stylist {
  id: string;
  name: string;
  active: boolean;
}

export interface ServiceItem {
  id: string;
  name: string;
  price: number;
  barcode: string;
}

export interface ProductItem {
  id: string;
  name: string;
  price: number;
  stock: number;
  barcode: string;
}

export interface ArticleItem {
  id: string;
  name: string;
  price: number;
  stock: number;
  barcode: string;
}

export interface CartItem {
  cartId: string;
  id: string;
  type: ItemType;
  name: string;
  price: number;
  quantity: number;
  stylistId?: string;
  stylistName?: string;
}

export interface Sale {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  paymentMethod: PaymentMethod;
  paymentDetails: {
    cash?: number;
    card?: number;
    transfer?: number;
  };
  cashierId: string;
  cashierName: string;
}

export interface CashRegisterRecord {
  id: string;
  date: string;
  openedBy: string;
  cajaId: string;
  assignedUserId: string;
  assignedUserName: string;
  openingBalance: number;
  closedAt?: string;
  closedBy?: string;
  closingBalance?: number;
  difference?: number;
  status: 'open' | 'closed';
}

const DEFAULT_USERS: User[] = [
  { id: '1', username: 'admin', password: 'admin', role: 'admin', name: 'Administrador' },
  { id: '2', username: 'cajero1', password: 'cajero1', role: 'cashier', name: 'Cajero 1' },
  { id: '3', username: 'cajero2', password: 'cajero2', role: 'cashier', name: 'Cajero 2' },
];

const DEFAULT_STYLISTS: Stylist[] = [
  { id: '1', name: 'María García', active: true },
  { id: '2', name: 'Carlos Rodríguez', active: true },
  { id: '3', name: 'Ana López', active: true },
];

const DEFAULT_SERVICES: ServiceItem[] = [
  { id: '1', name: 'Corte de Cabello', price: 80000, barcode: 'SRV001' },
  { id: '2', name: 'Tinte Completo', price: 250000, barcode: 'SRV002' },
  { id: '3', name: 'Mechas y Balayage', price: 350000, barcode: 'SRV003' },
  { id: '4', name: 'Tratamiento Hidratación', price: 120000, barcode: 'SRV004' },
  { id: '5', name: 'Peinado y Styling', price: 60000, barcode: 'SRV005' },
  { id: '6', name: 'Manicure Clásico', price: 45000, barcode: 'SRV006' },
  { id: '7', name: 'Pedicure', price: 55000, barcode: 'SRV007' },
  { id: '8', name: 'Keratina', price: 400000, barcode: 'SRV008' },
];

const DEFAULT_PRODUCTS: ProductItem[] = [
  { id: '1', name: 'Shampoo Argan Oil 500ml', price: 85000, stock: 15, barcode: 'PRD001' },
  { id: '2', name: 'Mascarilla Nutritiva 300g', price: 120000, stock: 8, barcode: 'PRD002' },
  { id: '3', name: 'Tinte N°3 Castaño Oscuro', price: 45000, stock: 20, barcode: 'PRD003' },
  { id: '4', name: 'Serum Anti-Frizz 100ml', price: 95000, stock: 12, barcode: 'PRD004' },
  { id: '5', name: 'Acondicionador Premium 400ml', price: 75000, stock: 18, barcode: 'PRD005' },
];

const DEFAULT_ARTICLES: ArticleItem[] = [
  { id: '1', name: 'Agua Mineral 500ml', price: 5000, stock: 50, barcode: 'ART001' },
  { id: '2', name: 'Café Express', price: 8000, stock: 30, barcode: 'ART002' },
  { id: '3', name: 'Chocolatín', price: 3000, stock: 40, barcode: 'ART003' },
  { id: '4', name: 'Jugo Natural', price: 12000, stock: 20, barcode: 'ART004' },
  { id: '5', name: 'Té Verde', price: 6000, stock: 25, barcode: 'ART005' },
];

interface AppContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  currentUser: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  cashRegister: CashRegisterRecord | null;
  cashRegisters: CashRegisterRecord[];
  openCashRegister: (balance: number, cajaId: string, assignedUserId: string) => void;
  closeCashRegister: (balance: number) => void;
  users: User[];
  stylists: Stylist[];
  services: ServiceItem[];
  products: ProductItem[];
  articles: ArticleItem[];
  sales: Sale[];
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (user: User) => void;
  deleteUser: (id: string) => void;
  addStylist: (name: string) => void;
  updateStylist: (stylist: Stylist) => void;
  deleteStylist: (id: string) => void;
  addService: (service: Omit<ServiceItem, 'id'>) => void;
  updateService: (service: ServiceItem) => void;
  deleteService: (id: string) => void;
  addProduct: (product: Omit<ProductItem, 'id'>) => void;
  updateProduct: (product: ProductItem) => void;
  deleteProduct: (id: string) => void;
  addArticle: (article: Omit<ArticleItem, 'id'>) => void;
  updateArticle: (article: ArticleItem) => void;
  deleteArticle: (id: string) => void;
  addSale: (sale: Omit<Sale, 'id'>) => void;
  deleteSale: (id: string, adminUsername: string, adminPassword: string) => boolean;
  changePassword: (userId: string, newPassword: string) => void;
  activeModule: string;
  setActiveModule: (m: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

function useLocalStorage<T>(key: string, defaultValue: T): [T, (value: T) => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  });
  const setValue = useCallback((value: T) => {
    setState(value);
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }, [key]);
  return [state, setValue];
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('pel_theme', 'dark');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeModule, setActiveModule] = useState('sales');
  const [users, setUsers] = useLocalStorage<User[]>('pel_users', DEFAULT_USERS);
  const [stylists, setStylists] = useLocalStorage<Stylist[]>('pel_stylists', DEFAULT_STYLISTS);
  const [services, setServices] = useLocalStorage<ServiceItem[]>('pel_services', DEFAULT_SERVICES);
  const [products, setProducts] = useLocalStorage<ProductItem[]>('pel_products', DEFAULT_PRODUCTS);
  const [articles, setArticles] = useLocalStorage<ArticleItem[]>('pel_articles', DEFAULT_ARTICLES);
  const [sales, setSales] = useLocalStorage<Sale[]>('pel_sales', []);
  const [cashRegisters, setCashRegisters] = useLocalStorage<CashRegisterRecord[]>('pel_cashRegisters', []);

  const cashRegister = cashRegisters.find(r => r.status === 'open') || null;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  const login = (username: string, password: string) => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) { setCurrentUser(user); return true; }
    return false;
  };

  const logout = () => { setCurrentUser(null); setActiveModule('sales'); };

  const openCashRegister = (balance: number, cajaId: string, assignedUserId: string) => {
    const assignedUser = users.find(u => u.id === assignedUserId);
    const record: CashRegisterRecord = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      openedBy: currentUser?.name || '',
      cajaId,
      assignedUserId,
      assignedUserName: assignedUser?.name || '',
      openingBalance: balance,
      status: 'open',
    };
    setCashRegisters([...cashRegisters, record]);
  };

  const closeCashRegister = (balance: number) => {
    if (!cashRegister) return;
    const todaySales = sales.filter(s => {
      const sDate = new Date(s.date);
      const open = new Date(cashRegister.date);
      return sDate >= open;
    });
    const totalSales = todaySales.reduce((sum, s) => sum + s.total, 0);
    const expected = cashRegister.openingBalance + totalSales;
    const diff = balance - expected;
    setCashRegisters(cashRegisters.map(r =>
      r.id === cashRegister.id
        ? { ...r, closedAt: new Date().toISOString(), closedBy: currentUser?.name || '', closingBalance: balance, difference: diff, status: 'closed' }
        : r
    ));
  };

  const addUser = (user: Omit<User, 'id'>) => setUsers([...users, { ...user, id: Date.now().toString() }]);
  const updateUser = (user: User) => setUsers(users.map(u => u.id === user.id ? user : u));
  const deleteUser = (id: string) => setUsers(users.filter(u => u.id !== id));

  const addStylist = (name: string) => setStylists([...stylists, { id: Date.now().toString(), name, active: true }]);
  const updateStylist = (stylist: Stylist) => setStylists(stylists.map(s => s.id === stylist.id ? stylist : s));
  const deleteStylist = (id: string) => setStylists(stylists.filter(s => s.id !== id));

  const addService = (service: Omit<ServiceItem, 'id'>) => setServices([...services, { ...service, id: Date.now().toString() }]);
  const updateService = (service: ServiceItem) => setServices(services.map(s => s.id === service.id ? service : s));
  const deleteService = (id: string) => setServices(services.filter(s => s.id !== id));

  const addProduct = (product: Omit<ProductItem, 'id'>) => setProducts([...products, { ...product, id: Date.now().toString() }]);
  const updateProduct = (product: ProductItem) => setProducts(products.map(p => p.id === product.id ? product : p));
  const deleteProduct = (id: string) => setProducts(products.filter(p => p.id !== id));

  const addArticle = (article: Omit<ArticleItem, 'id'>) => setArticles([...articles, { ...article, id: Date.now().toString() }]);
  const updateArticle = (article: ArticleItem) => setArticles(articles.map(a => a.id === article.id ? article : a));
  const deleteArticle = (id: string) => setArticles(articles.filter(a => a.id !== id));

  const addSale = (sale: Omit<Sale, 'id'>) => setSales([...sales, { ...sale, id: Date.now().toString() }]);

  const deleteSale = (id: string, adminUsername: string, adminPassword: string) => {
    const admin = users.find(u => u.username === adminUsername && u.password === adminPassword && u.role === 'admin');
    if (!admin) return false;
    setSales(sales.filter(s => s.id !== id));
    return true;
  };

  const changePassword = (userId: string, newPassword: string) => {
    const updated = users.map(u => u.id === userId ? { ...u, password: newPassword } : u);
    setUsers(updated);
    if (currentUser?.id === userId) setCurrentUser({ ...currentUser, password: newPassword });
  };

  return (
    <AppContext.Provider value={{
      theme, toggleTheme,
      currentUser, login, logout,
      cashRegister, cashRegisters, openCashRegister, closeCashRegister,
      users, stylists, services, products, articles, sales,
      addUser, updateUser, deleteUser,
      addStylist, updateStylist, deleteStylist,
      addService, updateService, deleteService,
      addProduct, updateProduct, deleteProduct,
      addArticle, updateArticle, deleteArticle,
      addSale, deleteSale,
      changePassword,
      activeModule, setActiveModule,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
