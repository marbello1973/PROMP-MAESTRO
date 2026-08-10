import React from 'react';
import { Smartphone, Download, X } from 'lucide-react';

interface PwaInstallBannerProps {
  onInstall: () => void;
  onDismiss: () => void;
}

export const PwaInstallBanner: React.FC<PwaInstallBannerProps> = ({ onInstall, onDismiss }) => {
  return (
    <div className="bg-gradient-to-r from-slate-900 via-red-950 to-slate-900 text-white p-3.5 border-b border-red-900/50 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-red-600/30 border border-red-500/50 flex items-center justify-center text-amber-400 shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold">¿Deseas instalar esta app en tu dispositivo?</p>
            <p className="text-slate-300 text-xs hidden sm:block">
              Instala la PWA para un acceso instantáneo offline desde tu pantalla de inicio sin usar el navegador.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onInstall}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 font-bold text-xs shadow-md transition-all active:scale-95 text-white"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Instalar Aplicación</span>
          </button>
          <button
            onClick={onDismiss}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
