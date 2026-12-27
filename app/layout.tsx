import type { Metadata } from 'next';
import { Cormorant_Garamond, Space_Mono, Work_Sans } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/components/store-provider';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant-garamond',
  display: 'swap',
});

const workSans = Work_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-work-sans',
  display: 'swap',
});

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-space-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cake Delight',
  description:
    'Small-batch fruit sponges, whipped Swiss meringue, and custom celebration tiers made fresh each morning in Jamshedpur.',
  openGraph: {
    title: 'Cake Delight',
    description:
      'Small-batch fruit sponges, whipped Swiss meringue, and custom celebration tiers made fresh each morning in Jamshedpur.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cake Delight — Artisan Layer Cakes & Custom Celebrations',
    description:
      'Small-batch fruit sponges, whipped Swiss meringue, and custom celebration tiers made fresh each morning in Jamshedpur.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${workSans.variable} ${spaceMono.variable}`}
    >
      <body
        className="bg-light-surface text-light-on-surface font-body antialiased overflow-x-hidden"
        suppressHydrationWarning
      >
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
