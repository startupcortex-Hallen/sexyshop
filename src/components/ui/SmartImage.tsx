import { cn } from '@/lib/utils';
import { ImageIcon } from 'lucide-react';
import Image from 'next/image';

const ALLOWED_HOSTS = ['acdn-us.mitiendanube.com'];

function isOptimizable(src: string): boolean {
  if (src.startsWith('/')) return true;
  try {
    const host = new URL(src).hostname;
    const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : '';
    return (
      ALLOWED_HOSTS.includes(host) ||
      host.endsWith('.supabase.co') ||
      host.endsWith('.supabase.in') ||
      (supabaseHost !== '' && host === supabaseHost)
    );
  } catch {
    return false;
  }
}

interface SmartImageProps {
  src: string | null | undefined;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function SmartImage({ src, alt, fill, width, height, className, sizes, priority }: SmartImageProps) {
  if (!src) {
    return fill ? (
      <span className={cn('absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blush via-wine-50 to-sand', className)}>
        <ImageIcon className="h-8 w-8 text-wine-300" aria-hidden />
      </span>
    ) : (
      <span className={cn('flex items-center justify-center bg-blush', className)}>
        <ImageIcon className="h-6 w-6 text-wine-300" aria-hidden />
      </span>
    );
  }

  if (isOptimizable(src)) {
    if (fill) {
      return <Image src={src} alt={alt} fill sizes={sizes ?? '100vw'} className={className} priority={priority} />;
    }
    return (
      <Image
        src={src}
        alt={alt}
        width={width ?? 240}
        height={height ?? 240}
        className={className}
        sizes={sizes}
        priority={priority}
      />
    );
  }

  if (fill) {
    return (
      <span className="absolute inset-0 block overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} className={cn('h-full w-full object-cover', className)} />
      </span>
    );
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} width={width} height={height} loading="lazy" className={className} />;
}
