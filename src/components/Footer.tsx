import { ProductCategory } from '../types';
import { BrandMark } from './BrandLogo';
import { LegalDocType } from './LegalDocumentModal';

interface FooterProps {
  onNavigateStorefront: (category?: ProductCategory | 'All') => void;
  onOpenStudio: () => void;
  onOpenLookup: () => void;
  onOpenLegal: (doc: LegalDocType) => void;
}

export function Footer({
  onNavigateStorefront,
  onOpenStudio,
  onOpenLookup,
  onOpenLegal,
}: FooterProps) {
  return (
    <footer className="border-t border-[#E4E4DF] bg-[#F8F8F6]">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 py-10 sm:py-12">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-8 border-b border-[#E4E4DF]">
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
              className="hover:text-[#18181B] cursor-pointer whitespace-nowrap shrink-0"
            >
              All Items
            </button>
            <button
              type="button"
              onClick={() => onNavigateStorefront('Calendars')}
              className="hover:text-[#18181B] cursor-pointer whitespace-nowrap shrink-0"
            >
              Calendars
            </button>
            <button
              type="button"
              onClick={() => onNavigateStorefront('Paintings')}
              className="hover:text-[#18181B] cursor-pointer whitespace-nowrap shrink-0"
            >
              Paintings
            </button>
            <button
              type="button"
              onClick={() => onNavigateStorefront('Books')}
              className="hover:text-[#18181B] cursor-pointer whitespace-nowrap shrink-0"
            >
              Books
            </button>
            <button
              type="button"
              onClick={onOpenLookup}
              className="hover:text-[#18181B] cursor-pointer whitespace-nowrap shrink-0"
            >
              Check Inquiry
            </button>
            <button
              type="button"
              onClick={onOpenStudio}
              className="text-[#243B34] font-medium hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              Seller &amp; Admin Hub
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#71716A]">
          <p>© 2026 Own &amp; Made. All rights reserved.</p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-[#18181B] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Terms of Service
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-[#18181B] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Privacy Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
