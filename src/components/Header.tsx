import React from 'react';
import { ShoppingBag, Search, ShieldCheck, Download, WifiOff, Wifi, Smartphone, Menu, Layers } from 'lucide-react';
import { ViewTab } from '../types';

interface HeaderProps {
  currentTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  isOnline: boolean;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  isAdminUnlocked: boolean;
  onOpenAdminAuth: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  isOnline,
  canInstallPwa,
  onInstallPwa,
  isAdminUnlocked,
  onOpenAdminAuth,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => onSelectTab('catalog')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-red-900/40 font-black text-xl tracking-wider">
              PM
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-white font-serif">Prompt Maestro</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase tracking-widest hidden sm:inline-block">
                  Local-First
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Catálogo & Inventario Offline Multiplataforma</p>
            </div>
          </div>

          {/* Search Input in Header for Catalog */}
          {currentTab === 'catalog' && (
            <div className="flex-1 max-w-md mx-2 relative hidden md:block">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar empanadas, deditos, combos, salsas..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-sm rounded-xl bg-slate-800 text-slate-100 placeholder-slate-400 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
              />
            </div>
          )}

          {/* Right Action Icons & Status */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Online / Offline Local-First Status Indicator */}
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                isOnline
                  ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                  : 'bg-amber-950/60 text-amber-300 border-amber-800'
              }`}
              title={isOnline ? 'Conectado. Sincronización opcional lista.' : 'Modo Offline Activo. Operando 100% desde SQLite Local.'}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5 text-emerald-400" /> : <WifiOff className="w-3.5 h-3.5 text-amber-400" />}
              <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline (SQLite)'}</span>
            </div>

            {/* Install PWA button */}
            {canInstallPwa && (
              <button
                onClick={onInstallPwa}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-medium text-xs shadow-md transition-all active:scale-95"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Instalar PWA</span>
              </button>
            )}

            {/* Downloads hub tab */}
            <button
              onClick={() => onSelectTab('downloads')}
              className={`p-2 rounded-xl transition-all ${
                currentTab === 'downloads' ? 'bg-slate-800 text-amber-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
              title="Descargar Aplicaciones Nativas (Desktop / Mobile)"
            >
              <Download className="w-5 h-5" />
            </button>

            {/* Admin Unlock button */}
            <button
              onClick={() => {
                if (isAdminUnlocked) {
                  onSelectTab('admin');
                } else {
                  onOpenAdminAuth();
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                isAdminUnlocked
                  ? 'bg-red-950/50 border-red-700 text-red-300 hover:bg-red-900/60'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
              title="Panel Administrativo"
            >
              <ShieldCheck className={`w-4 h-4 ${isAdminUnlocked ? 'text-red-400' : 'text-slate-400'}`} />
              <span className="hidden md:inline">{isAdminUnlocked ? 'Admin Activo' : 'Admin'}</span>
            </button>

            {/* Shopping Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs sm:text-sm shadow-md shadow-red-900/30 transition-all active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Carrito</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-400 text-slate-950 font-black text-[11px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-900 animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {currentTab === 'catalog' && (
          <div className="pb-3 md:hidden">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar productos en catálogo local..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-base sm:text-sm rounded-xl bg-slate-800 text-slate-100 placeholder-slate-400 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
