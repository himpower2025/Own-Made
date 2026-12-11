import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Product, ProductCategory } from '../types';
import { formatNPR } from '../utils/formatPrice';
import { ProductVisual } from './ProductVisual';

interface CollectionSectionProps {
  products: Product[];
  selectedCategory: ProductCategory | 'All';
  onSelectCategory: (category: ProductCategory | 'All') => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const CATEGORIES: Array<{ label: string; value: ProductCategory | 'All' }> = [
  { label: 'All Items', value: 'All' },
  { label: 'Calendars', value: 'Calendars' },
  { label: 'Paintings', value: 'Paintings' },
  { label: 'Books', value: 'Books' },
  { label: 'Paper Goods', value: 'Paper Goods' },
];

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export function CollectionSection({
  products,
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
  onQuickAdd,
}: CollectionSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const visibleProducts = useMemo(() => {
    const publicWorks = products.filter(
      (p) => p.status === 'published' || p.status === 'sold'
    );

    const byCategory =
      selectedCategory === 'All'
        ? publicWorks
        : publicWorks.filter((p) => p.category === selectedCategory);

    const q = searchQuery.trim().toLowerCase();
    const bySearch = q
      ? byCategory.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.artistName.toLowerCase().includes(q) ||
            p.medium.toLowerCase().includes(q)
        )
      : byCategory;

    const sorted = [...bySearch];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return sorted;
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <section id="collection" className="py-10 sm:py-14 lg:py-20">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 2xl:px-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 sm:pb-8 border-b border-[#E4E4DF]">
          <div>
            <p className="text-xs tracking-[0.14em] uppercase text-[#6B6B64] mb-2">
              Shop Items
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#18181B]">
              Available Now
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search
                className="w-4 h-4 text-[#71716A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item or maker"
                aria-label="Search items"
                className="w-full sm:w-60 lg:w-64 pl-9 pr-3 py-2.5 min-h-[42px] text-sm bg-white border border-[#DCDCD5] rounded-md text-[#18181B] placeholder:text-[#8A8A82] focus:outline-none focus:border-[#243B34]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort items"
              className="px-3 py-2.5 min-h-[42px] text-sm bg-white border border-[#DCDCD5] rounded-md text-[#18181B] focus:outline-none focus:border-[#243B34] cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex flex-wrap items-center gap-2 py-6"
          role="tablist"
          aria-label="Filter by item type"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.value)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#EFEFEA] text-[#52524C] hover:text-[#18181B] hover:bg-[#E6E6DF]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* 3-Column Product Grid */}
        {visibleProducts.length === 0 ? (
          <div className="py-20 text-center border border-[#E4E4DF] rounded-lg bg-white">
            <p className="font-editorial text-2xl text-[#18181B]">
              No items found
            </p>
            <p className="text-sm text-[#6B6B64] mt-2">
              Try a different search word or click All Items.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onSelectCategory('All');
              }}
              className="mt-5 px-4 py-2 text-xs font-medium text-white bg-[#243B34] rounded-md hover:bg-[#1B2E28] transition-colors cursor-pointer"
            >
              Show All Items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-x-6 lg:gap-x-8 gap-y-10 sm:gap-y-12">
            {visibleProducts.map((product) => {
              const isSold = product.status === 'sold';
              return (
                <article key={product.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="relative w-full aspect-[4/3] bg-[#EFEFEA] border border-[#E4E4DF] rounded-md overflow-hidden text-left cursor-pointer transition-transform duration-200 group-hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#243B34]"
                  >
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      title={product.title}
                      artistName={product.artistName}
                      className="transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>

                  <div className="pt-4 flex flex-col flex-1">
                    <div className="flex items-center gap-2 text-xs text-[#6B6B64]">
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{product.artistName}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="mt-1.5 text-left text-base font-medium text-[#18181B] hover:text-[#243B34] transition-colors cursor-pointer"
                    >
                      {product.title}
                    </button>

                    <p className="mt-1 text-xs text-[#6B6B64] line-clamp-1">
                      {product.medium} · {product.dimensions}
                    </p>

                    <div className="mt-auto pt-3 flex items-baseline justify-between gap-4 border-t border-[#ECECE7]">
                      <div className="flex items-baseline gap-2.5">
                        <span className="text-[15px] font-medium text-[#18181B] tabular-nums">
                          {formatNPR(product.price)}
                        </span>
                        <span className="text-xs text-[#71716A]">
                          {isSold ? 'Sold' : product.editionLabel}
                        </span>
                      </div>

                      {isSold ? (
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-xs font-medium text-[#52524C] hover:text-[#18181B] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          View Item
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onQuickAdd(product)}
                          className="text-xs font-medium text-[#243B34] hover:text-[#18181B] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Add to Bag
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
