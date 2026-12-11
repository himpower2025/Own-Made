import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { ProductCategory } from '../types';
import { BrandMark } from './BrandLogo';

interface HeaderProps {
  bagCount: number;
  activeView: 'storefront' | 'studio';
  onNavigateStorefront: (category?: ProductCategory | 'All') => void;
  onOpenStudio: () => void;
  onOpenBag: () => void;
}

export function Header({
  bagCount,
  activeView,
  onNavigateStorefront,
  onOpenStudio,
  onOpenBag,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCategoryClick = (category?: ProductCategory | 'All') => {
    onNavigateStorefront(category);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F8F6]/95 backdrop-blur-sm border-b border-[#E4E4DF]">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line brand mark + wordmark */}
        <button
          type="button"
          onClick={() => handleCategoryClick('All')}
          className="inline-flex items-center gap-2.5 font-editorial text-2xl font-medium tracking-tight text-[#18181B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#243B34] rounded-sm"
        >
          <BrandMark className="w-7 h-7 shrink-0" />
          <span>Own &amp; Made</span>
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 lg:gap-8 xl:gap-10 text-sm text-[#52524C]"
        >
          <button
            type="button"
            onClick={() => handleCategoryClick('All')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#18181B] hover:underline underline-offset-4 cursor-pointer ${
              activeView === 'storefront' ? 'text-[#18181B] font-medium' : ''
            }`}
          >
            Shop
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('Calendars')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#18181B] hover:underline underline-offset-4 cursor-pointer"
          >
            Calendars
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('Paintings')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#18181B] hover:underline underline-offset-4 cursor-pointer"
          >
            Paintings
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('Books')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#18181B] hover:underline underline-offset-4 cursor-pointer"
          >
            Books
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenStudio();
              setMobileMenuOpen(false);
            }}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#18181B] hover:underline underline-offset-4 cursor-pointer ${
              activeView === 'studio' ? 'text-[#243B34] font-medium underline' : ''
            }`}
          >
            Seller Hub
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#18181B] hover:bg-[#243B34] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#243B34] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bag</span>
            <span className="tabular-nums">({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-2.5 text-[#18181B] hover:bg-[#ECECE7] rounded-md transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E4E4DF] bg-[#F8F8F6] px-4 sm:px-6 py-4 flex flex-col gap-1.5 text-sm text-[#3F3F3B]">
          <button
            type="button"
            onClick={() => handleCategoryClick('All')}
            className="text-left py-2.5 min-h-[44px] hover:text-[#18181B]"
          >
            Shop All Items
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('Calendars')}
            className="text-left py-2.5 min-h-[44px] hover:text-[#18181B]"
          >
            Calendars
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('Paintings')}
            className="text-left py-2.5 min-h-[44px] hover:text-[#18181B]"
          >
            Paintings
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('Books')}
            className="text-left py-2.5 min-h-[44px] hover:text-[#18181B]"
          >
            Books
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenStudio();
              setMobileMenuOpen(false);
            }}
            className="text-left py-2.5 min-h-[44px] text-[#243B34] font-medium"
          >
            Seller &amp; Admin Hub
          </button>
        </div>
      )}
    </header>
  );
}
