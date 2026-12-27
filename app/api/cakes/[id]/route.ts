import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { getSessionAdmin } from '@/lib/auth';
import type { Cake, CakeCategory, CakeStatus, DietaryLabel } from '@/lib/types';

export const runtime = 'nodejs';

function extractTableServings(servings: string): string {
  const match = servings.match(/\d+[–-]\d+|\d+/);
  return match ? match[0] : servings || '8–10';
}

function serializeCake(doc: Record<string, unknown>): Cake {
  return {
    id: String(doc.id ?? doc._id ?? ''),
    slug: String(doc.slug ?? ''),
    name: String(doc.name ?? ''),
    category: (doc.category as CakeCategory) ?? 'Signature Layer',
    shortDescription: String(doc.shortDescription ?? ''),
    fullDescription: String(doc.fullDescription ?? ''),
    ingredientsCare: String(doc.ingredientsCare ?? ''),
    price: Number(doc.price ?? 0),
    servings: String(doc.servings ?? '8–10 slices'),
    tableServings: String(doc.tableServings ?? '8–10'),
    status: (doc.status as CakeStatus) ?? 'in_stock',
    dietaryLabels: Array.isArray(doc.dietaryLabels)
      ? (doc.dietaryLabels as DietaryLabel[])
      : [],
    imageUrl: String(doc.imageUrl ?? ''),
    gallery: Array.isArray(doc.gallery)
      ? (doc.gallery as string[])
      : doc.imageUrl
        ? [String(doc.imageUrl)]
        : [],
    featured: Boolean(doc.featured),
    keywords: Array.isArray(doc.keywords) ? (doc.keywords as string[]) : [],
  };
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = await getDb();
    const doc = await db.collection('cakes').findOne({
      $or: [{ id }, { slug: id }],
    });

    if (!doc) {
      return NextResponse.json({ error: 'Cake not found.' }, { status: 404 });
    }

    return NextResponse.json({
      cake: serializeCake(doc as unknown as Record<string, unknown>),
    });
  } catch (err) {
    console.error('GET /api/cakes/[id] error:', err);
    return NextResponse.json(
      { error: 'Failed to load cake details.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getSessionAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: 'Admin authentication required.' },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await req.json();
    const db = await getDb();

    const existing = await db.collection('cakes').findOne({ id });
    if (!existing) {
      return NextResponse.json({ error: 'Cake not found.' }, { status: 404 });
    }

    const name = String(body?.name ?? existing.name).trim();
    const category = (body?.category ?? existing.category) as CakeCategory;
    const price = body?.price !== undefined ? Number(body.price) : Number(existing.price);
    const fullDescription = String(
      body?.fullDescription ?? existing.fullDescription ?? ''
    ).trim();
    const shortDescription = String(
      body?.shortDescription ?? existing.shortDescription ?? ''
    ).trim();
    const ingredientsCare = String(
      body?.ingredientsCare ?? existing.ingredientsCare ?? ''
    ).trim();
    const servings = String(body?.servings ?? existing.servings ?? '8–10 slices').trim();
    const status = (body?.status ?? existing.status) as CakeStatus;
    const dietaryLabels: DietaryLabel[] = Array.isArray(body?.dietaryLabels)
      ? body.dietaryLabels
      : (existing.dietaryLabels as DietaryLabel[]) ?? [];
    const imageUrl = String(body?.imageUrl ?? existing.imageUrl ?? '').trim();
    const featured =
      body?.featured !== undefined ? Boolean(body.featured) : Boolean(existing.featured);

    if (!name) {
      return NextResponse.json({ error: 'Cake name is required.' }, { status: 400 });
    }
    if (Number.isNaN(price) || price < 1) {
      return NextResponse.json(
        { error: 'Price must be at least $1.00.' },
        { status: 400 }
      );
    }

    const keywords = Array.from(
      new Set(
        `${name} ${category} ${shortDescription} ${fullDescription} ${dietaryLabels.join(' ')}`
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((word) => word.length > 2)
      )
    );

    const existingGallery = Array.isArray(existing.gallery) ? existing.gallery : [];
    const updatedFields = {
      name,
      category,
      shortDescription:
        shortDescription ||
        fullDescription.slice(0, 80) + (fullDescription.length > 80 ? '…' : ''),
      fullDescription,
      ingredientsCare,
      price,
      servings,
      tableServings: extractTableServings(servings),
      status,
      dietaryLabels,
      imageUrl,
      gallery: imageUrl
        ? [imageUrl, ...existingGallery.filter((url: string) => url !== imageUrl).slice(0, 4)]
        : existingGallery,
      featured,
      keywords,
      updatedAt: new Date().toISOString(),
    };

    await db.collection('cakes').updateOne({ id }, { $set: updatedFields });

    return NextResponse.json({
      cake: serializeCake({ ...existing, ...updatedFields } as unknown as Record<string, unknown>),
    });
  } catch (err) {
    console.error('PATCH /api/cakes/[id] error:', err);
    return NextResponse.json(
      { error: 'Failed to update cake listing.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getSessionAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: 'Admin authentication required.' },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const db = await getDb();
    const result = await db.collection('cakes').deleteOne({ id });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Cake not found.' }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/cakes/[id] error:', err);
    return NextResponse.json(
      { error: 'Failed to delete cake listing.' },
      { status: 500 }
    );
  }
}
