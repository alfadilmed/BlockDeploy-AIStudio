
import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret_min_32_chars');

export async function createToken(payload: { userId: string; walletAddress: string }) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as { userId: string; walletAddress: string };
  } catch (e) {
    return null;
  }
}

export function generateSiweMessage(address: string, nonce: string) {
  return `blockdeploy.io wants you to sign in with your Ethereum account:\n${address}\n\nNonce: ${nonce}`;
}
