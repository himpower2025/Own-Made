import { useEffect } from 'react';
import { X } from 'lucide-react';

export type LegalDocType = 'terms' | 'privacy';

interface LegalDocumentModalProps {
  activeDoc: LegalDocType | null;
  curatorEmail: string;
  onSwitchDoc: (doc: LegalDocType) => void;
  onClose: () => void;
}

const TERMS_SECTIONS = [
  {
    heading: '01. About Own & Made',
    body: 'Own & Made is a curated shop for calendars, original paintings, books, and paper goods made by hand or kept on personal shelves. Every item listed on the site is reviewed and approved by the shop admin before going live.',
  },
  {
    heading: '02. 1:1 Inquiries & NPR Bank Transfer',
    body: 'Orders are placed through our 1:1 inquiry form and settled by direct bank transfer in Nepalese Rupees (NPR). Once you receive an order code, your item is reserved for 48 hours. If payment is not confirmed within that window, the reservation may be released.',
  },
  {
    heading: '03. Item Condition & Pricing',
    body: 'All prices are shown in NPR. Handmade paper goods and original artworks may have slight natural variations in texture or tone, and personal shelf books clearly state their condition on the item page.',
  },
  {
    heading: '04. Packing & Delivery',
    body: 'Items are carefully packed and dispatched within 2 business days after your bank transfer is confirmed. Delivery timing and any shipping fees outside Kathmandu and Lalitpur are confirmed with you in 1:1 chat before you pay.',
  },
  {
    heading: '05. Cancellations & Returns',
    body: 'You can cancel an inquiry at any time before sending payment. Because 1-of-1 paintings and personal books are unique, returns or refunds after delivery apply only if an item arrives damaged or does not match its listing. Please message us with photos within 48 hours of delivery.',
  },
  {
    heading: '06. Seller Listings & Ownership',
    body: 'Invited sellers confirm that they legally own or created every item they submit and grant Own & Made permission to display item photos on this site. Reproducing artwork or photos from this website without permission is prohibited.',
  },
];

const PRIVACY_SECTIONS = [
  {
    heading: '01. Information We Collect',
    body: 'When you send a 1:1 inquiry or order, we collect only the details needed to respond and deliver your item: your name, email address, optional phone or WhatsApp number, delivery address, and the messages you write to us.',
  },
  {
    heading: '02. How We Use Your Details',
    body: 'We use your information strictly to answer your 1:1 questions, verify NPR bank transfers, arrange delivery, and let you track your order using your order code. We never sell, rent, or trade your personal data.',
  },
  {
    heading: '03. Bank Transfer Safety',
    body: 'Own & Made does not collect or store credit card numbers or banking passwords. You complete payment directly through your own bank using our published NPR account details and order code.',
  },
  {
    heading: '04. Limited Sharing',
    body: 'Your delivery address and contact number are shared only with the delivery courier and, when needed to answer product questions or prepare packing, the seller of the item you requested.',
  },
  {
    heading: '05. Storage & Retention',
    body: 'Order and inquiry records are kept only for as long as needed to complete delivery, provide after-sales support, and meet basic accounting requirements.',
  },
  {
    heading: '06. Your Rights & Requests',
    body: 'You may request to view, update, or delete your personal inquiry information at any time by contacting us with your order code.',
  },
];

export function LegalDocumentModal({
  activeDoc,
  curatorEmail,
  onSwitchDoc,
  onClose,
}: LegalDocumentModalProps) {
  useEffect(() => {
    if (!activeDoc) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeDoc, onClose]);

  if (!activeDoc) return null;

  const isTerms = activeDoc === 'terms';
  const sections = isTerms ? TERMS_SECTIONS : PRIVACY_SECTIONS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl xl:max-w-3xl max-h-[88vh] flex flex-col bg-[#F8F8F6] border border-[#DCDCD5] rounded-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-8 pt-6 pb-5 border-b border-[#E4E4DF] bg-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-[#6B6B64]">
                Own &amp; Made · Updated December 2026
              </p>
              <h2
                id="legal-modal-title"
                className="mt-1 font-editorial text-3xl text-[#18181B]"
              >
                {isTerms ? 'Terms of Service' : 'Privacy Policy'}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close legal document"
              className="p-2 text-[#52524C] hover:text-[#18181B] hover:bg-[#EFEFEA] rounded-md transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="mt-5 inline-flex items-center gap-1 p-1 bg-[#EFEFEA] rounded-md"
            role="tablist"
            aria-label="Legal documents"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isTerms}
              onClick={() => onSwitchDoc('terms')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isTerms
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52524C] hover:text-[#18181B]'
              }`}
            >
              Terms of Service
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isTerms}
              onClick={() => onSwitchDoc('privacy')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !isTerms
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52524C] hover:text-[#18181B]'
              }`}
            >
              Privacy Policy
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 space-y-6">
          <p className="text-sm leading-relaxed text-[#52524C]">
            {isTerms
              ? 'These plain-language terms explain how buying, selling, bank transfers, and deliveries work on Own & Made.'
              : 'Your privacy matters to us. Here is a clear summary of what personal information we collect and how we protect it.'}
          </p>

          <div className="divide-y divide-[#E4E4DF] border-t border-[#E4E4DF]">
            {sections.map((section) => (
              <div key={section.heading} className="py-5">
                <h3 className="text-sm font-semibold text-[#18181B]">
                  {section.heading}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#52524C]">
                  {section.body}
                </p>
              </div>
            ))}
          </div>

          <div className="p-4 bg-[#EFEFEA] border border-[#DCDCD5] rounded-md text-xs text-[#52524C] leading-relaxed">
            <span className="font-medium text-[#18181B]">Questions? </span>
            Contact our shop admin anytime at{' '}
            <a
              href={`mailto:${curatorEmail}`}
              className="text-[#243B34] font-medium underline underline-offset-2 hover:text-[#18181B]"
            >
              {curatorEmail}
            </a>{' '}
            or reply directly inside your 1:1 inquiry thread.
          </div>
        </div>

        {/* Footer Action */}
        <div className="px-5 sm:px-8 py-4 border-t border-[#E4E4DF] bg-white flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-medium text-white bg-[#18181B] hover:bg-[#243B34] rounded-md transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
