import { authenticator } from 'otplib';
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

const ENCRYPTION_KEY = process.env.TOTP_SECRET_ENCRYPTION_KEY!; // 32 chars

// ── Encrypt/decrypt TOTP secret stored in Firestore ──────────────────────────
export function encryptSecret(secret: string): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  const encrypted = Buffer.concat([cipher.update(secret), cipher.final()]);
  return `${iv.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptSecret(encrypted: string): string {
  const [ivHex, encHex] = encrypted.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const enc = Buffer.from(encHex, 'hex');
  const decipher = createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString();
}

// ── Generate a new TOTP secret + otpauth URI for QR Code ──────────────────────
export function generateTotpSecret(email: string) {
  const secret = authenticator.generateSecret();
  const otpauthUrl = authenticator.keyuri(email, 'Rasta Discos Admin', secret);
  return { secret, otpauthUrl };
}

// ── Verify a TOTP token ────────────────────────────────────────────────────────
export function verifyTotpToken(token: string, secret: string): boolean {
  return authenticator.verify({ token, secret });
}
