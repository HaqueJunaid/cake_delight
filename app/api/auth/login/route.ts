import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import {
  buildInitials,
  createSessionToken,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? '').trim().toLowerCase();
    const password = String(body?.password ?? '');
    const keepSignedIn = Boolean(body?.keepSignedIn);

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Please enter both email and password.' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const admin = await db.collection('admins').findOne({ email });

    if (!admin || !admin.passwordHash || !verifyPassword(password, admin.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const user = {
      id: admin._id.toString(),
      email: admin.email as string,
      name: (admin.name as string) || 'Bakery Admin',
      role: (admin.role as string) || 'Head Baker',
      initials: (admin.initials as string) || buildInitials(admin.name || '', admin.email),
    };

    const token = createSessionToken(user, keepSignedIn);
    const res = NextResponse.json({ user });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: keepSignedIn ? 60 * 60 * 24 * 30 : 60 * 60 * 12,
    });

    return res;
  } catch (err) {
    console.error('Admin login error:', err);
    return NextResponse.json(
      { error: 'Could not connect to the database. Please try again.' },
      { status: 500 }
    );
  }
}
