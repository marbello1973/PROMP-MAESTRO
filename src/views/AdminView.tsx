import React, { useState } from 'react';
import { Product, Category, InventoryMovement, Order, Customer, AdminSubTab, MovementType, ImportReport } from '../types';
import { saveProduct, deleteProduct, saveCategory, recordInventoryMovement, saveCustomer } from '../db/sqlite';
import { exportAllEntitiesToCsv, importProductsFromCsv } from '../core/csvEngine';
import { createMovement } from '../core/inventoryEngine';
import { LocalFileSyncProvider, GoogleDriveSyncProvider } from '../core/syncEngine';
import { getOrCreateDeviceId } from '../core/deviceId';
import { Package, Layers, Activity, Users, FileSpreadsheet, RefreshCw, Plus, Edit2, Trash2, CheckCircle2, AlertTriangle, Download, Upload, ShieldCheck, Database, HardDrive, Smartphone } from 'lucide-react';

interface AdminViewProps {
  products: Product[];
  categories: Category[];
  movements: InventoryMovement[];
  orders: Order[];
  customers: Customer[];
  onRefreshData: () => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  products,
  categories,
  movements,
  orders,
  customers,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<AdminSubTab>('products');

  // Product Form Modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  // Category Form Modal state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);

  // Movement Modal state
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [selectedProdForMov, setSelectedProdForMov] = useState<string>('');
  const [movType, setMovType] = useState<MovementType>('PURCHASE');
  const [movQuantity, setMovQuantity] = useState<number>(10);
  const [movRef, setMovRef] = useState<string>('Ingreso de Mercadería');

  // CSV Import state
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [importReport, setImportReport] = useState<ImportReport | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // Device ID & Sync state
  const deviceId = getOrCreateDeviceId();
  const [selectedSyncProvider, setSelectedSyncProvider] = useState<'local' | 'gdrive'>('local');
  const [syncStatusMsg, setSyncStatusMsg] = useState<string>('');

  const formatCOP = (val: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val);

