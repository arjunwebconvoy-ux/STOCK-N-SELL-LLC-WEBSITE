import { useState } from 'react';
import { Factory } from 'lucide-react';
import { resolveAssetSrc } from '../lib/apiSubmit.ts';

export function BrandLogo({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <div className="bg-[#DC2626] px-2.5 py-1 rounded-md shadow-xs shrink-0">
        <span className="font-display italic font-extrabold text-base sm:text-lg tracking-tight text-white leading-none block">
          Stock&apos;n Sell
        </span>
      </div>
      <div className="hidden sm:flex flex-col leading-tight">
        <span
          className={`font-display text-[11px] font-extrabold tracking-wide uppercase ${
            dark ? 'text-white' : 'text-[#061838]'
          }`}
        >
          Business Consulting Services
        </span>
        <span
          className={`text-[10.5px] font-semibold pb-0.5 border-b-2 border-[#EA580C] ${
            dark ? 'text-slate-200' : 'text-[#0A2540]'
          }`}
        >
          Discover. Plan. Source. Launch. Grow.
        </span>
      </div>
    </div>
  );
}

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveAssetSrc(src);

  if (failed || !resolvedSrc) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#061838] via-[#0B2A64] to-[#0E3B8C] flex flex-col items-center justify-center p-6 text-center text-white">
        <Factory className="w-10 h-10 text-[#FBBF24] mb-2" />
        <span className="font-display text-sm font-semibold tracking-tight">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
