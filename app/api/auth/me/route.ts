import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { getSessionAdmin } from '@/lib/auth';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const user = await getSessionAdmin();
    let needsSetup = false;

    try {
      const db = await getDb();
      const count = await db.collection('admins').countDocuments();
      needsSetup = count === 0;
    } catch {
      // If DB is temporarily unreachable, don't crash auth check
    }

    return NextResponse.json({ user, needsSetup });
  } catch {
    return NextResponse.json({ user: null, needsSetup: false });
  }
}
