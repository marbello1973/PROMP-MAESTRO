const ADMIN_HASH_KEY = 'prompt_maestro_admin_hash_v1';

// Default default PIN hash for "1234" if not customized
const DEFAULT_HASH = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'; // sha256("1234")

export async function hashPassword(plain: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyAdminPassword(input: string): Promise<boolean> {
  const storedHash = localStorage.getItem(ADMIN_HASH_KEY) || DEFAULT_HASH;
  const inputHash = await hashPassword(input);
  return inputHash === storedHash;
}

export async function setAdminPassword(newPlain: string): Promise<void> {
  const hash = await hashPassword(newPlain);
  localStorage.setItem(ADMIN_HASH_KEY, hash);
}
