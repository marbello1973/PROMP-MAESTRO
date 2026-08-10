import React from 'react';
import { Download, Monitor, Smartphone, Apple, Laptop, Cpu, Globe, CheckCircle, ExternalLink } from 'lucide-react';

export const DownloadsView: React.FC = () => {
  const platforms = [
    {
      id: 'pwa',
      name: 'Web PWA (Navegador)',
      icon: Globe,
      status: 'Instalable Instantáneamente',
      description: 'Funciona en cualquier navegador moderno sin descargas externas. Soporta modo offline.',
      actionText: 'Instalar desde Navegador',
      isPwa: true,
      color: 'from-emerald-600 to-teal-700',
    },
    {
      id: 'windows',
      name: 'Windows Desktop (.exe / .msi)',
      icon: Monitor,
      status: 'Paquete Listo para Compilación',
      description: 'Ejecutable nativo para Windows 10/11 compilado con Flutter Desktop + Core Rust FFI.',
      actionText: 'Descargar Paquete Windows (v1.0.0)',
      downloadUrl: '#',
      color: 'from-blue-600 to-indigo-700',
    },
    {
      id: 'macos',
      name: 'macOS Desktop (.dmg)',
      icon: Laptop,
      status: 'Paquete Listo para Compilación',
      description: 'Instalador .dmg optimizado para chips Apple Silicon M1/M2/M3 y procesadores Intel.',
      actionText: 'Descargar Paquete macOS (.dmg)',
      downloadUrl: '#',
      color: 'from-slate-700 to-slate-900',
    },
    {
      id: 'linux',
      name: 'Linux Desktop (.AppImage / .deb)',
      icon: Cpu,
      status: 'Paquete Listo para Compilación',
      description: 'Compatible con Ubuntu, Debian, Fedora y Arch Linux. SQLite nativo embebido.',
      actionText: 'Descargar AppImage (.AppImage)',
      downloadUrl: '#',
      color: 'from-amber-600 to-orange-700',
    },
    {
      id: 'android',
      name: 'Android App (.apk)',
      icon: Smartphone,
      status: 'APK Instalable Directo',
      description: 'Aplicación Android nativa con almacenamiento SQLite interno y lector de códigos.',
      actionText: 'Descargar APK Android (v1.0.0)',
      downloadUrl: '#',
      color: 'from-emerald-700 to-green-800',
    },
    {
      id: 'ios',
      name: 'iOS (iPhone / iPad)',
      icon: Apple,
      status: 'TestFlight / App Store',
      description: 'Instalación para iOS mediante enlace de prueba TestFlight o App Store pública.',
      actionText: 'Enlace TestFlight iOS',
      downloadUrl: '#',
      color: 'from-pink-600 to-rose-700',
    },
  ];

  return (
    <div className="space-y-6 pb-20 max-w-5xl mx-auto">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-red-950 to-slate-900 text-white p-8 rounded-3xl border border-red-900/50 shadow-2xl space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-red-600/30 border border-red-500/50 flex items-center justify-center text-amber-400">
            <Download className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-black font-serif">Descargas Multiplataforma</h2>
            <p className="text-xs text-slate-300">
              Obtén Prompt Maestro en tu plataforma preferida con arquitectura Local-First + SQLite local
            </p>
          </div>
        </div>
      </div>

      {/* Grid of Platforms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {platforms.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${p.color} text-white flex items-center justify-center shadow-md`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{p.name}</h3>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full inline-block mt-0.5">
                        {p.status}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-slate-600 text-xs leading-relaxed">{p.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <button
                  onClick={() => {
                    alert(`Iniciando descarga / paquete de ${p.name}. Todos los datos funcionarán en modo Local-First.`);
                  }}
                  className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  <span>{p.actionText}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Build Instructions Box */}
      <div className="p-6 bg-slate-900 text-slate-300 rounded-3xl border border-slate-800 space-y-3 text-xs font-mono">
        <h4 className="text-white font-bold text-sm font-sans flex items-center gap-2">
          <Cpu className="w-4 h-4 text-amber-400" /> Compilación Nátiva desde Código Fuente (Flutter + Rust)
        </h4>
        <p className="text-slate-400">
          Para compilar los binarios nativos de escritorio y móvil en tu entorno de desarrollo local:
        </p>
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1 text-[11px] text-amber-300">
          <p># Compilación Flutter Desktop / Mobile:</p>
          <p>flutter build windows --release</p>
          <p>flutter build macos --release</p>
          <p>flutter build linux --release</p>
          <p>flutter build apk --release</p>
        </div>
      </div>
    </div>
  );
};
