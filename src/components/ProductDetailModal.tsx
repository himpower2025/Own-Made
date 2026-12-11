import { useEffect } from 'react';
import { MessageSquare, ShoppingBag, X } from 'lucide-react';
import { Product } from '../types';
import { formatNPR } from '../utils/formatPrice';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product) => void;
  onDirectInquire: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToBag,
  onDirectInquire,
}: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const isSold = product.status === 'sold';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl xl:max-w-5xl max-h-[92vh] overflow-y-auto bg-[#F8F8F6] border border-[#DCDCD5] rounded-lg shadow-xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close item details"
          className="absolute top-4 right-4 z-10 p-2 bg-[#F8F8F6]/90 hover:bg-white border border-[#E4E4DF] rounded-md text-[#18181B] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Product Visual */}
        <div className="md:col-span-6 bg-[#EFEFEA] p-6 sm:p-8 flex items-center justify-center border-b md:border-b-0 md:border-r border-[#E4E4DF]">
          <div className="w-full aspect-[4/3] rounded-md overflow-hidden border border-[#DCDCD5] bg-white">
            <ProductVisual
              imageUrl={product.imageUrl}
              title={product.title}
              artistName={product.artistName}
            />
          </div>
        </div>

        {/* Right: Quick Facts + Buy/Ask Actions */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#6B6B64]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.artistName}</span>
            </div>

            <h2
              id="pdp-title"
              className="mt-2 font-editorial text-3xl text-[#18181B] leading-tight"
            >
              {product.title}
            </h2>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-medium text-[#18181B] tabular-nums">
                {formatNPR(product.price)}
              </span>
              <span className="text-xs text-[#6B6B64]">
                {isSold ? 'Sold' : product.editionLabel}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#3F3F3B]">
              {product.description}
            </p>

            <dl className="mt-6 pt-5 border-t border-[#E4E4DF] space-y-2.5 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B6B64]">What It Is</dt>
                <dd className="text-[#18181B] text-right font-medium">
                  {product.medium}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B6B64]">Size</dt>
                <dd className="text-[#18181B] text-right font-medium tabular-nums">
                  {product.dimensions}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B6B64]">Status</dt>
                <dd className="text-[#18181B] text-right font-medium">
                  {product.editionLabel}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6B6B64]">How to Buy</dt>
                <dd className="text-[#18181B] text-right font-medium">
                  1:1 Message &amp; Bank Transfer
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E4E4DF] space-y-3">
            {isSold ? (
              <div className="p-3.5 bg-[#EFEFEA] rounded-md text-xs text-[#52524C] leading-relaxed">
                This item has already been sold. Check other works by{' '}
                {product.artistName} in the shop.
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onAddToBag(product);
                    onClose();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#18181B] hover:bg-[#243B34] rounded-md transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>Add to Bag</span>
                </button>

                <button
                  type="button"
                  onClick={() => onDirectInquire(product)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-[#18181B] bg-white hover:bg-[#EFEFEA] border border-[#D4D4CC] rounded-md transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>Ask 1:1 / Pay by Bank Transfer</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
