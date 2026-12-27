import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { getSessionAdmin } from '@/lib/auth';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const admin = await getSessionAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: 'Admin authentication required.' },
        { status: 401 }
      );
    }

    const db = await getDb();
    const docs = await db
      .collection('inquiries')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      inquiries: docs.map((doc) => ({
        id: String(doc.id ?? doc._id),
        name: String(doc.name ?? ''),
        email: String(doc.email ?? ''),
        eventDate: String(doc.eventDate ?? ''),
        guestCount: String(doc.guestCount ?? ''),
        flavorPreferences: String(doc.flavorPreferences ?? ''),
        notes: String(doc.notes ?? ''),
        createdAt: String(doc.createdAt ?? ''),
      })),
    });
  } catch (err) {
    console.error('GET /api/inquiries error:', err);
    return NextResponse.json(
      { error: 'Failed to load inquiries.', inquiries: [] },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body?.name ?? '').trim();
    const email = String(body?.email ?? '').trim();
    const eventDate = String(body?.eventDate ?? '').trim();
    const guestCount = String(body?.guestCount ?? '').trim();
    const flavorPreferences = String(body?.flavorPreferences ?? '').trim();
    const notes = String(body?.notes ?? '').trim();

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required.' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const inquiry = {
      id: `INQ-${Math.floor(1000 + Math.random() * 9000)}`,
      name,
      email,
      eventDate,
      guestCount,
      flavorPreferences,
      notes,
      createdAt: new Date().toISOString(),
    };

    await db.collection('inquiries').insertOne(inquiry);

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (err) {
    console.error('POST /api/inquiries error:', err);
    return NextResponse.json(
      { error: 'Failed to save inquiry.' },
      { status: 500 }
    );
  }
}
