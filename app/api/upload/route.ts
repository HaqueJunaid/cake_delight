import { NextResponse } from 'next/server';
import { getSessionAdmin } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const admin = await getSessionAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: 'Please sign in as an admin to upload images.' },
        { status: 401 }
      );
    }

    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    if (!privateKey) {
      return NextResponse.json(
        { error: 'IMAGEKIT_PRIVATE_KEY is not configured in .env.local.' },
        { status: 500 }
      );
    }

    const incoming = await req.formData();
    const file = incoming.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'No image file provided.' },
        { status: 400 }
      );
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'Only image files are allowed.' },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Image must be smaller than 5 MB.' },
        { status: 400 }
      );
    }

    const uploadForm = new FormData();
    uploadForm.append('file', file);
    uploadForm.append('fileName', file.name || `cake-${Date.now()}.jpg`);
    uploadForm.append('folder', '/marigold-bakehouse');
    uploadForm.append('useUniqueFileName', 'true');

    const authHeader = `Basic ${Buffer.from(`${privateKey}:`).toString('base64')}`;

    const ikResponse = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      headers: {
        Authorization: authHeader,
      },
      body: uploadForm,
    });

    const data = await ikResponse.json();

    if (!ikResponse.ok) {
      console.error('ImageKit upload error:', data);
      return NextResponse.json(
        { error: data?.message || 'ImageKit upload failed.' },
        { status: ikResponse.status }
      );
    }

    return NextResponse.json({
      url: data.url,
      fileId: data.fileId,
      name: data.name,
    });
  } catch (err) {
    console.error('Upload route error:', err);
    return NextResponse.json(
      { error: 'Could not upload image. Please try again.' },
      { status: 500 }
    );
  }
}
