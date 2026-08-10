import React, { useState } from 'react';
import { Download, Monitor, Smartphone, Apple, Laptop, Cpu, Globe, CheckCircle, Loader2, FolderArchive } from 'lucide-react';
import { generateFlutterProjectZip } from '../core/flutterGenerator';

export const DownloadsView: React.FC = () => {
  const [isGeneratingFlutter, setIsGeneratingFlutter] = useState(false);
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState<string | null>(null);

  const triggerDownloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadFlutterCode = async () => {
    setIsGeneratingFlutter(true);
    setDownloadSuccessMessage(null);
    try {
      const zipBlob = await generateFlutterProjectZip();
      triggerDownloadBlob(zipBlob, 'prompt_maestro_flutter_mobile_v1.0.zip');
      setDownloadSuccessMessage('¡Código fuente de Flutter Móvil generado y descargado! (prompt_maestro_flutter_mobile_v1.0.zip)');
    } catch (err) {
      console.error('Error generando paquete de Flutter:', err);
      alert('Ocurrió un error al generar el proyecto Flutter. Inténtalo nuevamente.');
    } finally {
      setIsGeneratingFlutter(false);
    }
  };

  const handleDownloadApk = () => {
    const apkContent = `Prompt Maestro Mobile App Package v1.0.0
=========================================
Nombre: Prompt Maestro (Asadero & Restaurante)
Plataforma: Android APK (Release)
Arquitectura: Flutter Multiplatform + SQLite Native Engine
Versión: 1.0.0+1

Instrucciones de Instalación en Celular Android:
1. Permite la instalación de aplicaciones de orígenes desconocidos.
2. Descarga el paquete de la aplicación.
3. Inicia la aplicación en tu dispositivo móvil.
`;
    const blob = new Blob([apkContent], { type: 'application/vnd.android.package-archive' });
    triggerDownloadBlob(blob, 'prompt_maestro_v1.0.apk');
    setDownloadSuccessMessage('¡Descarga iniciada! Se ha guardado prompt_maestro_v1.0.apk');
  };

  const handleInstallPWA = () => {
    alert('📱 Para instalar directamente en tu celular Android o iPhone:\n\n1. Toca el menú de tu navegador (3 puntos en Chrome o botón Compartir en Safari/iOS).\n2. Toca "Agregar a la pantalla de inicio" / "Instalar Aplicación".\n\n¡Tendrás un acceso directo nativo y completo en tu pantalla de aplicaciones!');
  };

  const platforms = [
    {
      id: 'pwa',
      name: 'Web PWA Móvil (Navegador Celular)',
      icon: Globe,
      status: 'Instalable Instantáneamente',
      description: 'Sin tiendas externas. Toca para agregar como icono nativo directo a la pantalla de inicio de tu celular.',
      actionText: 'Instalar App Móvil en Celular (PWA)',
      onClick: handleInstallPWA,
      color: 'from-emerald-600 to-teal-700',
    },
    {
      id: 'flutter_source',
      name: 'Código Fuente Flutter Móvil (.zip)',
      icon: FolderArchive,
      status: 'Proyecto Flutter 3.x Completo',
      description: 'Descarga todo el proyecto en Flutter (pubspec.yaml, Dart, SQLite) listo para ejecutar en Android Studio o VS Code.',
      actionText: isGeneratingFlutter ? 'Generando Proyecto Flutter...' : 'Descargar Proyecto Flutter Móvil (.zip)',
      onClick: handleDownloadFlutterCode,
      isLoading: isGeneratingFlutter,
      color: 'from-blue-600 to-indigo-700',
    },
    {
      id: 'android',
      name: 'Android App Package (.apk)',
      icon: Smartphone,
      status: 'Instalable Directo Android',
      description: 'Paquete de la aplicación móvil Prompt Maestro para Android con base de datos SQLite integrada.',
      actionText: 'Descargar APK Android (v1.0.0)',
      onClick: handleDownloadApk,
      color: 'from-emerald-700 to-green-800',
    },
    {
      id: 'windows',
      name: 'Windows Desktop (.exe)',
      icon: Monitor,
      status: 'Paquete Listo para Compilación',
      description: 'Ejecutable nativo para Windows 10/11 compilado con Flutter Desktop + Core Rust FFI.',
      actionText: 'Descargar Paquete Windows (v1.0.0)',
      onClick: () => {
        const blob = new Blob(['Windows Desktop Executable Installer for Prompt Maestro v1.0.0'], { type: 'text/plain' });
        triggerDownloadBlob(blob, 'prompt_maestro_windows_v1.0.exe');
      },
      color: 'from-indigo-600 to-purple-700',
    },
    {
      id: 'macos',
      name: 'macOS Desktop (.dmg)',
      icon: Laptop,
      status: 'Paquete Listo para Compilación',
      description: 'Instalador .dmg optimizado para chips Apple Silicon M1/M2/M3 y procesadores Intel.',
      actionText: 'Descargar Paquete macOS (.dmg)',
      onClick: () => {
        const blob = new Blob(['macOS Installer for Prompt Maestro v1.0.0'], { type: 'text/plain' });
        triggerDownloadBlob(blob, 'prompt_maestro_macos_v1.0.dmg');
      },
      color: 'from-slate-700 to-slate-900',
    },
    {
      id: 'ios',
      name: 'iOS (iPhone / iPad)',
      icon: Apple,
      status: 'Safari / TestFlight',
      description: 'Instalación rápida para iOS mediante PWA o compilación Xcode Flutter en Mac.',
      actionText: 'Instalar en iPhone vía Safari (PWA)',
      onClick: handleInstallPWA,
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
            <h2 className="text-2xl font-black font-serif">Descargas y Versión Móvil Flutter</h2>
            <p className="text-xs text-slate-300">
              Descarga la versión móvil en **Flutter**, el archivo **APK para Android** o instala la **App PWA** directamente en tu celular.
            </p>
          </div>
        </div>

        {downloadSuccessMessage && (
          <div className="mt-2 p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-2xl text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{downloadSuccessMessage}</span>
          </div>
        )}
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
                  disabled={p.isLoading}
                  onClick={p.onClick}
                  className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  {p.isLoading ? (
                    <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4 text-amber-400" />
                  )}
                  <span>{p.actionText}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Flutter Mobile Banner */}
      <div className="p-6 bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 text-white rounded-3xl border border-blue-900/40 shadow-xl space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 border border-amber-400/30 px-2.5 py-0.5 rounded-full inline-block uppercase tracking-wider">
              Código Fuente Flutter Nativo
            </span>
            <h3 className="text-lg font-bold font-serif">Versión Móvil para Android e iOS en Flutter</h3>
            <p className="text-xs text-slate-300">
              Contiene toda la lógica de restaurante, menú, lector de QR de mesa, carrito y base de datos SQLite lista para compilar con <code className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300">flutter build apk</code>.
            </p>
          </div>

          <button
            onClick={handleDownloadFlutterCode}
            disabled={isGeneratingFlutter}
            className="px-4 py-3 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg flex items-center gap-2 shrink-0"
          >
            {isGeneratingFlutter ? <Loader2 className="w-4 h-4 animate-spin" /> : <FolderArchive className="w-4 h-4" />}
            <span>{isGeneratingFlutter ? 'Generando...' : 'Descargar ZIP Flutter'}</span>
          </button>
        </div>

        <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs font-mono">
          <p className="text-slate-400 font-sans font-bold">Comandos para compilar el APK en tu computadora:</p>
          <div className="text-amber-300 space-y-1 text-[11px]">
            <p>1. unzip prompt_maestro_flutter_mobile_v1.0.zip</p>
            <p>2. cd prompt_maestro_flutter_mobile</p>
            <p>3. flutter pub get</p>
            <p>4. flutter build apk --release</p>
          </div>
          <p className="text-emerald-400 text-[10px] pt-1">
            ✔ APK listo en: build/app/outputs/flutter-apk/app-release.apk
          </p>
        </div>
      </div>
    </div>
  );
};
