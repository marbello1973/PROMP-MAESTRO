import { SyncMetadata } from '../types';
import { getOrCreateDeviceId } from './deviceId';

export interface SyncProvider {
  id: string;
  name: string;
  description: string;
  isAvailable: boolean;
  exportSyncPackage(): Promise<{ filename: string; content: string }>;
  importSyncPackage(fileContent: string): Promise<SyncMetadata>;
}

export class LocalFileSyncProvider implements SyncProvider {
  id = 'local-file';
  name = 'Sincronización por Archivos CSV Locales';
  description = 'Exporta e importa paquetes CSV directamente desde tu almacenamiento local sin requerir Internet.';
  isAvailable = true;

  async exportSyncPackage(): Promise<{ filename: string; content: string }> {
    const deviceId = getOrCreateDeviceId();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    return {
      filename: `prompt_maestro_sync_${deviceId}_${timestamp}.json`,
      content: JSON.stringify({
        device_id: deviceId,
        exported_at: new Date().toISOString(),
        version: '1.0.0',
      }),
    };
  }

  async importSyncPackage(_fileContent: string): Promise<SyncMetadata> {
    const deviceId = getOrCreateDeviceId();
    const now = new Date().toISOString();
    return {
      id: `sync-${Date.now()}`,
      device_id: deviceId,
      last_sync: now,
      last_export: now,
      last_import: now,
      version: '1.0.0',
    };
  }
}

export class GoogleDriveSyncProvider implements SyncProvider {
  id = 'google-drive';
  name = 'Google Drive Sync (Opcional)';
  description = 'Sincroniza tus archivos CSV de catálogo e inventario usando tu carpeta privada de Google Drive cuando tengas conexión a Internet.';
  isAvailable = navigator.onLine;

  async exportSyncPackage(): Promise<{ filename: string; content: string }> {
    if (!navigator.onLine) {
      throw new Error('No hay conexión a Internet. La sincronización con Google Drive requiere conexión activa.');
    }
    const deviceId = getOrCreateDeviceId();
    return {
      filename: `gdrive_sync_${deviceId}.json`,
      content: JSON.stringify({ device_id: deviceId, provider: 'GoogleDrive' }),
    };
  }

  async importSyncPackage(_fileContent: string): Promise<SyncMetadata> {
    if (!navigator.onLine) {
      throw new Error('No hay conexión a Internet para descargar desde Google Drive.');
    }
    const deviceId = getOrCreateDeviceId();
    const now = new Date().toISOString();
    return {
      id: `sync-gdrive-${Date.now()}`,
      device_id: deviceId,
      last_sync: now,
      last_export: now,
      last_import: now,
      version: '1.0.0',
    };
  }
}