  /* Product Submit */
  const handleSaveProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct?.sku || !editingProduct?.price) return;

    const newProd: Product = {
      id: editingProduct.id || `prod-${Date.now()}`,
      sku: editingProduct.sku,
      name: editingProduct.name,
      description: editingProduct.description || '',
      category_id: editingProduct.category_id || categories[0]?.id || 'cat-empanadas',
      price: Number(editingProduct.price),
      cost: Number(editingProduct.cost || 0),
      stock: Number(editingProduct.stock || 0),
      min_stock: Number(editingProduct.min_stock || 5),
      image_path: editingProduct.image_path || 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&auto=format&fit=crop&q=80',
      active: editingProduct.active ?? true,
      created_at: editingProduct.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await saveProduct(newProd);

    // Initial movement if new
    if (!editingProduct.id && newProd.stock > 0) {
      const { movement } = createMovement(newProd, 'INITIAL', newProd.stock, 'Inventario Inicial Producto Creado');
      await recordInventoryMovement(movement);
    }

    setIsProductModalOpen(false);
    setEditingProduct(null);
    onRefreshData();
  };

  /* Product Delete */
  const handleDeleteProd = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este producto de la base de datos local?')) {
      await deleteProduct(id);
      onRefreshData();
    }
  };

  /* Category Submit */
  const handleSaveCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory?.name) return;

    const newCat: Category = {
      id: editingCategory.id || `cat-${Date.now()}`,
      name: editingCategory.name,
      description: editingCategory.description || '',
      image_path: editingCategory.image_path || 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&auto=format&fit=crop&q=80',
      active: editingCategory.active ?? true,
      created_at: editingCategory.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await saveCategory(newCat);
    setIsCategoryModalOpen(false);
    setEditingCategory(null);
    onRefreshData();
  };

  /* Record Manual Movement */
  const handleRecordMovementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = products.find((prod) => prod.id === selectedProdForMov);
    if (!p) return;

    try {
      const { movement } = createMovement(p, movType, movQuantity, movRef);
      await recordInventoryMovement(movement);
      setIsMovementModalOpen(false);
      onRefreshData();
      alert('Movimiento de inventario registrado con éxito en SQLite.');
    } catch (err: any) {
      alert(`Error al registrar movimiento: ${err.message}`);
    }
  };

  /* CSV Import Handler */
  const handleImportCsv = async () => {
    if (!csvFile) return;
    setIsImporting(true);
    setImportReport(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const content = e.target?.result as string;
      if (content) {
        const report = await importProductsFromCsv(content);
        setImportReport(report);
        onRefreshData();
      }
      setIsImporting(false);
    };
    reader.readAsText(csvFile);
  };

  /* Sync Test Handler */
  const handleRunSyncTest = async () => {
    setSyncStatusMsg('Iniciando sincronización...');
    try {
      if (selectedSyncProvider === 'local') {
        const provider = new LocalFileSyncProvider();
        const pkg = await provider.exportSyncPackage();
        setSyncStatusMsg(`Sincronización Local Lista. Paquete generado: ${pkg.filename}`);
      } else {
        const provider = new GoogleDriveSyncProvider();
        const pkg = await provider.exportSyncPackage();
        setSyncStatusMsg(`Google Drive Sync Completo. Archivo: ${pkg.filename}`);
      }
    } catch (err: any) {
      setSyncStatusMsg(`Error de sincronización: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      
      {/* Header & Sub-tab navigation */}
      <div className="bg-slate-900 text-white p-4 sm:p-5 rounded-3xl shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-amber-400 shrink-0" />
              <h2 className="text-xl font-bold font-serif">Panel Administrativo Local</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Gestión de inventario, catálogo, CSV y sincronización SQLite.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={exportAllEntitiesToCsv}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700 shadow-sm"
            >
              <Download className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-400 shrink-0" />
              <span>Exportar Todo (CSV)</span>
            </button>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 pt-3 border-t border-slate-800 w-full">
          {[
            { id: 'products', label: 'Productos', icon: Package },
            { id: 'categories', label: 'Categorías', icon: Layers },
            { id: 'inventory', label: 'Movimientos Inventario', icon: Activity },
            { id: 'orders', label: 'Pedidos', icon: FileSpreadsheet },
            { id: 'customers', label: 'Clientes CRM', icon: Users },
            { id: 'csv', label: 'Importar/Exportar CSV', icon: Upload },
            { id: 'sync', label: 'Sincronización & Device', icon: RefreshCw },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminSubTab)}
                className={`w-full flex items-center justify-start sm:justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all min-h-[42px] ${
                  isActive
                    ? 'bg-red-600 text-white shadow-md shadow-red-900/30 ring-2 ring-red-400/30'
                    : 'bg-slate-800/90 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/60'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-amber-400'}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUB-TAB 1: PRODUCTS */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base">Lista de Productos ({products.length})</h3>
            <button
              onClick={() => {
                setEditingProduct({ active: true, stock: 10, min_stock: 5, price: 20000, cost: 10000 });
                setIsProductModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Producto</span>
            </button>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                    <th className="p-3">SKU</th>
                    <th className="p-3">Producto</th>
                    <th className="p-3">Categoría</th>
                    <th className="p-3">Precio</th>
                    <th className="p-3">Costo</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3">Estado</th>
                    <th className="p-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => {
                    const catName = categories.find((c) => c.id === p.category_id)?.name || 'General';
                    const isLow = p.stock <= p.min_stock;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3 font-mono font-bold text-slate-800">{p.sku}</td>
                        <td className="p-3 font-bold text-slate-900 max-w-xs truncate">{p.name}</td>
                        <td className="p-3 text-slate-600">{catName}</td>
                        <td className="p-3 font-semibold text-slate-900">{formatCOP(p.price)}</td>
                        <td className="p-3 text-slate-500">{formatCOP(p.cost)}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                              p.stock <= 0
                                ? 'bg-rose-100 text-rose-800'
                                : isLow
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {p.stock} u.
                          </span>
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              p.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {p.active ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td className="p-3 text-right space-x-1">
                          <button
                            onClick={() => {
                              setEditingProduct(p);
                              setIsProductModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProd(p.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards View */}
          <div className="md:hidden space-y-3">
            {products.map((p) => {
              const catName = categories.find((c) => c.id === p.category_id)?.name || 'General';
              const isLow = p.stock <= p.min_stock;
              return (
                <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          {p.sku}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            p.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {p.active ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm leading-snug">{p.name}</h4>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setEditingProduct(p);
                          setIsProductModalOpen(true);
                        }}
                        className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProd(p.id)}
                        className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Categoría</span>
                      <span className="font-semibold text-slate-700">{catName}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Stock Dispon.</span>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full font-bold text-[11px] ${
                          p.stock <= 0
                            ? 'bg-rose-100 text-rose-800'
                            : isLow
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {p.stock} u.
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Precio Venta</span>
                      <span className="font-black text-slate-900 text-sm">{formatCOP(p.price)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Costo Unit.</span>
                      <span className="font-medium text-slate-600">{formatCOP(p.cost)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-base">Categorías ({categories.length})</h3>
            <button
              onClick={() => {
                setEditingCategory({ active: true });
                setIsCategoryModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Categoría</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {categories.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 text-sm">{c.name}</h4>
                  <button
                    onClick={() => {
                      setEditingCategory(c);
                      setIsCategoryModalOpen(true);
                    }}
                    className="p-1 text-slate-400 hover:text-slate-800"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2">{c.description}</p>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>ID: {c.id}</span>
                  <span className={c.active ? 'text-emerald-600 font-bold' : 'text-slate-400'}>
                    {c.active ? 'Activa' : 'Inactiva'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: INVENTORY MOVEMENTS LEDGER */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Libro de Movimientos de Inventario</h3>
              <p className="text-xs text-slate-500">
                Auditoría completa de movimientos (INITIAL, PURCHASE, SALE, ADJUSTMENT, RETURN, TRANSFER)
              </p>
            </div>

            <button
              onClick={() => {
                if (products.length > 0) setSelectedProdForMov(products[0].id);
                setIsMovementModalOpen(true);
              }}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md transition-all shrink-0 w-full sm:w-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar Movimiento</span>
            </button>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                    <th className="p-3">Fecha</th>
                    <th className="p-3">Tipo</th>
                    <th className="p-3">Producto</th>
                    <th className="p-3">Cant.</th>
                    <th className="p-3">Prev -&gt; Nuevo</th>
                    <th className="p-3">Referencia</th>
                    <th className="p-3">Device ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {movements.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3 font-mono text-slate-500">{m.created_at.substring(0, 16).replace('T', ' ')}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            m.movement_type === 'PURCHASE' || m.movement_type === 'INITIAL' || m.movement_type === 'RETURN'
                              ? 'bg-emerald-100 text-emerald-800'
                              : m.movement_type === 'SALE'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {m.movement_type}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-slate-900 max-w-xs truncate">{m.product_name}</td>
                      <td className="p-3 font-bold text-slate-900">{m.quantity}</td>
                      <td className="p-3 text-slate-600 font-mono">
                        {m.previous_stock} &rarr; <span className="font-bold text-slate-900">{m.new_stock}</span>
                      </td>
                      <td className="p-3 text-slate-500">{m.reference}</td>
                      <td className="p-3 text-slate-400 font-mono text-[10px]">{m.device_id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards View */}
          <div className="md:hidden space-y-3">
            {movements.map((m) => (
              <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      m.movement_type === 'PURCHASE' || m.movement_type === 'INITIAL' || m.movement_type === 'RETURN'
                        ? 'bg-emerald-100 text-emerald-800'
                        : m.movement_type === 'SALE'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {m.movement_type}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 font-medium">
                    {m.created_at.substring(0, 16).replace('T', ' ')}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{m.product_name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{m.reference || 'Sin observación'}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Cantidad</span>
                    <span className="font-bold text-slate-900 text-xs">{m.quantity} unidades</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Stock Anterior &rarr; Nuevo</span>
                    <span className="font-mono font-bold text-slate-900 text-xs">
                      {m.previous_stock} &rarr; <span className="text-red-600">{m.new_stock}</span>
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                  <span className="text-slate-400 font-bold uppercase">Device ID:</span>
                  <span className="font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded font-bold truncate max-w-[200px]">
                    {m.device_id || 'LOCAL-DEVICE'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Gestión de Pedidos Registrados ({orders.length})</h3>

          {/* Desktop Table View */}
          <div className="hidden md:block bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                  <th className="p-3">ID Pedido</th>
                  <th className="p-3">Fecha</th>
                  <th className="p-3">Servicio / Mesa</th>
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Total</th>
                  <th className="p-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-mono font-bold text-slate-900">#{o.id.substring(0, 8)}</td>
                    <td className="p-3 text-slate-500">{o.created_at.substring(0, 10)}</td>
                    <td className="p-3">
                      {o.service_type === 'DINE_IN' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-800">
                          🏬 {o.table_number || 'En Sitio'}
                        </span>
                      )}
                      {o.service_type === 'DELIVERY' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                          🛵 Domicilio
                        </span>
                      )}
                      {o.service_type === 'TAKEAWAY' && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                          🛍️ Para Llevar
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-slate-800 font-medium">{o.customer_name || 'Anónimo'}</td>
                    <td className="p-3 font-black text-slate-900">{formatCOP(o.total)}</td>
                    <td className="p-3">
                      <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded">
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards View */}
          <div className="md:hidden space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900 text-xs">
                      #{o.id.substring(0, 8)}
                    </span>
                    <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded font-mono">
                      {o.created_at.substring(0, 10)}
                    </span>
                  </div>

                  <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-amber-200">
                    {o.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Cliente</span>
                    <span className="font-semibold text-slate-800">{o.customer_name || 'Anónimo'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Servicio</span>
                    {o.service_type === 'DINE_IN' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-800 inline-block">
                        🏬 {o.table_number || 'En Sitio'}
                      </span>
                    )}
                    {o.service_type === 'DELIVERY' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 inline-block">
                        🛵 Domicilio
                      </span>
                    )}
                    {o.service_type === 'TAKEAWAY' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 inline-block">
                        🛍️ Para Llevar
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400 uppercase font-bold">Total del Pedido:</span>
                  <span className="font-black text-slate-900 text-base">{formatCOP(o.total)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: CUSTOMERS CRM */}
      {activeTab === 'customers' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Clientes Registrados ({customers.length})</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {customers.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">{c.name}</h4>
                <p className="text-xs text-slate-600">📞 {c.phone || 'Sin teléfono'}</p>
                <p className="text-xs text-slate-600">✉️ {c.email || 'Sin email'}</p>
                <p className="text-xs text-slate-500">📍 {c.address || 'Sin dirección'}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 6: CSV IMPORT / EXPORT */}
      {activeTab === 'csv' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Export Panel */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <Download className="w-5 h-5 text-red-600" />
                <h4>Exportar Datos a CSV</h4>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Genera archivos CSV estándar de productos, categorías, movimientos de inventario y clientes.
              </p>
              <button
                onClick={exportAllEntitiesToCsv}
                className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>Descargar Paquete CSV Completo</span>
              </button>
            </div>

            {/* Import Panel */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <Upload className="w-5 h-5 text-red-600" />
                <h4>Importar Catálogo desde CSV</h4>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Sube un archivo CSV con columnas <code>sku, name, price, stock, category_id, description</code>. El motor valida registros antes de modificar SQLite.
              </p>

              <div className="space-y-3">
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
                />

                <button
                  onClick={handleImportCsv}
                  disabled={!csvFile || isImporting}
                  className="w-full py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  <span>{isImporting ? 'Validando e Importando...' : 'Procesar e Importar CSV'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Import Report Result */}
          {importReport && (
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-4">
              <h4 className="font-bold text-slate-900 text-sm">Reporte de Procesamiento CSV</h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="text-xs text-slate-500 block">Procesados</span>
                  <span className="text-lg font-black text-slate-900">{importReport.total_processed}</span>
                </div>
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                  <span className="text-xs text-emerald-700 block">Nuevos</span>
                  <span className="text-lg font-black text-emerald-800">{importReport.new_records}</span>
                </div>
                <div className="p-3 bg-blue-50 rounded-2xl border border-blue-200">
                  <span className="text-xs text-blue-700 block">Actualizados</span>
                  <span className="text-lg font-black text-blue-800">{importReport.updated_records}</span>
                </div>
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="text-xs text-amber-700 block">Duplicados</span>
                  <span className="text-lg font-black text-amber-800">{importReport.duplicates}</span>
                </div>
                <div className="p-3 bg-rose-50 rounded-2xl border border-rose-200">
                  <span className="text-xs text-rose-700 block">Errores</span>
                  <span className="text-lg font-black text-rose-800">{importReport.errors_count}</span>
                </div>
              </div>

              {importReport.error_logs.length > 0 && (
                <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200 text-xs text-rose-800 space-y-1">
                  <p className="font-bold">Log de Errores Encontrados:</p>
                  <ul className="list-disc pl-4 space-y-1 font-mono text-[11px]">
                    {importReport.error_logs.map((log, idx) => (
                      <li key={idx}>{log}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 7: SYNC & DEVICE ID */}
      {activeTab === 'sync' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 text-base">Identificación de Dispositivo & Sync Engine</h3>
            <p className="text-xs text-slate-500">
              Cada instalación genera un UUID único de dispositivo (<code>device_id</code>) que permite auditar movimientos e intercambiar paquetes CSV entre múltiples dispositivos.
            </p>
          </div>

          <div className="p-4 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Smartphone className="w-8 h-8 text-amber-400" />
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Device ID Activo</span>
                <p className="font-mono font-bold text-base text-amber-300">{deviceId}</p>
              </div>
            </div>
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs px-3 py-1 rounded-full font-bold">
              UUID Asignado
            </span>
          </div>

          <div className="space-y-3 pt-2">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
              Proveedor de Sincronización (SyncProvider)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedSyncProvider('local')}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  selectedSyncProvider === 'local'
                    ? 'border-red-600 bg-red-50 text-red-950 ring-2 ring-red-600/20'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <div className="font-bold text-sm">Local File CSV Sync</div>
                <div className="text-xs text-slate-500 mt-1">
                  100% Offline. Intercambio directo por archivos sin dependencia de la nube.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedSyncProvider('gdrive')}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  selectedSyncProvider === 'gdrive'
                    ? 'border-red-600 bg-red-50 text-red-950 ring-2 ring-red-600/20'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <div className="font-bold text-sm">Google Drive Sync (Opcional)</div>
                <div className="text-xs text-slate-500 mt-1">
                  Sincronización de paquetes CSV mediante Google Drive cuando existe conexión a Internet.
                </div>
              </button>
            </div>

            <button
              onClick={handleRunSyncTest}
              className="py-3 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all mt-3"
            >
              Ejecutar Sincronización de Prueba
            </button>

            {syncStatusMsg && (
              <p className="p-3 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 text-xs font-mono font-bold">
                {syncStatusMsg}
              </p>
            )}
          </div>
        </div>
      )}

      {/* PRODUCT FORM MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 my-auto max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">
                {editingProduct?.id ? 'Editar Producto' : 'Nuevo Producto'}
              </h3>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProductSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">SKU</label>
                  <input
                    type="text"
                    required
                    value={editingProduct?.sku || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-base sm:text-xs"
                    placeholder="EMP-003"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Categoría</label>
                  <select
                    value={editingProduct?.category_id || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category_id: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base sm:text-xs font-medium"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre del Producto</label>
                <input
                  type="text"
                  required
                  value={editingProduct?.name || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base sm:text-xs font-semibold"
                  placeholder="Empanadas de Queso y Maíz"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Precio (COP)</label>
                  <input
                    type="number"
                    required
                    value={editingProduct?.price || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base sm:text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Costo (COP)</label>
                  <input
                    type="number"
                    value={editingProduct?.cost || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, cost: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base sm:text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Stock Actual</label>
                  <input
                    type="number"
                    required
                    value={editingProduct?.stock ?? ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base sm:text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Min Alerta Stock</label>
                  <input
                    type="number"
                    value={editingProduct?.min_stock ?? 5}
                    onChange={(e) => setEditingProduct({ ...editingProduct, min_stock: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base sm:text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">URL Imagen / Asset</label>
                <input
                  type="text"
                  value={editingProduct?.image_path || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image_path: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base sm:text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 text-xs transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 font-bold text-white shadow-md text-xs transition-all"
                >
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY FORM MODAL */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 my-auto max-h-[85vh] overflow-y-auto">
            <h3 className="font-bold text-slate-900 text-base">
              {editingCategory?.id ? 'Editar Categoría' : 'Nueva Categoría'}
            </h3>

            <form onSubmit={handleSaveCategorySubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre Categoría</label>
                <input
                  type="text"
                  required
                  value={editingCategory?.name || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base sm:text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Descripción</label>
                <textarea
                  rows={2}
                  value={editingCategory?.description || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base sm:text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 font-bold text-white shadow-md"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INVENTORY MOVEMENT MODAL */}
      {isMovementModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 my-auto max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-900 text-base">Registrar Movimiento de Inventario</h3>
              <button
                onClick={() => setIsMovementModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg text-sm"
              >
                ✕
              </button>
            </div>

            {/* Device ID pill */}
            <div className="bg-slate-900 text-slate-200 p-3 rounded-2xl flex items-center justify-between text-xs">
              <span className="text-slate-400 font-semibold">Dispositivo Registrador:</span>
              <span className="font-mono text-amber-300 font-bold text-[11px] truncate max-w-[180px]">
                {deviceId}
              </span>
            </div>

            <form onSubmit={handleRecordMovementSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Producto Afectado</label>
                <select
                  value={selectedProdForMov}
                  onChange={(e) => setSelectedProdForMov(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold text-base sm:text-xs"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Stock Actual: {p.stock})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Tipo de Movimiento</label>
                <select
                  value={movType}
                  onChange={(e) => setMovType(e.target.value as MovementType)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold text-red-700 text-base sm:text-xs"
                >
                  <option value="PURCHASE">COMPRA / ENTRADA (+)</option>
                  <option value="SALE">VENTA / SALIDA (-)</option>
                  <option value="ADJUSTMENT">AJUSTE DE STOCK (Target Fijo)</option>
                  <option value="RETURN">DEVOLUCIÓN (+)</option>
                  <option value="TRANSFER">TRANSFERENCIA (-)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Cantidad de Unidades</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={movQuantity}
                  onChange={(e) => setMovQuantity(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold text-base sm:text-sm"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Referencia / Factura / Nota</label>
                <input
                  type="text"
                  required
                  value={movRef}
                  onChange={(e) => setMovRef(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-base sm:text-xs"
                  placeholder="Ej: Factura Proveedor #1092"
                />
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsMovementModalOpen(false)}
                  className="flex-1 py-3 rounded-xl bg-slate-100 font-bold text-slate-700 text-xs hover:bg-slate-200 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 font-bold text-white shadow-md text-xs transition-all"
                >
                  Guardar Movimiento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
