'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '@/components/store-provider';
import { formatPrice } from '@/lib/seed-data';
import { CakeImage } from '@/components/cake-image';

export function BagDrawer() {
  const {
    bag,
    bagCount,
    isBagOpen,
    closeBag,
    updateBagQuantity,
    removeBagItem,
    clearBag,
  } = useStore();
  const [orderConfirmation, setOrderConfirmation] = useState<{
    orderNumber: string;
    total: number;
    hasDelivery: boolean;
    waUrl: string;
  } | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);

  useEffect(() => {
    if (!isBagOpen) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBag();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBagOpen, closeBag]);

  const subtotal = bag.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const hasDelivery = bag.some((item) => item.fulfillment === 'delivery');
  const deliveryFee = hasDelivery ? 12 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const orderNumber = `MB-${Math.floor(1040 + Math.random() * 900)}`;

    const itemLines = bag.map((item, idx) => {
      const plaque = item.inscription ? `\n   _Plaque:_ "${item.inscription}"` : '';
      return `*${idx + 1}. ${item.name}*\n   Weight: ${item.sizeLabel}\n   Qty: ${item.quantity}\n   Price: ${formatPrice(
        item.unitPrice * item.quantity
      )}${plaque}`;
    });

    const message = [
      `*🍰 NEW ORDER — CAKE DELIGHT*`,
      `Order ID: *${orderNumber}*`,
      `━━━━━━━━━━━━━━━━━━`,
      '',
      ...itemLines,
      '',
      `━━━━━━━━━━━━━━━━━━`,
      `Subtotal: ${formatPrice(subtotal)}`,
      `*Total: ${formatPrice(total)}*`,
      `━━━━━━━━━━━━━━━━━━`,
      '',
      `*Customer Details*`,
      `Name: ${customerName.trim()}`,
      `Phone: ${customerPhone.trim()}`,
      '',
      `Thank you for ordering from *Cake Delight*!`,
    ].join('\n');

    const rawPhone = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919006570649').replace(/\D/g, '');
    const waUrl = rawPhone
      ? `https://wa.me/${rawPhone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(waUrl, '_blank', 'noopener,noreferrer');

    setOrderConfirmation({ orderNumber, total, hasDelivery, waUrl });
    clearBag();
    setShowCheckout(false);
    setCustomerName('');
    setCustomerPhone('');
  };

  const handleClose = () => {
    setOrderConfirmation(null);
    setShowCheckout(false);
    closeBag();
  };

  return (
    <AnimatePresence>
      {isBagOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={handleClose}
            className="fixed inset-0 bg-light-inverse-surface/40 backdrop-blur-[1px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
            className="relative z-10 w-full max-w-md bg-light-surface-container-lowest border-l border-light-outline-variant h-full flex flex-col"
          >
            <div className="px-gutter-lg py-5 border-b border-light-outline-variant flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Your bag
                </h2>
                <span className="font-mono text-label-sm tabular-nums px-1.5 py-0.5 rounded-full bg-light-surface-variant text-light-primary">
                  {bagCount}
                </span>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close bag"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer transition-colors duration-state-change"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-4">
              {orderConfirmation ? (
                <div className="py-10 px-4 text-center flex flex-col items-center gap-4">
                  <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-tertiary">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-headline text-headline-md text-light-on-surface">
                      Order {orderConfirmation.orderNumber} sent on WhatsApp
                    </h3>
                  </div>
                  <div className="w-full p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between">
                    <span className="font-body text-label-md text-light-on-surface-variant">
                      Total due
                    </span>
                    <span className="font-mono text-title-md tabular-nums text-light-on-surface">
                      {formatPrice(orderConfirmation.total)}
                    </span>
                  </div>
                  <a
                    href={orderConfirmation.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#25D366] text-[#0B2E17] hover:bg-[#1EBE5D] transition-colors duration-state-change font-body text-label-lg"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Open WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-1 px-6 py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change font-body text-label-lg cursor-pointer"
                  >
                    Continue browsing
                  </button>
                </div>
              ) : bag.length === 0 ? (
                <div className="py-16 text-center flex flex-col items-center gap-3">
                  <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container-low text-light-on-surface-variant">
                    <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <p className="font-headline text-headline-md text-light-on-surface">
                    Your bag is empty
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-xs">
                    Browse today&apos;s whole cakes for bakery pickup or local morning delivery.
                  </p>
                  <Link
                    href="/cakes"
                    onClick={handleClose}
                    className="mt-2 px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change font-body text-label-lg"
                  >
                    Browse all cakes
                  </Link>
                </div>
              ) : showCheckout ? (
                <form id="bag-checkout-form" onSubmit={handleCheckout} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <h3 className="font-headline text-headline-md text-light-on-surface">
                      Reserve your order
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Order details will be sent directly to our WhatsApp.
                    </p>
                  </div>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-body text-label-md text-light-on-surface">
                      Full name
                    </span>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Priya Sharma"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-body text-label-md text-light-on-surface">
                      Phone number
                    </span>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                  <div className="p-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-body-sm font-body text-light-on-surface-variant">
                    {bag.length} {bag.length === 1 ? 'cake line' : 'cake lines'} ·{' '}
                    {hasDelivery ? 'Local morning delivery (+$12.00)' : 'Bakery pickup tomorrow'}
                  </div>
                </form>
              ) : (
                <ul className="divide-y divide-light-outline-variant">
                  {bag.map((item) => (
                    <li key={item.key} className="py-4 first:pt-0 flex gap-3.5 items-start">
                      <CakeImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-20 h-20 rounded-lg object-cover border border-light-outline-variant shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/cakes/${item.slug}`}
                            onClick={handleClose}
                            className="font-body text-title-md text-light-on-surface hover:text-light-primary leading-snug"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeBagItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="text-light-on-surface-variant hover:text-light-error p-1 rounded cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {item.sizeLabel} · {item.fulfillment === 'delivery' ? 'Local delivery' : 'Pickup'}
                        </p>
                        {item.inscription && (
                          <p className="font-body text-body-sm text-light-primary italic">
                            Plaque: &ldquo;{item.inscription}&rdquo;
                          </p>
                        )}
                        <div className="flex items-center justify-between pt-2">
                          <div className="inline-flex items-center rounded-lg border border-light-outline-variant bg-light-surface-container-low">
                            <button
                              type="button"
                              onClick={() => updateBagQuantity(item.key, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer rounded-l-lg"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center font-mono text-mono-md tabular-nums text-light-on-surface">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateBagQuantity(item.key, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer rounded-r-lg"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="font-mono text-mono-md tabular-nums text-light-on-surface">
                            {formatPrice(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {bag.length > 0 && !orderConfirmation && (
              <div className="p-gutter-lg border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-3">
                <div className="flex flex-col gap-1.5 font-body text-body-sm">
                  <div className="flex items-center justify-between text-light-on-surface-variant">
                    <span>Subtotal</span>
                    <span className="font-mono text-mono-md tabular-nums text-light-on-surface">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-light-on-surface-variant">
                    <span>{hasDelivery ? 'Local delivery' : 'Bakery pickup'}</span>
                    <span className="font-mono text-mono-md tabular-nums text-light-on-surface">
                      {hasDelivery ? formatPrice(deliveryFee) : 'Free'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant font-body text-title-md text-light-on-surface">
                    <span>Total</span>
                    <span className="font-mono text-title-md tabular-nums">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>

                {showCheckout ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCheckout(false)}
                      className="px-4 py-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-body text-label-lg cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      form="bag-checkout-form"
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#25D366] text-[#0B2E17] hover:bg-[#1EBE5D] transition-colors duration-state-change font-body text-label-lg cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      Order on WhatsApp
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowCheckout(true)}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#25D366] text-[#0B2E17] hover:bg-[#1EBE5D] transition-colors duration-state-change font-body text-label-lg cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Order on WhatsApp
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
