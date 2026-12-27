import { NextResponse } from 'next/server';
import { getDb } from '@/lib/mongodb';
import { getSessionAdmin } from '@/lib/auth';
import { slugifyCakeName } from '@/lib/seed-data';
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

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const publicOnly = searchParams.get('public') === 'true';
    const category = searchParams.get('category');

    const db = await getDb();
    const filter: Record<string, unknown> = {};

    if (publicOnly) {
      filter.status = { $ne: 'draft' };
    }
    if (category && category !== 'all') {
      filter.category = category;
    }

    const docs = await db
      .collection('cakes')
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      cakes: docs.map((doc) => serializeCake(doc as unknown as Record<string, unknown>)),
    });
  } catch (err) {
    console.error('GET /api/cakes error:', err);
    return NextResponse.json(
      { error: 'Failed to load cakes from database.', cakes: [] },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const admin = await getSessionAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: 'Admin authentication required.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const name = String(body?.name ?? '').trim();
    const category = String(body?.category ?? '').trim() as CakeCategory;
    const price = Number(body?.price);
    const fullDescription = String(body?.fullDescription ?? '').trim();
    const shortDescription =
      String(body?.shortDescription ?? '').trim() ||
      (fullDescription
        ? fullDescription.slice(0, 80) + (fullDescription.length > 80 ? '…' : '')
        : `${category} cake prepared fresh at Marigold Bakehouse.`);
    const servings = String(body?.servings ?? '').trim() || '8–10 slices';
    const status = (body?.status as CakeStatus) || 'in_stock';
    const dietaryLabels: DietaryLabel[] = Array.isArray(body?.dietaryLabels)
      ? body.dietaryLabels
      : [];
    const imageUrl = String(body?.imageUrl ?? '').trim();
    const featured = Boolean(body?.featured);
    const ingredientsCare =
      String(body?.ingredientsCare ?? '').trim() ||
      `${dietaryLabels.length ? dietaryLabels.join(', ') : 'Contains dairy, eggs, and wheat'}. Keep refrigerated and bring to room temperature 35 minutes before serving.`;

    if (!name) {
      return NextResponse.json({ error: 'Cake name is required.' }, { status: 400 });
    }
    if (!category) {
      return NextResponse.json({ error: 'Category is required.' }, { status: 400 });
    }
    if (Number.isNaN(price) || price < 1) {
      return NextResponse.json(
        { error: 'Price must be at least $1.00.' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const id = `cake-${Date.now()}`;
    const baseSlug = slugifyCakeName(name) || id;
    const slugExists = await db.collection('cakes').findOne({ slug: baseSlug });
    const slug = slugExists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const keywords = Array.from(
      new Set(
        `${name} ${category} ${shortDescription} ${fullDescription} ${dietaryLabels.join(' ')}`
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((word) => word.length > 2)
      )
    );

    const newDoc = {
      id,
      slug,
      name,
      category,
      shortDescription,
      fullDescription: fullDescription || shortDescription,
      ingredientsCare,
      price,
      servings,
      tableServings: extractTableServings(servings),
      status,
      dietaryLabels,
      imageUrl,
      gallery: imageUrl ? [imageUrl] : [],
      featured,
      keywords,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.collection('cakes').insertOne(newDoc);

    return NextResponse.json(
      { cake: serializeCake(newDoc as unknown as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/cakes error:', err);
    return NextResponse.json(
      { error: 'Failed to create cake listing.' },
      { status: 500 }
    );
  }
}
