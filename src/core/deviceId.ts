import { v4 as uuidv4 } from 'uuid';

const DEVICE_ID_KEY = 'prompt_maestro_device_id';

/**
 * Gets or creates a persistent device_id UUID stored in local storage.
 */
export function getOrCreateDeviceId(): string {
  try {
    let deviceId = localStorage.getItem(DEVICE_ID_KEY);
    if (!deviceId) {
      deviceId = `dev-${uuidv4().substring(0, 8)}`;
      localStorage.setItem(DEVICE_ID_KEY, deviceId);
    }
    return deviceId;
  } catch (err) {
    console.warn('LocalStorage not available, generating fallback device_id', err);
    return `dev-${uuidv4().substring(0, 8)}`;
  }
}
