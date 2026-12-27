'use client';

import { useEffect, useState } from 'react';
import { CakeSlice } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CakeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function CakeImage({ src, alt, className, fallbackLabel }: CakeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-container-low via-light-surface-variant/60 to-light-surface-container text-light-on-surface-variant p-4 text-center',
          className
        )}
      >
        <CakeSlice className="w-8 h-8 text-light-primary/70" aria-hidden="true" />
        <span className="font-headline text-title-md text-light-on-surface/80 line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn('bg-light-surface-container-low', className)}
    />
  );
}
