import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Stars({ value, className, size = 'md' }: { value: number; className?: string; size?: 'sm' | 'md' }) {
  const px = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} role="img" aria-label={`${value.toFixed(1)} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn(px, i <= Math.round(value) ? 'fill-gold text-gold' : 'fill-transparent text-wine-900/15')}
          aria-hidden
        />
      ))}
    </span>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Nota de 1 a 5 estrelas">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} estrela${i > 1 ? 's' : ''}`}
          onClick={() => onChange(i)}
          className="rounded-md p-0.5 transition hover:scale-110"
        >
          <Star className={cn('h-7 w-7 transition', i <= value ? 'fill-gold text-gold' : 'fill-transparent text-wine-900/20')} aria-hidden />
        </button>
      ))}
    </div>
  );
}
