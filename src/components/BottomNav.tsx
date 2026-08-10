import React from 'react';
import { Store, Layers, ShoppingBag, ClipboardList, ShieldCheck } from 'lucide-react';
import { ViewTab } from '../types';

interface BottomNavProps {
  currentTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  cartCount: number;
  onOpenCart: () => void;
  onSelectCategoryFilter: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onSelectTab,
  cartCount,
  onOpenCart,
  onSelectCategoryFilter,
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900 border-t border-slate-800 lg:hidden px-2 py-1 shadow-2xl">
      <div className="flex items-center justify-around max-w-md mx-auto">
        <button
          onClick={() => onSelectTab('catalog')}
          className={`flex flex-col items-center py-1.5 px-3 rounded-xl transition-all ${
            currentTab === 'catalog' ? 'text-amber-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Store className="w-5 h-5" />
          <span className="text-[10px] mt-1">Inicio</span>
        </button>

        <button
          onClick={() => {
            onSelectTab('catalog');
            onSelectCategoryFilter();
          }}
          className="flex flex-col items-center py-1.5 px-3 rounded-xl text-slate-400 hover:text-slate-200"
        >
          <Layers className="w-5 h-5" />
          <span className="text-[10px] mt-1">Categorías</span>
        </button>

        <button
          onClick={onOpenCart}
          className="relative flex flex-col items-center py-1.5 px-3 rounded-xl text-slate-400 hover:text-slate-200"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-red-500 text-white font-black text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-1">Carrito</span>
        </button>

        <button
          onClick={() => onSelectTab('orders')}
          className={`flex flex-col items-center py-1.5 px-3 rounded-xl transition-all ${
            currentTab === 'orders' ? 'text-amber-400 font-bold' : 'text-slate-400'
          }`}
        >
          <ClipboardList className="w-5 h-5" />
          <span className="text-[10px] mt-1">Pedidos</span>
        </button>

        <button
          onClick={() => onSelectTab('admin')}
          className={`flex flex-col items-center py-1.5 px-3 rounded-xl transition-all ${
            currentTab === 'admin' ? 'text-amber-400 font-bold' : 'text-slate-400'
          }`}
        >
          <ShieldCheck className="w-5 h-5" />
          <span className="text-[10px] mt-1">Admin</span>
        </button>
      </div>
    </nav>
  );
};
