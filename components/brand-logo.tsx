import { cn } from '@/lib/utils';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-[13px]',
  md: 'w-9 h-9 text-[15px]',
  lg: 'w-11 h-11 text-[18px]',
};

export function BrandLogo({ size = 'md', className }: BrandLogoProps) {
  return (
    <span
      aria-label="Cake Delights logo"
      className={cn(
        'relative inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary shrink-0 select-none shadow-xs',
        SIZE_CLASSES[size],
        className
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-[2px] rounded-full border border-white/25 pointer-events-none"
      />
      <span className="font-headline font-semibold tracking-tight leading-none">
        C<span className="italic -ml-0.5 text-[#FFD0DF]">D</span>
      </span>
    </span>
  );
}
