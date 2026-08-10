import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, Send, Tag, FileText, CheckCircle, Utensils, Bike, QrCode, MapPin } from 'lucide-react';
import { CartItem, ServiceType } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (index: number, newQty: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  onCheckout: (
    notes: string,
    discount: number,
    customerName: string,
    customerPhone: string,
    serviceType: ServiceType,
    tableNumber: string,
    deliveryAddress: string
  ) => Promise<string>;
  serviceType: ServiceType;
  onChangeServiceType: (type: ServiceType) => void;
  tableNumber: string;
  onChangeTableNumber: (tableNum: string) => void;
  onOpenQrModal: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
  serviceType,
  onChangeServiceType,
  tableNumber,
  onChangeTableNumber,
  onOpenQrModal,
}) => {
  if (!isOpen) return null;

  const [notes, setNotes] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = cartItems.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const total = Math.max(0, subtotal - appliedDiscount);

  const formatCOP = (val: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val);

  const handleApplyDiscount = () => {
    if (discountCode.trim().toUpperCase() === 'DESCUENTO10') {
      setAppliedDiscount(subtotal * 0.1);
    } else if (discountCode.trim().toUpperCase() === 'PROMPT15') {
      setAppliedDiscount(subtotal * 0.15);
    } else {
      alert('Código de descuento no válido. Prueba con PROMPT15 o DESCUENTO10');
    }
  };

  const handleProcessOrder = async () => {
    if (cartItems.length === 0) return;
    setIsSubmitting(true);
    try {
      const orderId = await onCheckout(
        notes,
        appliedDiscount,
        customerName,
        customerPhone,
        serviceType,
        tableNumber,
        deliveryAddress
      );
      setNotes('');
      setCustomerName('');
      setCustomerPhone('');
      setDeliveryAddress('');
      setDiscountCode('');
      setAppliedDiscount(0);
      onClose();
    } catch (err: any) {
      alert(`Error al guardar pedido: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-sm animate-fadeIn flex justify-end">
      <div className="w-full sm:max-w-md bg-white shadow-2xl border-l border-slate-200 flex flex-col justify-between h-full max-h-screen">
          
          {/* Cart Header */}
          <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-400" />
              <h2 className="font-bold text-lg font-serif">Carrito de Pedido</h2>
              <span className="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded-full font-bold">
                {cartItems.length}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content */}
          <div className="p-5 flex-1 overflow-y-auto space-y-4">
            {cartItems.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-slate-800 text-base">Tu carrito está vacío</h3>
                <p className="text-slate-500 text-xs max-w-xs mx-auto">
                  Agrega empanadas, deditos o combos del catálogo para registrar tu pedido local.
                </p>
              </div>
            ) : (
              <>
                {/* Item list */}
                <div className="space-y-3">
                  {cartItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-900 text-sm truncate">{item.product.name}</h4>
                        {item.selectedVariant && (
                          <p className="text-[11px] text-amber-700 font-medium">{item.selectedVariant}</p>
                        )}
                        <p className="text-xs font-semibold text-slate-500 mt-1">
                          {formatCOP(item.unitPrice)} c/u
                        </p>
                      </div>

                      {/* Quantity controls */}
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-lg p-1">
                          <button
                            onClick={() => onUpdateQuantity(idx, item.quantity - 1)}
                            className="w-6 h-6 rounded bg-slate-100 text-slate-800 font-bold hover:bg-slate-200 flex items-center justify-center text-xs"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-bold text-xs">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(idx, item.quantity + 1)}
                            className="w-6 h-6 rounded bg-slate-100 text-slate-800 font-bold hover:bg-slate-200 flex items-center justify-center text-xs"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => onRemoveItem(idx)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Service Mode Selection inside Cart */}
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                    Modo de Atención
                  </label>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onChangeServiceType('DINE_IN')}
                      className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 ${
                        serviceType === 'DINE_IN'
                          ? 'border-red-600 bg-red-50 text-red-900 font-bold ring-2 ring-red-500/20'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Utensils className="w-4 h-4 text-red-600 shrink-0" />
                      <div className="text-left leading-tight min-w-0">
                        <div className="text-xs font-bold truncate">Servicio en Sitio</div>
                        <div className="text-[10px] opacity-80 truncate">En Mesa</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onChangeServiceType('DELIVERY')}
                      className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 ${
                        serviceType === 'DELIVERY' || serviceType === 'TAKEAWAY'
                          ? 'border-red-600 bg-red-50 text-red-900 font-bold ring-2 ring-red-500/20'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Bike className="w-4 h-4 text-red-600 shrink-0" />
                      <div className="text-left leading-tight min-w-0">
                        <div className="text-xs font-bold truncate">Solicitar Domicilio</div>
                        <div className="text-[10px] opacity-80 truncate">O Para Llevar</div>
                      </div>
                    </button>
                  </div>

                  {serviceType === 'DINE_IN' ? (
                    <div className="p-2.5 bg-red-50/60 border border-red-200 rounded-xl space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-800">Mesa para la entrega:</span>
                        <select
                          value={tableNumber}
                          onChange={(e) => onChangeTableNumber(e.target.value)}
                          className="bg-white border border-slate-300 font-bold text-slate-900 py-1.5 px-2.5 rounded-lg text-base sm:text-xs"
                        >
                          {Array.from({ length: 12 }, (_, i) => `Mesa #${i + 1}`).map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={onOpenQrModal}
                        className="w-full py-2 px-2 bg-slate-900 text-amber-400 font-bold text-xs rounded-lg hover:bg-slate-800 flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <QrCode className="w-4 h-4" />
                        <span>Ver Código QR de esta Mesa</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2 pt-1">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onChangeServiceType('DELIVERY')}
                          className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border ${
                            serviceType === 'DELIVERY'
                              ? 'bg-red-600 text-white border-red-700 shadow-sm'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          🛵 A Domicilio
                        </button>
                        <button
                          type="button"
                          onClick={() => onChangeServiceType('TAKEAWAY')}
                          className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border ${
                            serviceType === 'TAKEAWAY'
                              ? 'bg-red-600 text-white border-red-700 shadow-sm'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          🛍️ Para Llevar
                        </button>
                      </div>

                      {serviceType === 'DELIVERY' && (
                        <input
                          type="text"
                          placeholder="Dirección completa para domicilio..."
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          className="w-full px-3 py-2.5 text-base sm:text-xs rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* Customer Details */}
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                    Datos del Cliente (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Nombre del Cliente"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2.5 text-base sm:text-xs rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <input
                    type="text"
                    placeholder="Teléfono / WhatsApp"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2.5 text-base sm:text-xs rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>

                {/* Discount Code */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                    Cupón de Descuento
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Ej: PROMPT15"
                      value={discountCode}
                      onChange={(e) => setDiscountCode(e.target.value)}
                      className="w-full px-3 py-2.5 text-base sm:text-xs rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500 uppercase font-semibold tracking-wider"
                    />
                    <button
                      type="button"
                      onClick={handleApplyDiscount}
                      className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-all shadow-sm flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <span>Aplicar Cupón</span>
                    </button>
                  </div>
                </div>

                {/* Order Notes */}
                <div className="space-y-1.5 pt-2">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                    Observaciones del Pedido
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Ej: Para entregar a las 3:00 PM, empacar salsas por separado..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-2.5 text-base sm:text-xs rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </>
            )}
          </div>

          {/* Cart Summary & Checkout Button */}
          {cartItems.length > 0 && (
            <div className="p-5 bg-slate-50 border-t border-slate-200 space-y-3">
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">{formatCOP(subtotal)}</span>
                </div>
                {appliedDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Descuento aplicado</span>
                    <span>-{formatCOP(appliedDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
                  <span>TOTAL</span>
                  <span className="text-red-700">{formatCOP(total)}</span>
                </div>
              </div>

              <button
                onClick={handleProcessOrder}
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold text-sm shadow-xl shadow-red-900/30 transition-all active:scale-98 flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                <span>{isSubmitting ? 'Guardando en SQLite...' : 'Confirmar Pedido Local'}</span>
              </button>
            </div>
          )}
        </div>
    </div>
  );
};
