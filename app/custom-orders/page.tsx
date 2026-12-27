'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { StoreShell } from '@/components/store-shell';
import { CakeImage } from '@/components/cake-image';
import { useStore } from '@/components/store-provider';
import { BAKERY_IMAGES } from '@/lib/seed-data';

export default function CustomOrdersPage() {
  const { addInquiry } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [guestCount, setGuestCount] = useState('20–35 guests');
  const [flavorPreferences, setFlavorPreferences] = useState('');
  const [notes, setNotes] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await addInquiry({
      name: name.trim(),
      email: email.trim(),
      eventDate,
      guestCount,
      flavorPreferences: flavorPreferences.trim(),
      notes: notes.trim(),
    });
    if (res.ok && res.inquiry) {
      const message = [
        `*🎂 CUSTOM CAKE INQUIRY — CAKE DELIGHT*`,
        `Ref ID: *${res.inquiry.id}*`,
        `━━━━━━━━━━━━━━━━━━`,
        '',
        `*Customer Details*`,
        `Name: ${name.trim()}`,
        `Email: ${email.trim()}`,
        '',
        `*Event Details*`,
        `Event Date: ${eventDate || 'Not specified'}`,
        `Estimated Guests: ${guestCount}`,
        `Preferred Flavors: ${flavorPreferences.trim() || 'Not specified'}`,
        ...(notes.trim() ? [`Notes: ${notes.trim()}`] : []),
        '',
        `━━━━━━━━━━━━━━━━━━`,
        `Sent via *Cake Delight* website`,
      ].join('\n');

      const rawPhone = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919006570649').replace(/\D/g, '');
      window.open(
        `https://wa.me/${rawPhone}?text=${encodeURIComponent(message)}`,
        '_blank',
        'noopener,noreferrer'
      );

      setSubmittedId(res.inquiry.id);
      setName('');
      setEmail('');
      setEventDate('');
      setFlavorPreferences('');
      setNotes('');
    }
  };

  return (
    <StoreShell>
      <div className="max-w-6xl w-full mx-auto px-5 sm:px-gutter-xl py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-[36px] leading-[42px] sm:text-display-lg text-light-on-surface text-balance">
              Custom celebration tiers
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Share your event date, guest count, and favorite seasonal flavors. Our pastry team replies within two bakehouse days with a tasting quote.
            </p>
          </div>
          <div className="rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
            <CakeImage
              src={BAKERY_IMAGES.heroCelebration}
              alt="Custom two-tier celebration cake"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
          <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface">
              Lead times
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Please reach out at least 10 days ahead for single-tier custom designs and 4 weeks ahead for wedding or multi-tier cakes.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          {submittedId ? (
            <div className="p-gutter-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col items-start gap-4">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-tertiary">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-lg text-light-on-surface">
                  Inquiry received
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Thank you! Reference <span className="font-mono text-mono-md text-light-on-surface">{submittedId}</span> has been sent to Cake Delight on WhatsApp.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="px-5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low font-body text-label-lg cursor-pointer"
                >
                  Send another inquiry
                </button>
                <Link
                  href="/cakes"
                  className="px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-body text-label-lg"
                >
                  Browse counter cakes
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-6 sm:p-gutter-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
            >
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Tell us about your gathering
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-light-on-surface">
                    Your name
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-light-on-surface">
                    Email address
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="maya@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-light-on-surface">
                    Event date
                  </span>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-light-on-surface">
                    Estimated guests
                  </span>
                  <select
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary cursor-pointer"
                  >
                    <option value="12–18 guests">12–18 guests (8&quot; single tier)</option>
                    <option value="20–35 guests">20–35 guests (2-tier petite)</option>
                    <option value="40–70 guests">40–70 guests (2-tier tall)</option>
                    <option value="75+ guests">75+ guests (3-tier celebration)</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-light-on-surface">
                  Preferred flavors
                </span>
                <input
                  type="text"
                  value={flavorPreferences}
                  onChange={(e) => setFlavorPreferences(e.target.value)}
                  placeholder="e.g. Raspberry vanilla bean, pistachio, or lemon elderflower"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-light-on-surface">
                  Design notes, florals, or dietary requests
                </span>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tell us about color palette, pressed florals, plaque inscription, or allergies..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change font-body text-label-lg cursor-pointer"
                >
                  Submit custom inquiry
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </StoreShell>
  );
}
