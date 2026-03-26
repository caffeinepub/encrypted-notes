// AES-GCM encryption utilities using Web Crypto API
// Key is derived from user's principal using PBKDF2

const SALT_PREFIX = "ciphernote-v1-";
const IV_LENGTH = 12;
const KEY_LENGTH = 256;
const PBKDF2_ITERATIONS = 100000;

const keyCache = new Map<string, CryptoKey>();

export async function deriveKey(principal: string): Promise<CryptoKey> {
  if (keyCache.has(principal)) {
    return keyCache.get(principal)!;
  }

  const salt = new TextEncoder().encode(SALT_PREFIX + principal);
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(principal),
    { name: "PBKDF2" },
    false,
    ["deriveKey"],
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: KEY_LENGTH },
    false,
    ["encrypt", "decrypt"],
  );

  keyCache.set(principal, key);
  return key;
}

export async function encryptText(
  key: CryptoKey,
  plaintext: string,
): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const encoded = new TextEncoder().encode(plaintext);

  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded,
  );

  // Combine IV + ciphertext and base64-encode
  const combined = new Uint8Array(iv.length + ciphertext.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(ciphertext), iv.length);

  return btoa(String.fromCharCode(...combined));
}

export async function decryptText(
  key: CryptoKey,
  encoded: string,
): Promise<string> {
  try {
    const combined = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
    const iv = combined.slice(0, IV_LENGTH);
    const ciphertext = combined.slice(IV_LENGTH);

    const plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      ciphertext,
    );

    return new TextDecoder().decode(plaintext);
  } catch {
    // If decryption fails (e.g., not yet encrypted data), return as-is
    return encoded;
  }
}

export function clearKeyCache() {
  keyCache.clear();
}
