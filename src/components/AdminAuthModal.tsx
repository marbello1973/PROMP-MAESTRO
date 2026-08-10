import React, { useState } from 'react';
import { ShieldCheck, Lock, KeyRound, X } from 'lucide-react';
import { verifyAdminPassword } from '../core/security';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  if (!isOpen) return null;

  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setErrorMsg('');

    try {
      const isValid = await verifyAdminPassword(password);
      if (isValid) {
        onSuccess();
        onClose();
        setPassword('');
      } else {
        setErrorMsg('PIN / Contraseña incorrecta. El PIN por defecto es: 1234');
      }
    } catch (err: any) {
      setErrorMsg(`Error de verificación: ${err.message}`);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 relative animate-scaleUp text-slate-900">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mb-4">
          <ShieldCheck className="w-6 h-6" />
        </div>

        <h3 className="font-black text-xl font-serif">Autenticación Local</h3>
        <p className="text-xs text-slate-500 mt-1">
          Ingresa el PIN / Contraseña local para desbloquear el Panel Administrativo (inventario, CSV, clientes).
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
              PIN de Acceso Local
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                placeholder="Ingresa PIN (Default: 1234)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                className="w-full pl-9 pr-4 py-2.5 text-base sm:text-sm rounded-xl bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500 font-mono"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
              {errorMsg}
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isVerifying || !password}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 disabled:opacity-50"
            >
              {isVerifying ? 'Verificando Hash...' : 'Desbloquear Panel'}
            </button>
          </div>
        </form>

        <p className="text-[11px] text-slate-400 text-center mt-4">
          Hash verificado mediante Web Crypto API (SHA-256) sin transmitir datos a la red.
        </p>
      </div>
    </div>
  );
};
