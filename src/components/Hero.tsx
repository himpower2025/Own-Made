import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE_PATH } from '../data/seedData';
import { ProductVisual } from './ProductVisual';

interface HeroProps {
  onExplore: () => void;
  onOpenLookup: () => void;
}

export function Hero({ onExplore, onOpenLookup }: HeroProps) {
  return (
    <section className="border-b border-[#E4E4DF]">
      <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs tracking-[0.14em] uppercase text-[#6B6B64] mb-5">
                Personal &amp; Handmade Goods
              </p>
              <h1
                className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.06] font-normal text-[#18181B] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Items made by hand or kept with care.
              </h1>
              <p className="mt-6 text-base leading-relaxed text-[#52524C] max-w-md">
                Shop calendars, original paintings, and books from individual
                makers and personal shelves. Every item is checked by our admin,
                with 1:1 chat and easy NPR bank transfer.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E4E4DF] flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onExplore}
                className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium text-white bg-[#243B34] hover:bg-[#1B2E28] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#243B34] focus-visible:ring-offset-2"
              >
                <span>See All Items</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenLookup}
                className="text-sm font-medium text-[#18181B] hover:text-[#243B34] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Check My Inquiry
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="w-full h-full min-h-[300px] sm:min-h-[380px] aspect-[4/3] lg:aspect-auto rounded-lg overflow-hidden bg-[#ECECE7] border border-[#E4E4DF]">
              <ProductVisual
                imageUrl={HERO_IMAGE_PATH}
                title="Own & Made showcase table with book, framed painting, and desk calendar"
                className="lg:h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
