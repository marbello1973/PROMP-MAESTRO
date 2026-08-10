/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Product, Category, InventoryMovement, Order, Customer, CartItem, ViewTab, ServiceType } from './types';
import { initSQLite, getAllProducts, getAllCategories, getAllMovements, getAllOrders, getAllCustomers, saveOrder } from './db/sqlite';
import { getOrCreateDeviceId } from './core/deviceId';
import { OrderEngine } from './core/ordersEngine';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { TableQrModal } from './components/TableQrModal';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import { CatalogView } from './views/CatalogView';
import { OrdersView } from './views/OrdersView';
import { AdminView } from './views/AdminView';
import { DownloadsView } from './views/DownloadsView';
import { v4 as uuidv4 } from 'uuid';

export default function App() {
  const [isDbLoaded, setIsDbLoaded] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  // Navigation & Service Mode state
  const [currentTab, setCurrentTab] = useState<ViewTab>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Service Location state (In-store / Table vs Delivery)
  const [serviceType, setServiceType] = useState<ServiceType>('DINE_IN');
  const [tableNumber, setTableNumber] = useState<string>('Mesa #1');
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [isTableQrModalOpen, setIsTableQrModalOpen] = useState<boolean>(false);

  // Cart & Modals
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProductDetail, setSelectedProductDetail] = useState<Product | null>(null);
  const [recentOrderSuccess, setRecentOrderSuccess] = useState<Order | null>(null);
  const [recentWhatsappMsg, setRecentWhatsappMsg] = useState('');
  const [isAdminAuthOpen, setIsAdminAuthOpen] = useState(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);

  // Online / Offline & PWA Install
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPwaBanner, setShowPwaBanner] = useState(false);

  const deviceId = getOrCreateDeviceId();

  // Load database on mount and check URL for Table QR parameters (?mesa=3)
  useEffect(() => {
    async function loadData() {
      try {
        await initSQLite();
        await refreshAllData();
      } catch (err) {
        console.error('Error initializing local SQLite database:', err);
      } finally {
        setIsDbLoaded(true);
      }

      // Read URL QR query params (e.g., ?mesa=3 or ?table=3)
      const params = new URLSearchParams(window.location.search);
      const urlMesa = params.get('mesa') || params.get('table');
      const urlService = params.get('service');
      if (urlMesa) {
        const formattedMesa = urlMesa.toLowerCase().startsWith('mesa') ? urlMesa : `Mesa #${urlMesa}`;
        setTableNumber(formattedMesa);
        setServiceType('DINE_IN');
      } else if (urlService === 'DELIVERY') {
        setServiceType('DELIVERY');
      }
    }
    loadData();

    // Online status listeners
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // PWA Install Prompt Listener
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPwaBanner(true);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const refreshAllData = async () => {
    const [prods, cats, movs, ords, custs] = await Promise.all([
      getAllProducts(),
      getAllCategories(),
      getAllMovements(),
      getAllOrders(),
      getAllCustomers(),
    ]);
    setProducts(prods);
    setCategories(cats);
    setMovements(movs);
    setOrders(ords);
    setCustomers(custs);
  };

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        setShowPwaBanner(false);
      }
      setDeferredPrompt(null);
    }
  };

  /* Cart Actions */
  const handleAddToCartQuick = (product: Product) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex((item) => item.product.id === product.id && !item.selectedVariant);
      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx].quantity += 1;
        return copy;
      } else {
        return [...prev, { product, quantity: 1, unitPrice: product.price }];
      }
    });
    setIsCartOpen(true);
  };

  const handleAddToCartWithVariant = (
    product: Product,
    qty: number,
    variant: string,
    unitPrice: number
  ) => {
    setCartItems((prev) => [
      ...prev,
      {
        product,
        quantity: qty,
        selectedVariant: variant,
        unitPrice,
      },
    ]);
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (index: number, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(index);
      return;
    }
    setCartItems((prev) => {
      const copy = [...prev];
      copy[index].quantity = newQty;
      return copy;
    });
  };

  const handleRemoveCartItem = (index: number) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  };

  /* Checkout Handler */
  const handleCheckoutOrder = async (
    notes: string,
    discount: number,
    customerName: string,
    customerPhone: string,
    checkoutServiceType?: ServiceType,
    checkoutTableNumber?: string,
    checkoutDeliveryAddress?: string
  ): Promise<string> => {
    if (cartItems.length === 0) throw new Error('El carrito está vacío');

    const activeServiceType = checkoutServiceType || serviceType;
    const activeTableNumber = checkoutTableNumber || tableNumber;
    const activeDeliveryAddress = checkoutDeliveryAddress || deliveryAddress;

    const subtotal = cartItems.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
    const total = Math.max(0, subtotal - discount);
    const orderId = `ord-${uuidv4().substring(0, 8)}`;
    const now = new Date().toISOString();

    const orderItemsList = cartItems.map((item, idx) => ({
      id: `item-${orderId}-${idx}`,
      order_id: orderId,
      product_id: item.product.id,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      subtotal: item.unitPrice * item.quantity,
      product_name: item.product.name,
    }));

    const newOrder: Order = {
      id: orderId,
      customer_id: null,
      customer_name: customerName || 'Cliente Mostrador',
      customer_phone: customerPhone || '',
      status: 'PENDING',
      service_type: activeServiceType,
      table_number: activeServiceType === 'DINE_IN' ? activeTableNumber : '',
      delivery_address: activeServiceType === 'DELIVERY' ? activeDeliveryAddress : '',
      subtotal,
      discount,
      total,
      notes,
      device_id: deviceId,
      created_at: now,
      updated_at: now,
      items: orderItemsList,
    };

    // Save to SQLite
    await saveOrder(newOrder, orderItemsList);

    // Build WhatsApp Message Payload
    const itemsWithNames: Array<[string, number, number, number]> = cartItems.map((item) => [
      item.selectedVariant ? `${item.product.name} (${item.selectedVariant})` : item.product.name,
      item.quantity,
      item.unitPrice,
      item.unitPrice * item.quantity,
    ]);

    const waMsg = OrderEngine.buildWhatsappMessage(newOrder, itemsWithNames);

    setRecentOrderSuccess(newOrder);
    setRecentWhatsappMsg(waMsg);
    setCartItems([]);
    await refreshAllData();

    return orderId;
  };

  if (!isDbLoaded) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-amber-500 animate-spin flex items-center justify-center font-bold text-lg shadow-lg">
          PM
        </div>
        <p className="font-serif font-bold text-lg text-slate-200">Inicializando Base de Datos SQLite Local...</p>
        <p className="text-xs text-slate-400">Cargando catálogo, movimientos e índices offline.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* PWA Banner if browser permits installation */}
      {showPwaBanner && (
        <PwaInstallBanner onInstall={handleInstallPwa} onDismiss={() => setShowPwaBanner(false)} />
      )}

      {/* Main Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartItems.reduce((acc, i) => acc + i.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        isOnline={isOnline}
        canInstallPwa={Boolean(deferredPrompt)}
        onInstallPwa={handleInstallPwa}
        isAdminUnlocked={isAdminUnlocked}
        onOpenAdminAuth={() => setIsAdminAuthOpen(true)}
      />

      {/* Main Content Layout with Responsive Desktop Sidebar */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        <Sidebar
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          isAdminUnlocked={isAdminUnlocked}
          deviceId={deviceId}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {currentTab === 'catalog' && (
            <CatalogView
              products={products}
              categories={categories}
              searchQuery={searchQuery}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onOpenDetail={setSelectedProductDetail}
              onAddToCart={handleAddToCartQuick}
              serviceType={serviceType}
              onChangeServiceType={setServiceType}
              tableNumber={tableNumber}
              onChangeTableNumber={setTableNumber}
              onOpenQrModal={() => setIsTableQrModalOpen(true)}
              deliveryAddress={deliveryAddress}
              onChangeDeliveryAddress={setDeliveryAddress}
            />
          )}

          {currentTab === 'orders' && (
            <OrdersView orders={orders} onRefreshOrders={refreshAllData} />
          )}

          {currentTab === 'admin' && (
            <AdminView
              products={products}
              categories={categories}
              movements={movements}
              orders={orders}
              customers={customers}
              onRefreshData={refreshAllData}
            />
          )}

          {currentTab === 'downloads' && <DownloadsView />}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        cartCount={cartItems.reduce((acc, i) => acc + i.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        onSelectCategoryFilter={() => setSelectedCategory(null)}
      />

      {/* MODALS */}
      <ProductDetailModal
        product={selectedProductDetail}
        onClose={() => setSelectedProductDetail(null)}
        onAddToCart={handleAddToCartWithVariant}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
        onCheckout={handleCheckoutOrder}
        serviceType={serviceType}
        onChangeServiceType={setServiceType}
        tableNumber={tableNumber}
        onChangeTableNumber={setTableNumber}
        onOpenQrModal={() => setIsTableQrModalOpen(true)}
      />

      <TableQrModal
        isOpen={isTableQrModalOpen}
        onClose={() => setIsTableQrModalOpen(false)}
        currentTable={tableNumber}
        onSelectTable={(tbl, mode) => {
          setTableNumber(tbl);
          setServiceType(mode);
        }}
      />

      <OrderSuccessModal
        order={recentOrderSuccess}
        onClose={() => setRecentOrderSuccess(null)}
        whatsappMessage={recentWhatsappMsg}
      />

      <AdminAuthModal
        isOpen={isAdminAuthOpen}
        onClose={() => setIsAdminAuthOpen(false)}
        onSuccess={() => {
          setIsAdminUnlocked(true);
          setCurrentTab('admin');
        }}
      />
    </div>
  );
}
