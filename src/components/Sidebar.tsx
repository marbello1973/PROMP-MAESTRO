import React from 'react';
import { Store, ShoppingBag, ShieldCheck, Download, HardDrive, Cpu, Database } from 'lucide-react';
import { ViewTab } from '../types';

interface SidebarProps {
  currentTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
  isAdminUnlocked: boolean;
  deviceId: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab, isAdminUnlocked, deviceId }) => {
  const navItems = [
    { id: 'catalog' as ViewTab, label: 'Catálogo Gourmet', icon: Store },
    { id: 'orders' as ViewTab, label: 'Historial de Pedidos', icon: ShoppingBag },
    { id: 'admin' as ViewTab, label: 'Panel Administrativo', icon: ShieldCheck, isProtected: true },
    { id: 'downloads' as ViewTab, label: 'Descargar Apps Nativas', icon: Download },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 hidden lg:flex flex-col justify-between shrink-0 p-4 text-slate-300">
      <div className="space-y-6">
        <div>
          <p className="px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Navegación Principal</p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-md shadow-red-900/30'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.isProtected && !isAdminUnlocked && (
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700">Lock</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Local-First Tech Badge */}
        <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs">
            <Cpu className="w-4 h-4" />
            <span>Rust + SQLite Engine</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            100% Local-First. Persistencia SQLite local sin dependencias de servidor externo.
          </p>
          <div className="pt-2 border-t border-slate-900 flex items-center gap-2 text-[10px] text-slate-500 font-mono">
            <Database className="w-3 h-3 text-emerald-400" />
            <span className="truncate">Device ID: {deviceId}</span>
          </div>
        </div>
      </div>

      <div className="text-center pt-4 border-t border-slate-800 text-slate-500 text-[11px]">
        Prompt Maestro v1.0.0
      </div>
    </aside>
  );
};
