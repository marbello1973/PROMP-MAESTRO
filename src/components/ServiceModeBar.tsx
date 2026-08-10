import React from 'react';
import { Utensils, Bike, QrCode, MapPin, ChevronDown, Sparkles, Store } from 'lucide-react';
import { ServiceType } from '../types';

interface ServiceModeBarProps {
  serviceType: ServiceType;
  onChangeServiceType: (type: ServiceType) => void;
  tableNumber: string;
  onChangeTableNumber: (tableNum: string) => void;
  onOpenQrModal: () => void;
  deliveryAddress?: string;
  onChangeDeliveryAddress?: (addr: string) => void;
}

export const ServiceModeBar: React.FC<ServiceModeBarProps> = ({
  serviceType,
  onChangeServiceType,
  tableNumber,
  onChangeTableNumber,
  onOpenQrModal,
  deliveryAddress = '',
  onChangeDeliveryAddress,
}) => {
  const tables = Array.from({ length: 12 }, (_, i) => `Mesa #${i + 1}`);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm space-y-3">
      
      {/* Top Title & Suggestion Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold text-red-600 uppercase tracking-widest bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full inline-block">
            Modo de Atención
          </span>
          <h3 className="text-sm font-bold text-slate-900 mt-1 font-serif">¿Dónde deseas recibir tu pedido?</h3>
        </div>

        {/* Quick QR button if on-site */}
        <button
          onClick={onOpenQrModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-bold transition-all shadow-sm self-start sm:self-auto"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>Escanear / Ver QR de Mesa</span>
        </button>
      </div>

      {/* Main 2 Service Mode Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        
        {/* Button 1: Servicio en Sitio / En Mesa */}
        <button
          type="button"
          onClick={() => onChangeServiceType('DINE_IN')}
          className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 relative ${
            serviceType === 'DINE_IN'
              ? 'border-red-600 bg-gradient-to-r from-red-50 to-amber-50/40 text-slate-900 ring-2 ring-red-600/20 shadow-sm'
              : 'border-slate-200 bg-slate-50/80 hover:bg-slate-100 text-slate-600'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              serviceType === 'DINE_IN'
                ? 'bg-red-600 text-white shadow-md shadow-red-900/30'
                : 'bg-slate-200 text-slate-600'
            }`}
          >
            <Utensils className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs sm:text-sm text-slate-900">Servicio en Sitio / En Mesa</span>
              {serviceType === 'DINE_IN' && (
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Estás en el restaurante. Te llevamos el pedido directo a tu mesa.
            </p>
          </div>
        </button>

        {/* Button 2: Domicilio o Para Llevar */}
        <button
          type="button"
          onClick={() => onChangeServiceType('DELIVERY')}
          className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 relative ${
            serviceType === 'DELIVERY' || serviceType === 'TAKEAWAY'
              ? 'border-red-600 bg-gradient-to-r from-red-50 to-amber-50/40 text-slate-900 ring-2 ring-red-600/20 shadow-sm'
              : 'border-slate-200 bg-slate-50/80 hover:bg-slate-100 text-slate-600'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              serviceType === 'DELIVERY' || serviceType === 'TAKEAWAY'
                ? 'bg-red-600 text-white shadow-md shadow-red-900/30'
                : 'bg-slate-200 text-slate-600'
            }`}
          >
            <Bike className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs sm:text-sm text-slate-900">Solicitar Domicilio / Llevar</span>
              {(serviceType === 'DELIVERY' || serviceType === 'TAKEAWAY') && (
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Estás lejos. Recibe en tu casa o pasa a recoger por la sucursal.
            </p>
          </div>
        </button>
      </div>

      {/* Dynamic Contextual Inputs */}
      {serviceType === 'DINE_IN' && (
        <div className="p-3 bg-red-50/70 border border-red-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-red-600 shrink-0" />
            <span className="font-bold text-slate-800">Número de Mesa Activo:</span>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={tableNumber}
              onChange={(e) => onChangeTableNumber(e.target.value)}
              className="bg-white border border-slate-300 font-bold text-slate-900 py-1.5 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 shadow-sm text-base sm:text-xs"
            >
              {tables.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <button
              onClick={onOpenQrModal}
              className="p-1.5 rounded-xl bg-slate-900 text-amber-400 hover:bg-slate-800 transition-all"
              title="Ver QR de esta Mesa"
            >
              <QrCode className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {(serviceType === 'DELIVERY' || serviceType === 'TAKEAWAY') && (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <MapPin className="w-4 h-4 text-red-600" />
              <span>Opciones de Entrega Externa:</span>
            </div>

            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => onChangeServiceType('DELIVERY')}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all ${
                  serviceType === 'DELIVERY'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Domicilio
              </button>
              <button
                type="button"
                onClick={() => onChangeServiceType('TAKEAWAY')}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all ${
                  serviceType === 'TAKEAWAY'
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Para Llevar
              </button>
            </div>
          </div>

          {serviceType === 'DELIVERY' && onChangeDeliveryAddress && (
            <div className="pt-1">
              <input
                type="text"
                placeholder="Dirección completa de entrega (Ej: Calle 45 #12-34 Apto 302)"
                value={deliveryAddress}
                onChange={(e) => onChangeDeliveryAddress(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-base sm:text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          )}

          {serviceType === 'TAKEAWAY' && (
            <p className="text-[11px] text-slate-500 bg-white p-2 rounded-xl border border-slate-200">
              🏪 Recogerás el pedido en nuestra barra de mostrador. Te avisaremos cuando esté listo.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
