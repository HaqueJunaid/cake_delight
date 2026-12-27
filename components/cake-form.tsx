'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ImagePlus, Link2, Loader2, X } from 'lucide-react';
import { useStore } from '@/components/store-provider';
import { CakeImage } from '@/components/cake-image';
import { CAKE_CATEGORIES, DIETARY_OPTIONS } from '@/lib/seed-data';
import type { Cake, CakeCategory, CakeStatus, DietaryLabel } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CakeFormProps {
  existingCake?: Cake;
}

export function CakeForm({ existingCake }: CakeFormProps) {
  const router = useRouter();
  const { saveCake } = useStore();
  const isEditing = Boolean(existingCake);

  const [name, setName] = useState(existingCake?.name ?? '');
  const [category, setCategory] = useState<CakeCategory | ''>(
    existingCake?.category ?? ''
  );
  const [notes, setNotes] = useState(existingCake?.fullDescription ?? '');
  const [ingredientsCare, setIngredientsCare] = useState(
    existingCake?.ingredientsCare ?? ''
  );
  const [price, setPrice] = useState(
    existingCake ? existingCake.price.toFixed(2) : ''
  );
  const [servings, setServings] = useState(existingCake?.servings ?? '');
  const [status, setStatus] = useState<CakeStatus>(
    existingCake?.status ?? 'in_stock'
  );
  const [featured] = useState<boolean>(existingCake?.featured ?? false);
  const [dietaryLabels, setDietaryLabels] = useState<DietaryLabel[]>(
    existingCake?.dietaryLabels ?? ['Contains dairy']
  );
  const [gallery, setGallery] = useState<string[]>(
    existingCake?.gallery?.length
      ? existingCake.gallery
      : existingCake?.imageUrl
        ? [existingCake.imageUrl]
        : []
  );
  const [imageUrl, setImageUrl] = useState(existingCake?.imageUrl ?? '');
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const toggleDietary = (label: DietaryLabel) => {
    setDietaryLabels((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const oversized = files.find((f) => f.size > 5 * 1024 * 1024);
    if (oversized) {
      setError(`"${oversized.name}" is larger than 5 MB.`);
      return;
    }

    setError(null);
    setUploadingImage(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const data = await res.json();
        if (!res.ok || !data?.url) {
          setError(data?.error ?? `Failed to upload "${file.name}".`);
          continue;
        }
        uploadedUrls.push(data.url);
      }

      if (uploadedUrls.length > 0) {
        setGallery((prev) => {
          const next = [...prev, ...uploadedUrls];
          if (!imageUrl || !next.includes(imageUrl)) {
            setImageUrl(next[0]);
          }
          return next;
        });
      }
    } catch {
      setError('Network error while uploading image.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const removeGalleryImage = (urlToRemove: string) => {
    setGallery((prev) => {
      const next = prev.filter((url) => url !== urlToRemove);
      if (imageUrl === urlToRemove) {
        setImageUrl(next[0] ?? '');
      }
      return next;
    });
  };

  const applyCustomUrl = () => {
    const trimmed = customImageUrl.trim();
    if (!trimmed) return;
    setGallery((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setImageUrl(trimmed);
    setCustomImageUrl('');
  };

  const submitWithStatus = async (targetStatus: CakeStatus) => {
    if (!name.trim()) {
      setError('Please enter a cake name.');
      return;
    }
    if (!category) {
      setError('Please choose a category.');
      return;
    }
    const numericPrice = Number.parseFloat(price);
    if (Number.isNaN(numericPrice) || numericPrice < 1) {
      setError('Please enter a valid base price of at least $1.00.');
      return;
    }

    setError(null);
    setFeedback(null);
    setSaving(true);

    try {
      const shortDesc = notes.trim()
        ? notes.trim().slice(0, 80) + (notes.trim().length > 80 ? '…' : '')
        : `${category} cake prepared fresh at Cake Delight.`;

      const result = await saveCake({
        id: existingCake?.id,
        name: name.trim(),
        category,
        shortDescription: shortDesc,
        fullDescription: notes.trim() || shortDesc,
        ingredientsCare:
          ingredientsCare.trim() ||
          `${dietaryLabels.length > 0 ? dietaryLabels.join(', ') : 'Contains dairy, eggs, and wheat'}. Keep refrigerated and bring to room temperature 35 minutes before serving.`,
        price: numericPrice,
        servings: servings.trim() || '8–10 slices',
        status: targetStatus,
        dietaryLabels,
        imageUrl: imageUrl || gallery[0] || '',
        gallery,
        featured,
      });

      if (!result.ok) {
        setError(result.error ?? 'Could not save cake to MongoDB.');
        return;
      }

      setFeedback(
        targetStatus === 'draft'
          ? `${name.trim()} saved as a draft in MongoDB.`
          : isEditing
            ? `${name.trim()} updated in MongoDB.`
            : `${name.trim()} published to the Cake Delight storefront.`
      );

      window.setTimeout(() => {
        router.push('/admin');
      }, 500);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitWithStatus(status);
  };

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 font-body text-label-md text-light-on-surface-variant hover:text-light-primary w-fit mb-1"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to all cakes</span>
          </Link>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            {isEditing ? `Edit ${existingCake?.name}` : 'Add new cake'}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {isEditing
              ? 'Update pricing, tasting notes, photography, and storefront availability.'
              : 'Add a new cake to your MongoDB catalog with pricing, tasting notes, and pickup availability.'}
          </p>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"
      >
        {/* Left Column: Details & Pricing */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <section className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md shadow-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Cake details
            </h2>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Cake name
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Raspberry Rosewater Chiffon"
                className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Category
              </span>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value as CakeCategory)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary cursor-pointer"
              >
                <option value="" disabled>
                  Choose a category
                </option>
                {CAKE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Tasting notes &amp; description
              </span>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe sponge, filling, frosting, and seasonal garnishes..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Ingredients &amp; care instructions
              </span>
              <textarea
                rows={2}
                value={ingredientsCare}
                onChange={(e) => setIngredientsCare(e.target.value)}
                placeholder="Allergens, refrigeration tips, serving temperature..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
              />
            </label>
          </section>

          <section className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md shadow-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Pricing
            </h2>

            <div className="grid grid-cols-1 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-light-on-surface">
                  Price per pound (INR)
                </span>
                <div className="relative flex items-center">
                  <span className="font-mono text-mono-md text-light-on-surface-variant absolute left-3.5 pointer-events-none">
                    ₹
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="500.00"
                    className="w-full pl-8 pr-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-mono text-mono-md tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Right Column: Photo, Availability, Dietary Tags */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <section className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md shadow-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Cake photo
            </h2>

            <div className="rounded-lg bg-light-surface-container-low border border-dashed border-light-outline p-gutter-md flex flex-col items-center justify-center text-center gap-gutter-sm">
              <CakeImage
                src={imageUrl}
                alt={name || 'Cake preview'}
                className="w-32 h-32 rounded-lg object-cover border border-light-outline-variant"
              />
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-lg text-light-on-surface">
                  Upload a studio cake photo
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Square 1:1 JPG or PNG, up to 5 MB
                </span>
              </div>
              <label
                className={cn(
                  'mt-1 inline-flex items-center gap-2 justify-center px-4 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-body text-label-md transition-colors duration-state-change',
                  uploadingImage ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
                )}
              >
                {uploadingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 text-light-primary animate-spin" aria-hidden="true" />
                    <span>Uploading…</span>
                  </>
                ) : (
                  <>
                    <ImagePlus className="w-4 h-4 text-light-primary" aria-hidden="true" />
                    <span>Upload to ImageKit</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingImage}
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 flex items-center">
                <Link2
                  className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="url"
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  placeholder="Or paste an image URL..."
                  className="w-full pl-8 pr-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-sm focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
              <button
                type="button"
                onClick={applyCustomUrl}
                className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container font-body text-label-md text-light-on-surface cursor-pointer"
              >
                Use URL
              </button>
            </div>

            {gallery.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Uploaded photos ({gallery.length}) — click to set main
                </span>
                <div className="flex flex-wrap gap-2">
                  {gallery.map((url) => (
                    <div
                      key={url}
                      className={cn(
                        'relative w-14 h-14 rounded-lg overflow-hidden group',
                        imageUrl === url
                          ? 'ring-2 ring-light-primary ring-offset-1'
                          : 'border border-light-outline-variant'
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setImageUrl(url)}
                        aria-label="Set as main image"
                        className="w-full h-full cursor-pointer"
                      >
                        <CakeImage
                          src={url}
                          alt="Uploaded cake preview"
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(url)}
                        aria-label="Remove image"
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md shadow-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Availability &amp; dietary
            </h2>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface">
                Storefront status
              </span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CakeStatus)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary cursor-pointer"
              >
                <option value="in_stock">In stock — Ready for pickup &amp; delivery</option>
                <option value="seasonal">Seasonal — Limited weekend bake</option>
                <option value="sold_out">Sold out — Back tomorrow</option>
                <option value="draft">Draft — Hidden from storefront</option>
              </select>
            </label>

            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-light-on-surface">
                Dietary labels
              </span>
              <div className="grid grid-cols-2 gap-2">
                {DIETARY_OPTIONS.map((option) => (
                  <label
                    key={option}
                    className="inline-flex items-center gap-2 p-2.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={dietaryLabels.includes(option)}
                      onChange={() => toggleDietary(option)}
                      className="rounded border-light-outline-variant accent-light-primary focus:ring-light-primary"
                    />
                    <span className="font-body text-body-sm text-light-on-surface">
                      {option}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="px-4 py-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm"
            >
              {error}
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className="px-4 py-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-tertiary font-body text-body-sm"
            >
              {feedback}
            </div>
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-2">
            <Link
              href="/admin"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-state-change font-body text-label-lg"
            >
              Cancel
            </Link>

            <button
              type="button"
              disabled={saving}
              onClick={() => void submitWithStatus('draft')}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low disabled:opacity-60 transition-colors duration-state-change font-body text-label-lg cursor-pointer"
            >
              Save as draft
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change font-body text-label-lg cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{isEditing ? 'Save changes' : 'Publish cake'}</span>
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
