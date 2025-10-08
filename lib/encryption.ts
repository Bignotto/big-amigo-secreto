const ENCODER = new TextEncoder();
const DECODER = new TextDecoder();

const ALGORITHM = "AES-GCM";
const IV_LENGTH = 12;

const ensureCrypto = (): Crypto => {
  if (typeof window === "undefined") {
    throw new Error("Web Crypto is only available no cliente.");
  }

  if (!window.crypto?.subtle) {
    throw new Error("Este navegador não suporta Web Crypto API.");
  }

  return window.crypto;
};

const toBase64Url = (buffer: ArrayBuffer): string => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromBase64Url = (base64: string): ArrayBuffer => {
  const normalized = base64.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4;
  const padded = normalized + (pad ? "=".repeat(4 - pad) : "");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

export const generateSymmetricKey = async (): Promise<CryptoKey> => {
  const crypto = ensureCrypto();
  return crypto.subtle.generateKey(
    {
      name: ALGORITHM,
      length: 256
    },
    true,
    ["encrypt", "decrypt"]
  );
};

export const exportKey = async (key: CryptoKey): Promise<string> => {
  const crypto = ensureCrypto();
  const buffer = await crypto.subtle.exportKey("raw", key);
  return toBase64Url(buffer);
};

export const importKey = async (serializedKey: string): Promise<CryptoKey> => {
  const crypto = ensureCrypto();
  const buffer = fromBase64Url(serializedKey);
  return crypto.subtle.importKey(
    "raw",
    buffer,
    {
      name: ALGORITHM
    },
    true,
    ["encrypt", "decrypt"]
  );
};

export const encryptPayload = async (
  payload: unknown,
  key: CryptoKey
): Promise<string> => {
  const crypto = ensureCrypto();
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const data = ENCODER.encode(JSON.stringify(payload));
  const encrypted = await crypto.subtle.encrypt(
    {
      name: ALGORITHM,
      iv
    },
    key,
    data
  );

  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encrypted), iv.length);

  return toBase64Url(combined.buffer);
};

export const decryptPayload = async <T>(
  ciphertext: string,
  key: CryptoKey
): Promise<T> => {
  const crypto = ensureCrypto();
  const buffer = fromBase64Url(ciphertext);
  const iv = buffer.slice(0, IV_LENGTH);
  const data = buffer.slice(IV_LENGTH);

  const decrypted = await crypto.subtle.decrypt(
    {
      name: ALGORITHM,
      iv: new Uint8Array(iv)
    },
    key,
    data
  );

  const decoded = DECODER.decode(decrypted);
  return JSON.parse(decoded) as T;
};
