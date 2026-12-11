import { ProductCategory } from '../types';
import { BrandMark } from './BrandLogo';

interface FooterProps {
  onNavigateStorefront: (category?: ProductCategory | 'All') => void;
  onOpenStudio: () => void;
  onOpenLookup: () => void;
}

export function Footer({
  onNavigateStorefront,
  onOpenStudio,
  onOpenLookup,
}: FooterProps) {
  return (
    <footer className="border-t border-[#E4E4DF] bg-[#F8F8F6]">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 py-10 sm:py-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2.5">
            <BrandMark className="w-6 h-6 shrink-0" />
            <span className="font-editorial text-xl text-[#18181B]">
              Own &amp; Made
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#6B6B64]">
            Personal &amp; handmade calendars, paintings, and books.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#52524C]">
          <button
            type="button"
            onClick={() => onNavigateStorefront('All')}
            className="hover:text-[#18181B] cursor-pointer"
          >
            All Items
          </button>
          <button
            type="button"
            onClick={() => onNavigateStorefront('Calendars')}
            className="hover:text-[#18181B] cursor-pointer"
          >
            Calendars
          </button>
          <button
            type="button"
            onClick={() => onNavigateStorefront('Paintings')}
            className="hover:text-[#18181B] cursor-pointer"
          >
            Paintings
          </button>
          <button
            type="button"
            onClick={() => onNavigateStorefront('Books')}
            className="hover:text-[#18181B] cursor-pointer"
          >
            Books
          </button>
          <button
            type="button"
            onClick={onOpenLookup}
            className="hover:text-[#18181B] cursor-pointer"
          >
            Check Inquiry
          </button>
          <button
            type="button"
            onClick={onOpenStudio}
            className="text-[#243B34] font-medium hover:underline underline-offset-4 cursor-pointer"
          >
            Seller &amp; Admin Hub
          </button>
        </div>

        <p className="text-xs text-[#71716A]">
          © 2026 Own &amp; Made. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
