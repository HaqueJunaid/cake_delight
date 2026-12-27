import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import {
  buildInitials,
  createSessionToken,
  getSessionAdmin,
  hashPassword,
  SESSION_COOKIE_NAME,
} from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body?.name ?? '').trim();
    const email = String(body?.email ?? '').trim().toLowerCase();
    const password = String(body?.password ?? '');
    const role = String(body?.role ?? '').trim() || 'Head Baker';

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const adminsCount = await db.collection('admins').countDocuments();

    // Only allow open registration for the very first admin account;
    // subsequent admin accounts require an active admin session.
    if (adminsCount > 0) {
      const currentAdmin = await getSessionAdmin();
      if (!currentAdmin) {
        return NextResponse.json(
          { error: 'An admin account already exists. Please sign in.' },
          { status: 403 }
        );
      }
    }

    const existing = await db.collection('admins').findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const initials = buildInitials(name, email);
    const passwordHash = hashPassword(password);

    const insertResult = await db.collection('admins').insertOne({
      name,
      email,
      role,
      initials,
      passwordHash,
      createdAt: new Date().toISOString(),
    });

    const user = {
      id: insertResult.insertedId.toString(),
      name,
      email,
      role,
      initials,
    };

    const token = createSessionToken(user, true);
    const res = NextResponse.json({ user }, { status: 201 });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch (err) {
    console.error('Admin register error:', err);
    return NextResponse.json(
      { error: 'Could not create admin account. Please check your database connection.' },
      { status: 500 }
    );
  }
}
