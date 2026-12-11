interface EthosSectionProps {
  onOpenStudio: () => void;
  onOpenLookup: () => void;
}

export function EthosSection({
  onOpenStudio,
  onOpenLookup,
}: EthosSectionProps) {
  return (
    <section className="border-t border-[#E4E4DF] bg-[#F2F2EE]">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 py-12 sm:py-16 lg:py-20">
        <div className="max-w-xl mb-12">
          <p className="text-xs tracking-[0.14em] uppercase text-[#6B6B64] mb-2">
            How It Works
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl text-[#18181B]">
            Simple to buy, personal to sell.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          <div className="pt-5 border-t border-[#D4D4CC]">
            <h3 className="text-base font-medium text-[#18181B]">
              01. Checked by Admin
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#52524C]">
              Makers and personal sellers upload their items, and our admin
              checks every photo, price, and detail before it goes live in the
              shop.
            </p>
          </div>

          <div className="pt-5 border-t border-[#D4D4CC]">
            <h3 className="text-base font-medium text-[#18181B]">
              02. Ask 1:1 Before You Pay
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#52524C]">
              Send a 1:1 message with your order to ask about condition, size,
              gift wrapping, or delivery options.
            </p>
          </div>

          <div className="pt-5 border-t border-[#D4D4CC]">
            <h3 className="text-base font-medium text-[#18181B]">
              03. NPR Bank Transfer
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#52524C]">
              Pay directly in NPR by bank transfer using your order code. Once
              we verify payment, we pack your item and ship it out.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#DCDCD5] flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#52524C]">
            Want to check an existing order or sign in as a seller / admin?
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenLookup}
              className="px-4 py-2 text-xs font-medium text-[#18181B] bg-white border border-[#D4D4CC] hover:bg-[#F8F8F6] rounded-md transition-colors cursor-pointer"
            >
              Check My Inquiry
            </button>
            <button
              type="button"
              onClick={onOpenStudio}
              className="px-4 py-2 text-xs font-medium text-white bg-[#18181B] hover:bg-[#243B34] rounded-md transition-colors cursor-pointer"
            >
              Open Seller &amp; Admin Hub
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
