import { cn } from '@/lib/utils/cn';
import { initials } from '@/lib/utils/format';

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Deterministic initials avatar. The background hue is derived from the name so
 * the same person always gets the same (muted, on-palette) color.
 */
const PALETTE = [
  'bg-slate-100 text-slate-600',
  'bg-indigo-100 text-indigo-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-blue-100 text-blue-700',
  'bg-rose-100 text-rose-700',
];

function hueFor(name: string): string {
  const sum = [...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return PALETTE[sum % PALETTE.length];
}

export function Avatar({ name, size = 'md', className }: AvatarProps) {
  return (
    <span
      title={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold',
        size === 'sm' ? 'h-7 w-7 text-xs' : 'h-9 w-9 text-sm',
        hueFor(name),
        className
      )}
    >
      {initials(name) || '?'}
    </span>
  );
}
