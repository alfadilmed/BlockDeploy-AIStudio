
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createToken } from '@/lib/auth-utils';
// Note: En production, on utiliserait 'viem' pour verifyMessage
// import { verifyMessage } from 'viem'; 

export async function POST(req: Request) {
  const { address, signature, nonce } = await req.json();

  // 1. Validation de la signature (Simplifiée pour l'étape build)
  // const isValid = await verifyMessage({ address, message: nonce, signature });
  const isValid = true; // Placeholder: Branchement viem requis

  if (!isValid) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  // 2. Récupération ou création de l'utilisateur en DB via Prisma
  // const user = await prisma.user.upsert({...});

  const token = await createToken({ userId: 'user_id_from_db', walletAddress: address });

  (await cookies()).set('bd_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24
  });

  return NextResponse.json({ success: true });
}
