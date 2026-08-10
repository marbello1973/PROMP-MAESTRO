import React from 'react';
import { CheckCircle2, Share2, Copy, X, Smartphone, MessageSquare } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Order } from '../types';

interface OrderSuccessModalProps {
  order: Order | null;
  onClose: () => void;
  whatsappMessage: string;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({ order, onClose, whatsappMessage }) => {
  if (!order) return null;

  React.useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // ignore
    }
  }, []);

  const handleCopyText = () => {
    navigator.clipboard.writeText(whatsappMessage);
    alert('Mensaje del pedido copiado al portapapeles.');
  };

  const handleOpenWhatsApp = () => {
    const encoded = encodeURIComponent(whatsappMessage);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  const formatCOP = (val: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 relative p-6 text-center space-y-4 animate-scaleUp">
        
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div>
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            Almacenado Localmente en SQLite
          </span>
          <h2 className="text-2xl font-black text-slate-900 mt-2 font-serif">¡Pedido Confirmado!</h2>
          <p className="text-xs text-slate-500 mt-1">
            Pedido ID: <span className="font-mono font-bold text-slate-800">#{order.id.substring(0, 8)}</span>
          </p>
        </div>

        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left text-xs space-y-2">
          <div className="flex justify-between font-semibold">
            <span className="text-slate-500">Total a Pagar:</span>
            <span className="text-slate-900 font-bold text-sm">{formatCOP(order.total)}</span>
          </div>
          <div className="flex justify-between font-semibold">
            <span className="text-slate-500">Servicio:</span>
            <span className="text-red-700 bg-red-100 px-2 py-0.5 rounded font-bold">
              {order.service_type === 'DINE_IN'
                ? `🏬 En Sitio (${order.table_number || 'Mesa'})`
                : order.service_type === 'DELIVERY'
                ? '🛵 Domicilio'
                : '🛍️ Para Llevar'}
            </span>
          </div>
          {order.service_type === 'DELIVERY' && order.delivery_address && (
            <div className="text-[11px] text-slate-600 bg-white p-2 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-800">Dirección:</span> {order.delivery_address}
            </div>
          )}
          <div className="flex justify-between font-semibold">
            <span className="text-slate-500">Estado:</span>
            <span className="text-amber-700 bg-amber-100 px-2 py-0.5 rounded font-bold">{order.status}</span>
          </div>
          <p className="text-slate-400 text-[11px] pt-2 border-t border-slate-200">
            El pedido está guardado en la base de datos local del dispositivo de manera totalmente offline.
          </p>
        </div>

        {/* WhatsApp Sharing Optional Action */}
        <div className="space-y-2 pt-2">
          <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Compartir Pedido (Opcional)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleOpenWhatsApp}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all active:scale-95"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Enviar WhatsApp</span>
            </button>
            <button
              onClick={handleCopyText}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs shadow-md transition-all active:scale-95"
            >
              <Copy className="w-4 h-4" />
              <span>Copiar Texto</span>
            </button>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors mt-2"
        >
          Volver al Catálogo
        </button>
      </div>
    </div>
  );
};
