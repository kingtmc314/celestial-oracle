import { PredictionInput } from './types';

export interface VaultProfile {
  id: string;
  name: string;
  createdAt: string;
  input: PredictionInput;
}

interface VaultFile {
  format: 'celestial-oracle-vault';
  v: 1;
  kdf: 'PBKDF2-SHA256';
  iter: number;
  salt: string;
  iv: string;
  data: string;
}

const ITER = 250000;

function toB64(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function fromB64(b64: string): Uint8Array<ArrayBuffer> {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveKey(pass: string, salt: Uint8Array<ArrayBuffer>, iter: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/** Encrypts profiles with a passphrase (PBKDF2-SHA256 → AES-256-GCM). Nothing leaves the device. */
export async function encryptVault(profiles: VaultProfile[], passphrase: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt, ITER);
  const plain = new TextEncoder().encode(JSON.stringify({ profiles }));
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain);
  const file: VaultFile = {
    format: 'celestial-oracle-vault',
    v: 1,
    kdf: 'PBKDF2-SHA256',
    iter: ITER,
    salt: toB64(salt),
    iv: toB64(iv),
    data: toB64(cipher),
  };
  return JSON.stringify(file);
}

export async function decryptVault(fileText: string, passphrase: string): Promise<VaultProfile[]> {
  let file: VaultFile;
  try {
    file = JSON.parse(fileText);
  } catch {
    throw new Error('NOT_A_VAULT');
  }
  if (file.format !== 'celestial-oracle-vault') throw new Error('NOT_A_VAULT');
  try {
    const key = await deriveKey(passphrase, fromB64(file.salt), file.iter);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(file.iv) }, key, fromB64(file.data));
    const parsed = JSON.parse(new TextDecoder().decode(plain));
    return (parsed.profiles || []) as VaultProfile[];
  } catch {
    throw new Error('WRONG_PASSPHRASE');
  }
}
