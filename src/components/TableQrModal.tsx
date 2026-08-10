import React, { useState } from 'react';
import { X, QrCode, Check, Download, Share2, Utensils, Sparkles, Copy } from 'lucide-react';
import { ServiceType } from '../types';

interface TableQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTable: string;
  onSelectTable: (tableNum: string, mode: ServiceType) => void;
}

export const TableQrModal: React.FC<TableQrModalProps> = ({
  isOpen,
  onClose,
  currentTable,
  onSelectTable,
}) => {
  if (!isOpen) return null;

  const tables = Array.from({ length: 12 }, (_, i) => `Mesa #${i + 1}`);
  const [selectedTable, setSelectedTable] = useState<string>(currentTable || 'Mesa #1');
  const [copied, setCopied] = useState(false);

  const tableNumOnly = selectedTable.replace('Mesa #', '').trim();
  const currentUrl = window.location.origin + window.location.pathname;
  const qrTargetUrl = `${currentUrl}?mesa=${tableNumOnly}&service=DINE_IN`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
    qrTargetUrl
  )}&color=0f172a&bgcolor=ffffff`;

  const handleApplyTable = () => {
    onSelectTable(selectedTable, 'DINE_IN');
    onClose();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(qrTargetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 relative flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-red-600 flex items-center justify-center text-white">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base font-serif">Código QR de Servicio en Mesa</h3>
              <p className="text-[11px] text-slate-400">Escanea o selecciona una mesa para pedir en sitio</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-center">
          
          {/* Table Selector Grid */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Seleccionar Número de Mesa
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {tables.map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTable(t)}
                  className={`py-2 px-1 rounded-xl text-xs font-bold transition-all border ${
                    selectedTable === t
                      ? 'bg-red-600 text-white border-red-700 shadow-md shadow-red-900/30 scale-105'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Display QR Card */}
          <div className="bg-gradient-to-b from-slate-50 to-slate-100 p-6 rounded-3xl border border-slate-200 space-y-4 shadow-inner">
            <div className="inline-block bg-white p-4 rounded-2xl shadow-md border border-slate-200 relative">
              <img
                src={qrImageUrl}
                alt={`QR Code ${selectedTable}`}
                className="w-44 h-44 mx-auto object-contain"
              />
              <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-xs font-bold text-slate-900">
                <Utensils className="w-3.5 h-3.5 text-red-600" />
                <span>{selectedTable}</span>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-800">
                QR de Mesa para Pedido Directo
              </p>
              <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                Al escanear este código con la cámara del celular, la aplicación abrirá directamente el menú asignando {selectedTable}.
              </p>
            </div>

            {/* Direct URL Box */}
            <div className="flex items-center gap-1.5 bg-white p-2 rounded-xl border border-slate-300 text-[11px] font-mono text-slate-600 max-w-sm mx-auto">
              <span className="truncate flex-1 text-left">{qrTargetUrl}</span>
              <button
                onClick={handleCopyLink}
                className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-bold hover:bg-slate-800 flex items-center gap-1 shrink-0"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs transition-all"
          >
            Cancelar
          </button>
          
          <button
            onClick={handleApplyTable}
            className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Utensils className="w-4 h-4" />
            <span>Asignar {selectedTable} a Mi Pedido</span>
          </button>
        </div>
      </div>
    </div>
  );
};
