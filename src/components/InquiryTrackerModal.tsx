import { FormEvent, useEffect, useState } from 'react';
import { Landmark, Send, X } from 'lucide-react';
import { BankTransferConfig, InquiryOrder } from '../types';
import { formatNPR } from '../utils/formatPrice';

interface InquiryTrackerModalProps {
  isOpen: boolean;
  initialReference?: string;
  inquiries: InquiryOrder[];
  bankConfig: BankTransferConfig;
  onClose: () => void;
  onSendMessage: (
    inquiryId: string,
    message: {
      senderRole: 'buyer' | 'curator' | 'artist';
      senderName: string;
      text: string;
    }
  ) => void;
}

export function InquiryTrackerModal({
  isOpen,
  initialReference = '',
  inquiries,
  bankConfig,
  onClose,
  onSendMessage,
}: InquiryTrackerModalProps) {
  const [lookupInput, setLookupInput] = useState(initialReference);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    if (initialReference) {
      setLookupInput(initialReference);
      setActiveId(initialReference);
    }
  }, [initialReference]);

  if (!isOpen) return null;

  const normalized = lookupInput.trim().toLowerCase();
  const matchedOrder =
    inquiries.find(
      (inq) =>
        inq.id.toLowerCase() === (activeId || normalized).toLowerCase() ||
        inq.buyerEmail.toLowerCase() === normalized
    ) || null;

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    const found = inquiries.find(
      (inq) =>
        inq.id.toLowerCase() === normalized ||
        inq.buyerEmail.toLowerCase() === normalized
    );
    setActiveId(found ? found.id : null);
  };

  const handleReply = (e: FormEvent) => {
    e.preventDefault();
    if (!matchedOrder || !replyText.trim()) return;
    onSendMessage(matchedOrder.id, {
      senderRole: 'buyer',
      senderName: matchedOrder.buyerName,
      text: replyText.trim(),
    });
    setReplyText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Check My Inquiry"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl xl:max-w-3xl max-h-[90vh] overflow-y-auto bg-[#F8F8F6] border border-[#DCDCD5] rounded-lg shadow-xl p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E4E4DF]">
          <div>
            <p className="text-xs uppercase tracking-[0.12em] text-[#6B6B64]">
              Order &amp; Chat
            </p>
            <h2 className="font-editorial text-3xl text-[#18181B]">
              Check Your 1:1 Inquiry
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 text-[#52524C] hover:text-[#18181B] hover:bg-[#ECECE7] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleLookup} className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={lookupInput}
            onChange={(e) => {
              setLookupInput(e.target.value);
              setActiveId(null);
            }}
            placeholder="Order Code (e.g. OM-2026-1041) or Email"
            className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#DCDCD5] rounded-md focus:outline-none focus:border-[#243B34]"
          />
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#18181B] hover:bg-[#243B34] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Check Status
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#6B6B64]">
          <span>Sample orders:</span>
          {inquiries.slice(0, 3).map((inq) => (
            <button
              key={inq.id}
              type="button"
              onClick={() => {
                setLookupInput(inq.id);
                setActiveId(inq.id);
              }}
              className="underline underline-offset-2 text-[#243B34] hover:text-[#18181B] tabular-nums cursor-pointer"
            >
              {inq.id}
            </button>
          ))}
        </div>

        {matchedOrder ? (
          <div className="mt-6 space-y-6">
            <div className="p-5 bg-white border border-[#DCDCD5] rounded-md space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#ECECE7]">
                <div>
                  <span className="text-xs text-[#6B6B64]">Order Code</span>
                  <p className="text-base font-medium text-[#18181B] tabular-nums">
                    {matchedOrder.id}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-[#6B6B64]">Status</span>
                  <p className="text-sm font-medium text-[#243B34]">
                    {matchedOrder.status}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                {matchedOrder.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex justify-between gap-4 text-[#3F3F3B]"
                  >
                    <span>
                      {item.title} × {item.quantity}
                    </span>
                    <span className="font-medium text-[#18181B] tabular-nums">
                      {formatNPR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="pt-2 border-t border-[#ECECE7] flex justify-between font-medium text-sm text-[#18181B]">
                  <span>Total</span>
                  <span className="tabular-nums">
                    {formatNPR(matchedOrder.subtotal)}
                  </span>
                </div>
              </div>

              <div className="p-3.5 bg-[#EFEFEA] rounded text-xs text-[#52524C] space-y-1">
                <div className="flex items-center gap-1.5 font-medium text-[#18181B]">
                  <Landmark className="w-3.5 h-3.5 text-[#243B34]" />
                  <span>Bank Transfer Details</span>
                </div>
                <p className="tabular-nums">
                  {bankConfig.bankName} · {bankConfig.accountHolder} · Acct{' '}
                  {bankConfig.accountNumber}
                </p>
                <p>{bankConfig.swiftOrRouting}</p>
              </div>
            </div>

            {/* 1:1 Message Thread */}
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.12em] text-[#6B6B64]">
                1:1 Messages
              </p>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {matchedOrder.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-3.5 rounded-md border text-sm ${
                      msg.senderRole === 'buyer'
                        ? 'bg-white border-[#DCDCD5]'
                        : 'bg-[#EEF2F0] border-[#D3DDD7]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B6B64] mb-1">
                      <span className="font-medium text-[#18181B]">
                        {msg.senderName}{' '}
                        {msg.senderRole !== 'buyer' ? `(${msg.senderRole})` : ''}
                      </span>
                      <span className="tabular-nums">
                        {new Date(msg.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <p className="text-[#3F3F3B] leading-relaxed">{msg.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleReply} className="flex gap-2.5 pt-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a message or let us know you sent the transfer..."
                  className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#DCDCD5] rounded-md focus:outline-none focus:border-[#243B34]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#243B34] hover:bg-[#1B2E28] rounded-md transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          </div>
        ) : (
          lookupInput.trim() && (
            <div className="mt-6 p-6 bg-white border border-[#E4E4DF] rounded-md text-center text-sm text-[#6B6B64]">
              No order found for &ldquo;{lookupInput}&rdquo;. Try one of the
              sample order codes above.
            </div>
          )
        )}
      </div>
    </div>
  );
}
