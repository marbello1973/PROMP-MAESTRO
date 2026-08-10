import React, { useState } from 'react';
import { Order, OrderStatus } from '../types';
import { ShoppingBag, Calendar, Clock, User, Phone, FileText, Share2, CheckCircle2, ChevronRight, XCircle } from 'lucide-react';
import { updateOrderStatus } from '../db/sqlite';

interface OrdersViewProps {
  orders: Order[];
  onRefreshOrders: () => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({ orders, onRefreshOrders }) => {
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  const statuses: Array<{ id: string; label: string }> = [
    { id: 'ALL', label: 'Todos' },
    { id: 'PENDING', label: 'Pendiente' },
    { id: 'CONFIRMED', label: 'Confirmado' },
    { id: 'PREPARING', label: 'En Preparación' },
    { id: 'READY', label: 'Listo' },
    { id: 'COMPLETED', label: 'Completado' },
    { id: 'CANCELLED', label: 'Cancelado' },
  ];

  const filteredOrders = orders.filter((o) => {
    if (selectedStatus === 'ALL') return true;
    return o.status === selectedStatus;
  });

  const formatCOP = (val: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    await updateOrderStatus(orderId, newStatus);
    onRefreshOrders();
    if (activeOrder && activeOrder.id === orderId) {
      setActiveOrder({ ...activeOrder, status: newStatus });
    }
  };

  const handleShareWhatsApp = (order: Order) => {
    let text = `🛒 *DETALLE DE PEDIDO #${order.id.substring(0, 8)}*\n`;
    text += `📅 Fecha: ${order.created_at.slice(0, 10)}\n`;
    text += `👤 Cliente: ${order.customer_name || 'Anónimo'}\n`;
    
    if (order.service_type === 'DINE_IN') {
      text += `📍 Servicio: 🏬 En Sitio (${order.table_number || 'Mesa'})\n`;
    } else if (order.service_type === 'DELIVERY') {
      text += `📍 Servicio: 🛵 Domicilio (${order.delivery_address || 'Sin dirección'})\n`;
    } else if (order.service_type === 'TAKEAWAY') {
      text += `📍 Servicio: 🛍️ Para Llevar\n`;
    }

    text += `📌 Estado: ${order.status}\n\n`;
    text += `*Productos:*\n`;

    if (order.items) {
      order.items.forEach((item) => {
        text += `• ${item.product_name} x${item.quantity} - ${formatCOP(item.unit_price)}\n`;
      });
    }

    text += `\n💰 *Total:* ${formatCOP(order.total)}\n`;
    if (order.notes) text += `📝 Observaciones: ${order.notes}\n`;

    const encoded = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-serif text-slate-900">Historial de Pedidos Locales</h2>
          <p className="text-xs text-slate-500">
            Registros almacenados localmente en SQLite ({orders.length} pedidos totales)
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {statuses.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedStatus(s.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedStatus === s.id
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
          <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">No hay pedidos registrados</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Los pedidos realizados desde el carrito se guardarán en tu SQLite local.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      #{order.id.substring(0, 8)}
                    </span>
                    <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded font-mono">
                      {order.created_at.substring(0, 10)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {order.service_type === 'DINE_IN' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-200">
                        🏬 {order.table_number || 'En Sitio'}
                      </span>
                    )}
                    {order.service_type === 'DELIVERY' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                        🛵 Domicilio
                      </span>
                    )}
                    {order.service_type === 'TAKEAWAY' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        🛍️ Para Llevar
                      </span>
                    )}

                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                        order.status === 'COMPLETED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : order.status === 'CANCELLED'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : order.status === 'PREPARING' || order.status === 'READY'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                <div className="mt-3 text-xs text-slate-600 space-y-1">
                  <p className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{order.customer_name || 'Cliente Mostrador'}</span>
                  </p>
                  {order.customer_phone && (
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{order.customer_phone}</span>
                    </p>
                  )}
                </div>

                {/* Items preview */}
                {order.items && order.items.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                    {order.items.slice(0, 3).map((item, i) => (
                      <div key={i} className="flex justify-between">
                        <span className="truncate pr-2">• {item.product_name} x{item.quantity}</span>
                        <span className="font-medium text-slate-900">{formatCOP(item.subtotal)}</span>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <p className="text-[10px] text-slate-400 italic">+ {order.items.length - 3} productos más</p>
                    )}
                  </div>
                )}
              </div>

              {/* Order Card Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">Total</span>
                  <span className="text-base font-black text-slate-900">{formatCOP(order.total)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleShareWhatsApp(order)}
                    className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold transition-all"
                    title="Compartir por WhatsApp"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>

                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                    className="text-xs bg-slate-50 border border-slate-300 font-bold text-slate-800 py-1.5 px-2 rounded-xl focus:outline-none"
                  >
                    {statuses
                      .filter((s) => s.id !== 'ALL')
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
