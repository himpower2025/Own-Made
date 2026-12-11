import { FormEvent, useState } from 'react';
import {
  Check,
  Copy,
  Landmark,
  MessageSquare,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { BagItem, BankTransferConfig, InquiryOrder } from '../types';
import { formatNPR } from '../utils/formatPrice';
import { ProductVisual } from './ProductVisual';

interface InquiryBagDrawerProps {
  isOpen: boolean;
  items: BagItem[];
  bankConfig: BankTransferConfig;
  onClose: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onSubmitOrder: (payload: {
    buyerName: string;
    buyerEmail: string;
    buyerPhone: string;
    shippingAddress: string;
    paymentPreference: 'Bank Transfer + 1:1 Inquiry' | '1:1 Inquiry First';
    messageText: string;
    items: BagItem[];
  }) => InquiryOrder;
  onOpenTracker: (referenceId: string) => void;
}

export function InquiryBagDrawer({
  isOpen,
  items,
  bankConfig,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onSubmitOrder,
  onOpenTracker,
}: InquiryBagDrawerProps) {
  const [step, setStep] = useState<'bag' | 'form' | 'confirmed'>('bag');
  const [paymentPreference, setPaymentPreference] = useState<
    'Bank Transfer + 1:1 Inquiry' | '1:1 Inquiry First'
  >('Bank Transfer + 1:1 Inquiry');

  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [messageText, setMessageText] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<InquiryOrder | null>(
    null
  );

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerEmail.trim() || items.length === 0) return;

    const created = onSubmitOrder({
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      buyerPhone: buyerPhone.trim(),
      shippingAddress: shippingAddress.trim(),
      paymentPreference,
      messageText: messageText.trim(),
      items,
    });

    setConfirmedOrder(created);
    setStep('confirmed');
    setBuyerName('');
    setBuyerEmail('');
    setBuyerPhone('');
    setShippingAddress('');
    setMessageText('');
  };

  const handleResetAndClose = () => {
    setStep('bag');
    setConfirmedOrder(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Bag and Bank Transfer Checkout"
      onClick={handleResetAndClose}
    >
      <div
        className="w-full max-w-lg xl:max-w-xl h-full bg-[#F8F8F6] border-l border-[#DCDCD5] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#E4E4DF] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#6B6B64] uppercase tracking-[0.12em]">
              1:1 Order
            </p>
            <h2 className="font-editorial text-2xl text-[#18181B]">
              {step === 'bag' && 'Your Bag'}
              {step === 'form' && '1:1 Inquiry & Bank Transfer'}
              {step === 'confirmed' && 'Request Sent'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close bag"
            className="p-2 text-[#52524C] hover:text-[#18181B] hover:bg-[#ECECE7] rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-6">
              <div className="p-5 bg-white border border-[#DCDCD5] rounded-md">
                <p className="text-xs uppercase tracking-[0.12em] text-[#243B34] font-medium">
                  Order Code
                </p>
                <p className="mt-1 font-editorial text-3xl text-[#18181B] tabular-nums">
                  {confirmedOrder.id}
                </p>
                <p className="mt-2 text-sm text-[#52524C] leading-relaxed">
                  Thank you,{' '}
                  <span className="font-medium text-[#18181B]">
                    {confirmedOrder.buyerName}
                  </span>
                  . Save this order code to check your status or message us 1:1.
                </p>
              </div>

              {confirmedOrder.paymentPreference ===
                'Bank Transfer + 1:1 Inquiry' && (
                <div className="p-5 bg-[#EFEFEA] border border-[#DCDCD5] rounded-md space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#18181B]">
                    <Landmark className="w-4 h-4 text-[#243B34]" />
                    <span>Bank Transfer Details</span>
                  </div>
                  <dl className="space-y-2 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#6B6B64]">Bank Name</dt>
                      <dd className="text-[#18181B] font-medium">
                        {bankConfig.bankName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#6B6B64]">Account Name</dt>
                      <dd className="text-[#18181B] font-medium">
                        {bankConfig.accountHolder}
                      </dd>
                    </div>
                    <div className="flex justify-between items-center gap-3">
                      <dt className="text-[#6B6B64]">Account Number</dt>
                      <dd className="flex items-center gap-2 text-[#18181B] font-medium tabular-nums">
                        <span>{bankConfig.accountNumber}</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy('acct', bankConfig.accountNumber)
                          }
                          className="p-1 hover:bg-white rounded cursor-pointer"
                          aria-label="Copy account number"
                        >
                          {copiedField === 'acct' ? (
                            <Check className="w-3.5 h-3.5 text-[#243B34]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-[#52524C]" />
                          )}
                        </button>
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#6B6B64]">Branch / SWIFT</dt>
                      <dd className="text-[#18181B] font-medium tabular-nums">
                        {bankConfig.swiftOrRouting}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3 pt-2 border-t border-[#DCDCD5]">
                      <dt className="text-[#6B6B64]">Total to Send</dt>
                      <dd className="text-[#18181B] font-semibold tabular-nums">
                        {formatNPR(confirmedOrder.subtotal)}
                      </dd>
                    </div>
                  </dl>
                  <p className="text-xs text-[#52524C] leading-relaxed pt-1">
                    {bankConfig.instructions}
                  </p>
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const refId = confirmedOrder.id;
                    handleResetAndClose();
                    onOpenTracker(refId);
                  }}
                  className="w-full py-3 px-4 text-sm font-medium text-white bg-[#243B34] hover:bg-[#1B2E28] rounded-md transition-colors cursor-pointer"
                >
                  Open 1:1 Chat ({confirmedOrder.id})
                </button>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="w-full py-2.5 px-4 text-sm font-medium text-[#52524C] hover:text-[#18181B] cursor-pointer"
                >
                  Back to Shop
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="font-editorial text-2xl text-[#18181B]">
                Your bag is empty
              </p>
              <p className="mt-2 text-sm text-[#6B6B64] max-w-xs">
                Pick any calendar, painting, or book to ask a 1:1 question or
                order by bank transfer.
              </p>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="mt-6 px-5 py-2.5 text-xs font-medium text-white bg-[#18181B] rounded-md hover:bg-[#243B34] transition-colors cursor-pointer"
              >
                See All Items
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-6">
              <ul className="divide-y divide-[#E4E4DF]">
                {items.map((item) => (
                  <li key={item.product.id} className="py-4 flex gap-4">
                    <div className="w-24 aspect-[4/3] rounded overflow-hidden bg-[#EFEFEA] border border-[#E4E4DF] shrink-0">
                      <ProductVisual
                        imageUrl={item.product.imageUrl}
                        title={item.product.title}
                        artistName={item.product.artistName}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#6B6B64]">
                        {item.product.artistName}
                      </p>
                      <p className="text-sm font-medium text-[#18181B] truncate">
                        {item.product.title}
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#18181B] tabular-nums">
                        {formatNPR(item.product.price * item.quantity)}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        {item.product.isUniqueOriginal ? (
                          <span className="text-xs text-[#6B6B64]">
                            1 of 1 Original (Qty 1)
                          </span>
                        ) : (
                          <div className="inline-flex items-center border border-[#DCDCD5] rounded bg-white">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                onUpdateQuantity(
                                  item.product.id,
                                  item.quantity - 1
                                )
                              }
                              className="p-1.5 text-[#52524C] hover:text-[#18181B] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                onUpdateQuantity(
                                  item.product.id,
                                  item.quantity + 1
                                )
                              }
                              className="p-1.5 text-[#52524C] hover:text-[#18181B] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id)}
                          aria-label={`Remove ${item.product.title}`}
                          className="p-1.5 text-[#71716A] hover:text-[#B91C1C] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Payment / Inquiry Option Selection */}
              <div className="pt-4 border-t border-[#E4E4DF] space-y-3">
                <p className="text-xs font-medium uppercase tracking-[0.1em] text-[#52524C]">
                  Choose How to Order
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setPaymentPreference('Bank Transfer + 1:1 Inquiry')
                    }
                    className={`p-3.5 text-left rounded-md border transition-colors cursor-pointer ${
                      paymentPreference === 'Bank Transfer + 1:1 Inquiry'
                        ? 'bg-white border-[#243B34]'
                        : 'bg-[#EFEFEA]/60 border-[#DCDCD5] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-medium text-[#18181B]">
                      <Landmark className="w-4 h-4 text-[#243B34]" />
                      <span>Bank Transfer + 1:1 Inquiry</span>
                    </div>
                    <p className="mt-1 text-xs text-[#6B6B64]">
                      Hold the item now, see our NPR bank details right away,
                      and send us a 1:1 message.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentPreference('1:1 Inquiry First')}
                    className={`p-3.5 text-left rounded-md border transition-colors cursor-pointer ${
                      paymentPreference === '1:1 Inquiry First'
                        ? 'bg-white border-[#243B34]'
                        : 'bg-[#EFEFEA]/60 border-[#DCDCD5] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-medium text-[#18181B]">
                      <MessageSquare className="w-4 h-4 text-[#243B34]" />
                      <span>Ask 1:1 Questions First</span>
                    </div>
                    <p className="mt-1 text-xs text-[#6B6B64]">
                      Ask about item condition, delivery fee, or gift wrapping
                      before sending payment.
                    </p>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form
              id="inquiry-checkout-form"
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {paymentPreference === 'Bank Transfer + 1:1 Inquiry' && (
                <div className="p-4 bg-[#EFEFEA] border border-[#DCDCD5] rounded-md text-xs space-y-1.5">
                  <p className="font-medium text-[#18181B]">
                    Bank Account ({bankConfig.bankName})
                  </p>
                  <p className="text-[#52524C] tabular-nums">
                    {bankConfig.accountHolder} · Acct {bankConfig.accountNumber}
                  </p>
                  <p className="text-[#6B6B64]">
                    Your full transfer instructions and order code appear right
                    after you submit.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1.5">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Sita Gurung"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCDCD5] rounded-md focus:outline-none focus:border-[#243B34]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#3F3F3B] mb-1.5">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="sita@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCDCD5] rounded-md focus:outline-none focus:border-[#243B34]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F3B] mb-1.5">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="+977 9841-550192"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCDCD5] rounded-md focus:outline-none focus:border-[#243B34]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1.5">
                  Delivery Address{' '}
                  {paymentPreference === 'Bank Transfer + 1:1 Inquiry'
                    ? '*'
                    : '(Optional)'}
                </label>
                <input
                  type="text"
                  required={paymentPreference === 'Bank Transfer + 1:1 Inquiry'}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Area, Street, City (e.g. Jhamsikhel, Lalitpur)"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCDCD5] rounded-md focus:outline-none focus:border-[#243B34]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1.5">
                  Your 1:1 Message
                </label>
                <textarea
                  rows={4}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Ask any question about the item, delivery, or when you plan to send the bank transfer..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCDCD5] rounded-md focus:outline-none focus:border-[#243B34]"
                />
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="px-6 py-5 border-t border-[#E4E4DF] bg-white space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-[#52524C]">Total</span>
              <span className="text-lg font-medium text-[#18181B] tabular-nums">
                {formatNPR(subtotal)}
              </span>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('form')}
                className="w-full py-3 px-5 text-sm font-medium text-white bg-[#243B34] hover:bg-[#1B2E28] rounded-md transition-colors cursor-pointer"
              >
                Next: 1:1 Inquiry &amp; Transfer
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3 text-sm font-medium text-[#52524C] hover:text-[#18181B] border border-[#DCDCD5] rounded-md cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="inquiry-checkout-form"
                  className="flex-1 py-3 px-5 text-sm font-medium text-white bg-[#243B34] hover:bg-[#1B2E28] rounded-md transition-colors cursor-pointer"
                >
                  Send Request
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
