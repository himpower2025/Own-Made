import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ProductVisualProps {
  imageUrl: string;
  title: string;
  artistName?: string;
  className?: string;
}

export function ProductVisual({
  imageUrl,
  title,
  artistName,
  className = '',
}: ProductVisualProps) {
  const [hasError, setHasError] = useState(false);

  if (imageUrl === 'typographic-specimen') {
    return (
      <div
        className={`relative w-full h-full bg-[#ECECE7] flex items-center justify-center p-6 select-none overflow-hidden ${className}`}
      >
        <div className="w-[62%] aspect-[3/4] bg-[#F8F8F5] border border-[#D4D4CC] shadow-sm flex flex-col justify-between p-5 transition-transform duration-300 group-hover:scale-[1.02]">
          <div className="flex items-center justify-between text-[10px] tracking-[0.14em] uppercase text-[#6B6B64]">
            <span>Own &amp; Made</span>
            <span className="tabular-nums">Vol. 2</span>
          </div>

          <div className="my-auto py-3 border-y border-[#E2E2DA]">
            <svg
              viewBox="0 0 120 72"
              className="w-full h-14 text-[#243B34] mb-3"
              fill="none"
              aria-hidden="true"
            >
              <rect x="8" y="8" width="44" height="56" stroke="currentColor" strokeWidth="1.1" />
              <circle cx="78" cy="36" r="24" stroke="currentColor" strokeWidth="1.1" />
              <line x1="52" y1="36" x2="102" y2="36" stroke="currentColor" strokeWidth="0.9" />
            </svg>
            <p className="font-editorial text-lg leading-tight text-[#18181B]">
              {title}
            </p>
          </div>

          <div className="text-[11px] text-[#52524C]">
            {artistName || 'Personal Edition'}
          </div>
        </div>
      </div>
    );
  }

  if (!imageUrl || hasError) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#F1F1EC] to-[#E6E6DF] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <BookOpen className="w-7 h-7 text-[#6B6B64] mb-2" strokeWidth={1.5} />
        <p className="font-editorial text-lg text-[#18181B] leading-snug max-w-[16rem]">
          {title}
        </p>
        {artistName && (
          <p className="text-xs text-[#6B6B64] mt-1">{artistName}</p>
        )}
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={title}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
