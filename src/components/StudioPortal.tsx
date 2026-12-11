import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  Landmark,
  LogOut,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { STUDIO_IMAGE_PRESETS } from '../data/seedData';
import {
  CreatorAccount,
  InquiryOrder,
  InquiryStatus,
  Product,
  ProductCategory,
  ProductStatus,
  ShopSettings,
  StudioSession,
} from '../types';
import { formatNPR } from '../utils/formatPrice';
import { BrandMark } from './BrandLogo';
import { ProductVisual } from './ProductVisual';

interface StudioPortalProps {
  products: Product[];
  creators: CreatorAccount[];
  inquiries: InquiryOrder[];
  settings: ShopSettings;
  session: StudioSession;
  onSetSession: (session: StudioSession) => void;
  onBackToStorefront: () => void;
  onCreateProduct: (
    input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>
  ) => Product;
  onUpdateProduct: (
    productId: string,
    updates: Partial<Omit<Product, 'id' | 'createdAt'>>
  ) => void;
  onReviewProduct: (
    productId: string,
    status: ProductStatus,
    reviewNote?: string
  ) => void;
  onDeleteProduct: (productId: string) => void;
  onAddCreator: (creator: Omit<CreatorAccount, 'id'>) => void;
  onToggleCreatorActive: (creatorId: string) => void;
  onUpdateInquiryStatus: (
    inquiryId: string,
    status: InquiryStatus,
    transferReference?: string
  ) => void;
  onAddInquiryMessage: (
    inquiryId: string,
    message: {
      senderRole: 'buyer' | 'curator' | 'artist';
      senderName: string;
      text: string;
    }
  ) => void;
  onUpdateSettings: (updates: Partial<ShopSettings>) => void;
  onResetDemoData: () => void;
}

const INQUIRY_STATUSES: InquiryStatus[] = [
  'New Inquiry',
  'Awaiting Transfer',
  'Payment Confirmed',
  'Dispatched',
  'Closed',
];

const STATUS_LABEL_MAP: Record<ProductStatus, string> = {
  published: 'Live in Shop',
  pending: 'Waiting for Approval',
  draft: 'Draft',
  rejected: 'Needs Changes',
  sold: 'Sold',
};

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

export function StudioPortal({
  products,
  creators,
  inquiries,
  settings,
  session,
  onSetSession,
  onBackToStorefront,
  onCreateProduct,
  onUpdateProduct,
  onReviewProduct,
  onDeleteProduct,
  onAddCreator,
  onToggleCreatorActive,
  onUpdateInquiryStatus,
  onAddInquiryMessage,
  onUpdateSettings,
  onResetDemoData,
}: StudioPortalProps) {
  const [loginTab, setLoginTab] = useState<'admin' | 'creator'>('admin');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [selectedCreatorId, setSelectedCreatorId] = useState(
    creators[0]?.id || ''
  );
  const [creatorPasscode, setCreatorPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [adminTab, setAdminTab] = useState<
    'curation' | 'inquiries' | 'creators' | 'settings'
  >('curation');
  const [creatorTab, setCreatorTab] = useState<'works' | 'inquiries'>('works');

  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formArtistName, setFormArtistName] = useState('');
  const [formCategory, setFormCategory] =
    useState<ProductCategory>('Paintings');
  const [formPrice, setFormPrice] = useState('2500');
  const [formEdition, setFormEdition] = useState('1 of 1 Original');
  const [formDimensions, setFormDimensions] = useState('30 × 40 cm');
  const [formMedium, setFormMedium] = useState('Paint on cotton paper');
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState(STUDIO_IMAGE_PRESETS[2].url);
  const [formUniqueOriginal, setFormUniqueOriginal] = useState(false);

  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  const [inquiryFilter, setInquiryFilter] = useState<InquiryStatus | 'All'>(
    'All'
  );
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [transferRefs, setTransferRefs] = useState<Record<string, string>>({});

  const [newCreatorName, setNewCreatorName] = useState('');
  const [newCreatorStudio, setNewCreatorStudio] = useState('');
  const [newCreatorEmail, setNewCreatorEmail] = useState('');
  const [newCreatorSpecialty, setNewCreatorSpecialty] = useState('');
  const [newCreatorPasscode, setNewCreatorPasscode] = useState('ARTIST2026');

  const [bankDraft, setBankDraft] = useState(settings.bankConfig);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  const pendingProducts = useMemo(
    () => products.filter((p) => p.status === 'pending'),
    [products]
  );

  const filteredInquiries = useMemo(() => {
    if (inquiryFilter === 'All') return inquiries;
    return inquiries.filter((inq) => inq.status === inquiryFilter);
  }, [inquiries, inquiryFilter]);

  const handleAdminLogin = (e: FormEvent) => {
    e.preventDefault();
    if (adminPasscode.trim().toUpperCase() === 'CURATOR2026') {
      setAuthError('');
      onSetSession({ role: 'admin', name: 'Shop Admin' });
    } else {
      setAuthError('Wrong passcode. Use CURATOR2026 for demo access.');
    }
  };

  const handleCreatorLogin = (e: FormEvent) => {
    e.preventDefault();
    if (settings.operatingMode === 'admin_only') {
      setAuthError(
        'Seller uploads are paused because the shop is set to Admin-Only mode.'
      );
      return;
    }
    const found = creators.find((c) => c.id === selectedCreatorId);
    if (!found) {
      setAuthError('Please pick a seller account.');
      return;
    }
    if (!found.active) {
      setAuthError('This seller account is paused by the admin.');
      return;
    }
    if (
      creatorPasscode.trim().toUpperCase() !== found.passcode.toUpperCase()
    ) {
      setAuthError(`Wrong passcode for ${found.name}.`);
      return;
    }
    setAuthError('');
    onSetSession({ role: 'creator', creator: found });
  };

  const openCreateForm = (artistDefault = '') => {
    setEditingProductId(null);
    setFormTitle('');
    setFormArtistName(artistDefault);
    setFormCategory('Paintings');
    setFormPrice('3500');
    setFormEdition('1 of 1 Original');
    setFormDimensions('30 × 40 cm');
    setFormMedium('Paint on cotton paper');
    setFormDescription('');
    setFormImageUrl(STUDIO_IMAGE_PRESETS[2].url);
    setFormUniqueOriginal(true);
    setShowProductForm(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProductId(product.id);
    setFormTitle(product.title);
    setFormArtistName(product.artistName);
    setFormCategory(product.category);
    setFormPrice(String(product.price));
    setFormEdition(product.editionLabel);
    setFormDimensions(product.dimensions);
    setFormMedium(product.medium);
    setFormDescription(product.description);
    setFormImageUrl(product.imageUrl);
    setFormUniqueOriginal(product.isUniqueOriginal);
    setShowProductForm(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setFormImageUrl(dataUrl);
    } catch {
      // Ignore invalid image files cleanly
    }
  };

  const handleSaveProduct = (targetStatus: ProductStatus) => {
    if (!formTitle.trim()) return;
    const numericPrice = Math.max(1, Number(formPrice) || 1);

    if (editingProductId) {
      onUpdateProduct(editingProductId, {
        title: formTitle.trim(),
        artistName: formArtistName.trim() || 'Own & Made',
        category: formCategory,
        price: numericPrice,
        editionLabel: formEdition.trim() || 'Handmade',
        dimensions: formDimensions.trim() || 'Standard',
        medium: formMedium.trim() || 'Paper',
        description: formDescription.trim(),
        imageUrl: formImageUrl,
        isUniqueOriginal: formUniqueOriginal,
        status: targetStatus,
      });
    } else {
      const creatorId =
        session.role === 'creator' ? session.creator.id : 'admin-curator';
      const defaultArtist =
        session.role === 'creator'
          ? session.creator.name
          : formArtistName.trim() || 'Own & Made';

      onCreateProduct({
        title: formTitle.trim(),
        artistName: defaultArtist,
        creatorId,
        category: formCategory,
        price: numericPrice,
        editionLabel: formEdition.trim() || 'Handmade',
        dimensions: formDimensions.trim() || 'Standard',
        medium: formMedium.trim() || 'Paper',
        description: formDescription.trim(),
        imageUrl: formImageUrl,
        isUniqueOriginal: formUniqueOriginal,
        status: targetStatus,
      });
    }
    setShowProductForm(false);
    setEditingProductId(null);
  };

  const handleAddNewCreator = (e: FormEvent) => {
    e.preventDefault();
    if (!newCreatorName.trim() || !newCreatorEmail.trim()) return;
    onAddCreator({
      name: newCreatorName.trim(),
      studioName: newCreatorStudio.trim() || 'Personal Shelf',
      email: newCreatorEmail.trim(),
      specialty: newCreatorSpecialty.trim() || 'Paintings & Books',
      passcode: newCreatorPasscode.trim().toUpperCase() || 'ARTIST2026',
      active: true,
    });
    setNewCreatorName('');
    setNewCreatorStudio('');
    setNewCreatorEmail('');
    setNewCreatorSpecialty('');
  };

  const handleSendReply = (
    inquiryId: string,
    senderRole: 'curator' | 'artist',
    senderName: string
  ) => {
    const text = (replyDrafts[inquiryId] || '').trim();
    if (!text) return;
    onAddInquiryMessage(inquiryId, { senderRole, senderName, text });
    setReplyDrafts((prev) => ({ ...prev, [inquiryId]: '' }));
  };

  if (session.role === 'visitor') {
    return (
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 py-10 sm:py-14 lg:py-16">
        <button
          type="button"
          onClick={onBackToStorefront}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#52524C] hover:text-[#18181B] mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Shop</span>
        </button>

        <div className="max-w-xl mx-auto bg-white border border-[#DCDCD5] rounded-lg p-6 sm:p-10">
          <div className="flex items-center gap-3 mb-3">
            <BrandMark className="w-8 h-8 shrink-0" />
            <p className="text-xs uppercase tracking-[0.14em] text-[#6B6B64]">
              Admin &amp; Seller Login
            </p>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#18181B]">
            Own &amp; Made Seller Hub
          </h1>
          <p className="mt-2 text-sm text-[#52524C] leading-relaxed">
            Invited sellers upload items for review. The shop admin approves
            listings, replies to 1:1 messages, and confirms NPR bank transfers.
          </p>

          <div className="mt-6 flex gap-2 p-1 bg-[#EFEFEA] rounded-md">
            <button
              type="button"
              onClick={() => {
                setLoginTab('admin');
                setAuthError('');
              }}
              className={`flex-1 py-2 text-xs font-medium rounded transition-colors cursor-pointer ${
                loginTab === 'admin'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52524C] hover:text-[#18181B]'
              }`}
            >
              Shop Admin
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginTab('creator');
                setAuthError('');
              }}
              className={`flex-1 py-2 text-xs font-medium rounded transition-colors cursor-pointer ${
                loginTab === 'creator'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52524C] hover:text-[#18181B]'
              }`}
            >
              Invited Seller
            </button>
          </div>

          {authError && (
            <div className="mt-4 p-3 bg-[#FEF2F2] border border-[#FECACA] rounded text-xs text-[#991B1B]">
              {authError}
            </div>
          )}

          {loginTab === 'admin' ? (
            <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1.5">
                  Admin Passcode
                </label>
                <input
                  type="password"
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  placeholder="Enter admin passcode"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md focus:outline-none focus:border-[#243B34]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#243B34] hover:bg-[#1B2E28] rounded-md transition-colors cursor-pointer"
                >
                  Sign In as Admin
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSetSession({ role: 'admin', name: 'Shop Admin' })
                  }
                  className="text-xs font-medium text-[#243B34] hover:text-[#18181B] underline underline-offset-4 cursor-pointer"
                >
                  Quick Demo Login (CURATOR2026)
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleCreatorLogin} className="mt-6 space-y-4">
              {settings.operatingMode === 'admin_only' && (
                <div className="p-3.5 bg-[#EFEFEA] border border-[#DCDCD5] rounded text-xs text-[#52524C]">
                  The shop is in <strong>Admin-Only</strong> mode right now.
                  Switch back to <em>Invited Sellers + Approval</em> in the Admin
                  panel to allow seller logins.
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1.5">
                  Seller Account
                </label>
                <select
                  value={selectedCreatorId}
                  onChange={(e) => setSelectedCreatorId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md focus:outline-none focus:border-[#243B34]"
                >
                  {creators.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.studioName} ({c.passcode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1.5">
                  Seller Passcode
                </label>
                <input
                  type="password"
                  value={creatorPasscode}
                  onChange={(e) => setCreatorPasscode(e.target.value)}
                  placeholder="Enter seller passcode"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md focus:outline-none focus:border-[#243B34]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#18181B] hover:bg-[#243B34] rounded-md transition-colors cursor-pointer"
                >
                  Sign In as Seller
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const chosen = creators.find(
                      (c) => c.id === selectedCreatorId
                    );
                    if (
                      chosen &&
                      chosen.active &&
                      settings.operatingMode === 'curated_artists'
                    ) {
                      onSetSession({ role: 'creator', creator: chosen });
                    } else {
                      setAuthError(
                        'Selected seller cannot sign in under the current mode.'
                      );
                    }
                  }}
                  className="text-xs font-medium text-[#243B34] hover:text-[#18181B] underline underline-offset-4 cursor-pointer"
                >
                  Quick Demo Login
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    );
  }

  const renderProductFormModal = () => {
    if (!showProductForm) return null;
    const isAdmin = session.role === 'admin';
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
        role="dialog"
        aria-modal="true"
        onClick={() => setShowProductForm(false)}
      >
        <div
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#F8F8F6] border border-[#DCDCD5] rounded-lg p-6 sm:p-8"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#E4E4DF]">
            <h3 className="font-editorial text-2xl text-[#18181B]">
              {editingProductId
                ? 'Edit Item'
                : isAdmin
                ? 'Add New Item'
                : 'Submit Item for Review'}
            </h3>
            <button
              type="button"
              onClick={() => setShowProductForm(false)}
              className="text-xs text-[#52524C] hover:text-[#18181B] cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="2027 Desk Calendar"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DCDCD5] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Maker or Owner *
                </label>
                <input
                  type="text"
                  value={formArtistName}
                  onChange={(e) => setFormArtistName(e.target.value)}
                  disabled={session.role === 'creator'}
                  placeholder="Elena Vance"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DCDCD5] rounded-md disabled:bg-[#EFEFEA]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Category
                </label>
                <select
                  value={formCategory}
                  onChange={(e) =>
                    setFormCategory(e.target.value as ProductCategory)
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DCDCD5] rounded-md"
                >
                  <option value="Calendars">Calendars</option>
                  <option value="Paintings">Paintings</option>
                  <option value="Books">Books</option>
                  <option value="Paper Goods">Paper Goods</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Price (NPR) *
                </label>
                <input
                  type="number"
                  min={1}
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DCDCD5] rounded-md tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Condition / Edition
                </label>
                <input
                  type="text"
                  value={formEdition}
                  onChange={(e) => setFormEdition(e.target.value)}
                  placeholder="Like New / 1 of 1"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DCDCD5] rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  What It Is Made Of
                </label>
                <input
                  type="text"
                  value={formMedium}
                  onChange={(e) => setFormMedium(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DCDCD5] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Size
                </label>
                <input
                  type="text"
                  value={formDimensions}
                  onChange={(e) => setFormDimensions(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DCDCD5] rounded-md"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#3F3F3B] cursor-pointer">
              <input
                type="checkbox"
                checked={formUniqueOriginal}
                onChange={(e) => setFormUniqueOriginal(e.target.checked)}
                className="rounded border-[#DCDCD5]"
              />
              <span>Only 1 item available (locks bag quantity to 1)</span>
            </label>

            <div>
              <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                Short Clear Description
              </label>
              <textarea
                rows={3}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Write 1–2 plain sentences explaining what the item is and what comes with it."
                className="w-full px-3 py-2 text-sm bg-white border border-[#DCDCD5] rounded-md"
              />
            </div>

            <div className="p-4 bg-white border border-[#DCDCD5] rounded-md space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#18181B]">
                  Item Photo
                </span>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#EFEFEA] hover:bg-[#E4E4DF] rounded cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <select
                value={
                  STUDIO_IMAGE_PRESETS.some((p) => p.url === formImageUrl)
                    ? formImageUrl
                    : ''
                }
                onChange={(e) => {
                  if (e.target.value) setFormImageUrl(e.target.value);
                }}
                className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-[#DCDCD5] rounded"
              >
                <option value="">Or pick a sample photo...</option>
                {STUDIO_IMAGE_PRESETS.map((preset) => (
                  <option key={preset.url} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
              </select>
              <div className="w-40 aspect-[4/3] rounded overflow-hidden border border-[#E4E4DF]">
                <ProductVisual
                  imageUrl={formImageUrl}
                  title={formTitle || 'Preview'}
                  artistName={formArtistName}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E4E4DF] flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => handleSaveProduct('draft')}
                className="px-4 py-2 text-xs font-medium text-[#52524C] bg-white border border-[#DCDCD5] hover:text-[#18181B] rounded-md cursor-pointer"
              >
                Save Draft
              </button>
              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => handleSaveProduct('published')}
                  className="px-5 py-2 text-xs font-medium text-white bg-[#243B34] hover:bg-[#1B2E28] rounded-md cursor-pointer"
                >
                  Publish Live
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSaveProduct('pending')}
                  className="px-5 py-2 text-xs font-medium text-white bg-[#243B34] hover:bg-[#1B2E28] rounded-md cursor-pointer"
                >
                  Send for Admin Approval
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (session.role === 'creator') {
    const creator = session.creator;
    const myWorks = products.filter((p) => p.creatorId === creator.id);
    const myWorkIds = new Set(myWorks.map((w) => w.id));
    const relevantInquiries = inquiries.filter((inq) =>
      inq.items.some((item) => myWorkIds.has(item.productId))
    );

    return (
      <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 py-8 sm:py-10 lg:py-14">
        {renderProductFormModal()}

        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E4E4DF]">
          <div>
            <p className="text-xs uppercase tracking-[0.12em] text-[#6B6B64]">
              Seller Account · {creator.studioName}
            </p>
            <h1 className="font-editorial text-3xl text-[#18181B]">
              Hello, {creator.name}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToStorefront}
              className="px-3.5 py-2 text-xs font-medium text-[#52524C] bg-white border border-[#DCDCD5] rounded-md hover:text-[#18181B] cursor-pointer"
            >
              View Shop
            </button>
            <button
              type="button"
              onClick={() => onSetSession({ role: 'visitor' })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#18181B] bg-[#EFEFEA] rounded-md hover:bg-[#E4E4DF] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCreatorTab('works')}
              className={`px-4 py-2 text-xs font-medium rounded-md cursor-pointer ${
                creatorTab === 'works'
                  ? 'bg-[#18181B] text-white'
                  : 'bg-[#EFEFEA] text-[#52524C] hover:text-[#18181B]'
              }`}
            >
              My Items ({myWorks.length})
            </button>
            <button
              type="button"
              onClick={() => setCreatorTab('inquiries')}
              className={`px-4 py-2 text-xs font-medium rounded-md cursor-pointer ${
                creatorTab === 'inquiries'
                  ? 'bg-[#18181B] text-white'
                  : 'bg-[#EFEFEA] text-[#52524C] hover:text-[#18181B]'
              }`}
            >
              Buyer Questions ({relevantInquiries.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => openCreateForm(creator.name)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#243B34] hover:bg-[#1B2E28] rounded-md cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Submit New Item</span>
          </button>
        </div>

        {creatorTab === 'works' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
            {myWorks.map((work) => (
              <div
                key={work.id}
                className="bg-white border border-[#DCDCD5] rounded-md overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#EFEFEA] border-b border-[#E4E4DF]">
                  <ProductVisual
                    imageUrl={work.imageUrl}
                    title={work.title}
                    artistName={work.artistName}
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-xs text-[#6B6B64]">
                    <span>{work.category}</span>
                    <span className="font-medium text-[#243B34]">
                      {STATUS_LABEL_MAP[work.status]}
                    </span>
                  </div>
                  <h3 className="mt-1 text-base font-medium text-[#18181B]">
                    {work.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#52524C] tabular-nums">
                    {formatNPR(work.price)} · {work.editionLabel}
                  </p>
                  {work.reviewNote && (
                    <p className="mt-2.5 p-2.5 bg-[#F8F8F6] border border-[#E4E4DF] rounded text-xs text-[#52524C]">
                      Admin Note: {work.reviewNote}
                    </p>
                  )}
                  <div className="mt-auto pt-4 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openEditForm(work)}
                      className="text-xs font-medium text-[#18181B] underline underline-offset-4 cursor-pointer"
                    >
                      Edit
                    </button>
                    {(work.status === 'draft' || work.status === 'rejected') && (
                      <button
                        type="button"
                        onClick={() => onReviewProduct(work.id, 'pending')}
                        className="text-xs font-medium text-[#243B34] underline underline-offset-4 cursor-pointer"
                      >
                        Send for Approval
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {relevantInquiries.length === 0 ? (
              <div className="p-10 bg-white border border-[#DCDCD5] rounded-md text-center text-sm text-[#6B6B64]">
                No buyer questions for your items yet.
              </div>
            ) : (
              relevantInquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="p-5 bg-white border border-[#DCDCD5] rounded-md space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-[#6B6B64] tabular-nums">
                        {inq.id} · {inq.buyerName}
                      </span>
                      <p className="text-sm font-medium text-[#18181B]">
                        {inq.items
                          .filter((i) => myWorkIds.has(i.productId))
                          .map((i) => `${i.title} (×${i.quantity})`)
                          .join(', ')}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#243B34]">
                      {inq.status}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {inq.messages.map((m) => (
                      <div
                        key={m.id}
                        className="p-3 bg-[#F8F8F6] rounded text-xs text-[#3F3F3B]"
                      >
                        <span className="font-medium text-[#18181B]">
                          {m.senderName}:{' '}
                        </span>
                        {m.text}
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[inq.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [inq.id]: e.target.value,
                        }))
                      }
                      placeholder="Write a reply to the buyer..."
                      className="flex-1 px-3 py-2 text-xs bg-[#F8F8F6] border border-[#DCDCD5] rounded"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleSendReply(inq.id, 'artist', creator.name)
                      }
                      className="px-4 py-2 text-xs font-medium text-white bg-[#243B34] rounded cursor-pointer"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </section>
    );
  }

  // Logged-in Admin Console
  return (
    <section className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 2xl:px-16 py-8 sm:py-10 lg:py-14">
      {renderProductFormModal()}

      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E4E4DF]">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-[#6B6B64]">
            Admin Panel ·{' '}
            {settings.operatingMode === 'curated_artists'
              ? 'Model 2: Invited Sellers + Admin Approval'
              : 'Model 1: Admin-Only Publishing'}
          </p>
          <h1 className="font-editorial text-3xl text-[#18181B]">
            Own &amp; Made Admin
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#52524C] bg-white border border-[#DCDCD5] rounded-md hover:text-[#18181B] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Shop</span>
          </button>
          <button
            type="button"
            onClick={() => onSetSession({ role: 'visitor' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#18181B] bg-[#EFEFEA] rounded-md hover:bg-[#E4E4DF] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-5 border-b border-[#E4E4DF]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAdminTab('curation')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              adminTab === 'curation'
                ? 'bg-[#18181B] text-white'
                : 'bg-[#EFEFEA] text-[#52524C] hover:text-[#18181B]'
            }`}
          >
            Items &amp; Approvals ({pendingProducts.length} Waiting)
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('inquiries')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              adminTab === 'inquiries'
                ? 'bg-[#18181B] text-white'
                : 'bg-[#EFEFEA] text-[#52524C] hover:text-[#18181B]'
            }`}
          >
            1:1 Orders &amp; Transfers ({inquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('creators')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              adminTab === 'creators'
                ? 'bg-[#18181B] text-white'
                : 'bg-[#EFEFEA] text-[#52524C] hover:text-[#18181B]'
            }`}
          >
            Sellers &amp; Mode
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('settings')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              adminTab === 'settings'
                ? 'bg-[#18181B] text-white'
                : 'bg-[#EFEFEA] text-[#52524C] hover:text-[#18181B]'
            }`}
          >
            Bank Settings (NPR)
          </button>
        </div>

        <button
          type="button"
          onClick={() => openCreateForm('Own & Made')}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#243B34] hover:bg-[#1B2E28] rounded-md cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Item</span>
        </button>
      </div>

      {/* Tab 1: Approvals & All Items */}
      {adminTab === 'curation' && (
        <div className="py-8 space-y-12">
          <div>
            <h2 className="font-editorial text-2xl text-[#18181B] mb-4">
              Items Waiting for Approval ({pendingProducts.length})
            </h2>
            {pendingProducts.length === 0 ? (
              <div className="p-8 bg-white border border-[#DCDCD5] rounded-md text-sm text-[#6B6B64]">
                No items waiting right now. Everything has been reviewed.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {pendingProducts.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-[#DCDCD5] rounded-md p-5 flex flex-col sm:flex-row gap-5"
                  >
                    <div className="w-full sm:w-44 aspect-[4/3] rounded overflow-hidden bg-[#EFEFEA] border border-[#E4E4DF] shrink-0">
                      <ProductVisual
                        imageUrl={item.imageUrl}
                        title={item.title}
                        artistName={item.artistName}
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <p className="text-xs text-[#6B6B64]">
                          {item.category} · Submitted by {item.artistName}
                        </p>
                        <h3 className="text-base font-medium text-[#18181B] mt-0.5">
                          {item.title}
                        </h3>
                        <p className="text-sm font-medium text-[#18181B] tabular-nums mt-1">
                          {formatNPR(item.price)} · {item.editionLabel}
                        </p>
                        <p className="text-xs text-[#52524C] mt-2 line-clamp-2">
                          {item.description}
                        </p>
                      </div>

                      <div className="space-y-2.5 pt-2">
                        <input
                          type="text"
                          value={reviewNotes[item.id] || ''}
                          onChange={(e) =>
                            setReviewNotes((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Optional note for the seller..."
                          className="w-full px-3 py-1.5 text-xs bg-[#F8F8F6] border border-[#DCDCD5] rounded"
                        />
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onReviewProduct(
                                item.id,
                                'published',
                                reviewNotes[item.id]
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#243B34] hover:bg-[#1B2E28] rounded cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve &amp; Publish</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onReviewProduct(
                                item.id,
                                'rejected',
                                reviewNotes[item.id] ||
                                  'Please upload a clearer photo or add dimensions.'
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Ask for Changes</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="font-editorial text-2xl text-[#18181B] mb-4">
              All Shop Items ({products.length})
            </h2>
            <div className="bg-white border border-[#DCDCD5] rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E4E4DF] text-xs text-[#6B6B64] bg-[#F8F8F6]">
                    <th className="py-3 px-4 font-medium">Item</th>
                    <th className="py-3 px-4 font-medium">Maker / Owner</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium">Price</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECECE7]">
                  {products.map((prod) => (
                    <tr key={prod.id} className="hover:bg-[#F8F8F6]/60">
                      <td className="py-3 px-4 font-medium text-[#18181B]">
                        {prod.title}
                      </td>
                      <td className="py-3 px-4 text-[#52524C]">
                        {prod.artistName}
                      </td>
                      <td className="py-3 px-4 text-[#52524C]">
                        {prod.category}
                      </td>
                      <td className="py-3 px-4 tabular-nums text-[#18181B]">
                        {formatNPR(prod.price)}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={prod.status}
                          onChange={(e) =>
                            onReviewProduct(
                              prod.id,
                              e.target.value as ProductStatus
                            )
                          }
                          aria-label={`Status for ${prod.title}`}
                          className="px-2 py-1 text-xs bg-[#F8F8F6] border border-[#DCDCD5] rounded"
                        >
                          <option value="published">Live in Shop</option>
                          <option value="pending">Waiting Approval</option>
                          <option value="draft">Draft</option>
                          <option value="rejected">Needs Changes</option>
                          <option value="sold">Sold</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditForm(prod)}
                          className="text-xs font-medium text-[#243B34] hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(prod.id)}
                          aria-label={`Delete ${prod.title}`}
                          className="inline-flex items-center text-xs text-[#71716A] hover:text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 1:1 Orders & Transfers */}
      {adminTab === 'inquiries' && (
        <div className="py-8 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {(['All', ...INQUIRY_STATUSES] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setInquiryFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                  inquiryFilter === status
                    ? 'bg-[#243B34] text-white'
                    : 'bg-white border border-[#DCDCD5] text-[#52524C] hover:text-[#18181B]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="space-y-6">
            {filteredInquiries.map((inq) => (
              <div
                key={inq.id}
                className="bg-white border border-[#DCDCD5] rounded-md p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#ECECE7]">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#6B6B64]">
                      <span className="font-medium text-[#18181B] tabular-nums">
                        {inq.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{inq.paymentPreference}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {new Date(inq.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <h3 className="mt-1 text-lg font-medium text-[#18181B]">
                      {inq.buyerName} ({inq.buyerEmail})
                    </h3>
                    <p className="text-xs text-[#52524C] mt-0.5">
                      {inq.buyerPhone && `${inq.buyerPhone} · `}
                      {inq.shippingAddress || 'Address not entered yet'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right mr-2">
                      <span className="block text-xs text-[#6B6B64]">
                        Total
                      </span>
                      <span className="text-base font-medium text-[#18181B] tabular-nums">
                        {formatNPR(inq.subtotal)}
                      </span>
                    </div>

                    <select
                      value={inq.status}
                      onChange={(e) =>
                        onUpdateInquiryStatus(
                          inq.id,
                          e.target.value as InquiryStatus,
                          transferRefs[inq.id]
                        )
                      }
                      aria-label={`Order status for ${inq.id}`}
                      className="px-3 py-2 text-xs font-medium bg-[#F8F8F6] border border-[#DCDCD5] rounded-md"
                    >
                      {INQUIRY_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 space-y-3">
                    <p className="text-xs uppercase tracking-[0.1em] text-[#6B6B64]">
                      Items
                    </p>
                    <ul className="space-y-2 text-xs">
                      {inq.items.map((item) => (
                        <li
                          key={item.productId}
                          className="flex justify-between gap-3 p-2.5 bg-[#F8F8F6] rounded border border-[#ECECE7]"
                        >
                          <span className="text-[#18181B]">
                            {item.title} × {item.quantity}
                          </span>
                          <span className="font-medium tabular-nums">
                            {formatNPR(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2 space-y-2">
                      <label className="block text-xs font-medium text-[#3F3F3B]">
                        Bank Transfer Note
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={
                            transferRefs[inq.id] ??
                            inq.transferReference ??
                            ''
                          }
                          onChange={(e) =>
                            setTransferRefs((prev) => ({
                              ...prev,
                              [inq.id]: e.target.value,
                            }))
                          }
                          placeholder="e.g. Nabil transfer received"
                          className="flex-1 px-3 py-1.5 text-xs bg-[#F8F8F6] border border-[#DCDCD5] rounded"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateInquiryStatus(
                              inq.id,
                              'Payment Confirmed',
                              transferRefs[inq.id] || 'Payment received'
                            )
                          }
                          className="px-3 py-1.5 text-xs font-medium text-white bg-[#243B34] rounded cursor-pointer whitespace-nowrap"
                        >
                          Mark Paid
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 flex flex-col justify-between space-y-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.1em] text-[#6B6B64] mb-2">
                        1:1 Messages
                      </p>
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {inq.messages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`p-3 rounded text-xs ${
                              msg.senderRole === 'buyer'
                                ? 'bg-[#F8F8F6] border border-[#E4E4DF]'
                                : 'bg-[#EEF2F0] border border-[#D3DDD7]'
                            }`}
                          >
                            <div className="flex justify-between text-[#6B6B64] mb-1">
                              <span className="font-medium text-[#18181B]">
                                {msg.senderName} ({msg.senderRole})
                              </span>
                              <span className="tabular-nums">
                                {new Date(msg.createdAt).toLocaleDateString(
                                  'en-US',
                                  { month: 'short', day: 'numeric' }
                                )}
                              </span>
                            </div>
                            <p className="text-[#3F3F3B] leading-relaxed">
                              {msg.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={replyDrafts[inq.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [inq.id]: e.target.value,
                          }))
                        }
                        placeholder="Write a 1:1 reply to buyer..."
                        className="flex-1 px-3 py-2 text-xs bg-[#F8F8F6] border border-[#DCDCD5] rounded-md"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleSendReply(inq.id, 'curator', 'Shop Admin')
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#18181B] hover:bg-[#243B34] rounded-md cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Sellers & Mode */}
      {adminTab === 'creators' && (
        <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 bg-white border border-[#DCDCD5] rounded-md space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-[#18181B]">
                <ShieldCheck className="w-4 h-4 text-[#243B34]" />
                <span>Shop Mode</span>
              </div>
              <p className="text-xs text-[#52524C] leading-relaxed">
                Start with invited sellers submitting items for your approval,
                or switch to Admin-Only anytime.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ operatingMode: 'curated_artists' })
                  }
                  className={`p-4 text-left rounded-md border transition-colors cursor-pointer ${
                    settings.operatingMode === 'curated_artists'
                      ? 'bg-[#EEF2F0] border-[#243B34]'
                      : 'bg-[#F8F8F6] border-[#DCDCD5]'
                  }`}
                >
                  <p className="text-xs font-medium text-[#18181B]">
                    Model 2 · Invited Sellers + Approval
                  </p>
                  <p className="mt-1 text-xs text-[#52524C]">
                    Sellers upload items; admin approves before going live.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ operatingMode: 'admin_only' })
                  }
                  className={`p-4 text-left rounded-md border transition-colors cursor-pointer ${
                    settings.operatingMode === 'admin_only'
                      ? 'bg-[#EEF2F0] border-[#243B34]'
                      : 'bg-[#F8F8F6] border-[#DCDCD5]'
                  }`}
                >
                  <p className="text-xs font-medium text-[#18181B]">
                    Model 1 · Admin-Only
                  </p>
                  <p className="mt-1 text-xs text-[#52524C]">
                    Only the shop admin can upload and publish items.
                  </p>
                </button>
              </div>
            </div>

            <div className="bg-white border border-[#DCDCD5] rounded-md divide-y divide-[#ECECE7]">
              <div className="px-5 py-4 flex items-center justify-between">
                <h3 className="text-sm font-medium text-[#18181B]">
                  Invited Sellers ({creators.length})
                </h3>
              </div>
              {creators.map((creator) => (
                <div
                  key={creator.id}
                  className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[#18181B]">
                      {creator.name} · {creator.studioName}
                    </p>
                    <p className="text-xs text-[#6B6B64]">
                      {creator.email} · Passcode: {creator.passcode}
                    </p>
                    <p className="text-xs text-[#52524C] mt-0.5">
                      {creator.specialty}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleCreatorActive(creator.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                      creator.active
                        ? 'bg-[#EEF2F0] text-[#243B34]'
                        : 'bg-[#EFEFEA] text-[#6B6B64]'
                    }`}
                  >
                    {creator.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleAddNewCreator}
              className="p-6 bg-white border border-[#DCDCD5] rounded-md space-y-4"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-[#18181B]">
                <UserCheck className="w-4 h-4 text-[#243B34]" />
                <span>Add Invited Seller</span>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={newCreatorName}
                  onChange={(e) => setNewCreatorName(e.target.value)}
                  placeholder="Bikram Thapa"
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Studio / Shelf Name
                </label>
                <input
                  type="text"
                  value={newCreatorStudio}
                  onChange={(e) => setNewCreatorStudio(e.target.value)}
                  placeholder="Patan Paper Studio"
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={newCreatorEmail}
                  onChange={(e) => setNewCreatorEmail(e.target.value)}
                  placeholder="bikram@example.com"
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  What They Sell
                </label>
                <input
                  type="text"
                  value={newCreatorSpecialty}
                  onChange={(e) => setNewCreatorSpecialty(e.target.value)}
                  placeholder="Calendars, Drawings & Used Books"
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Login Passcode
                </label>
                <input
                  type="text"
                  value={newCreatorPasscode}
                  onChange={(e) => setNewCreatorPasscode(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-xs font-medium text-white bg-[#18181B] hover:bg-[#243B34] rounded-md cursor-pointer"
              >
                Create Seller Account
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 4: Bank Transfer Settings */}
      {adminTab === 'settings' && (
        <div className="py-8 max-w-2xl space-y-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateSettings({ bankConfig: bankDraft });
              setSettingsSavedMsg('Saved! Buyers will now see these NPR bank details.');
              setTimeout(() => setSettingsSavedMsg(''), 3000);
            }}
            className="p-6 bg-white border border-[#DCDCD5] rounded-md space-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-[#18181B]">
              <Landmark className="w-4 h-4 text-[#243B34]" />
              <span>NPR Bank Transfer Account</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Bank Name
                </label>
                <input
                  type="text"
                  value={bankDraft.bankName}
                  onChange={(e) =>
                    setBankDraft((p) => ({ ...p, bankName: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Account Holder Name
                </label>
                <input
                  type="text"
                  value={bankDraft.accountHolder}
                  onChange={(e) =>
                    setBankDraft((p) => ({ ...p, accountHolder: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Account Number
                </label>
                <input
                  type="text"
                  value={bankDraft.accountNumber}
                  onChange={(e) =>
                    setBankDraft((p) => ({ ...p, accountNumber: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                  Branch / SWIFT Code
                </label>
                <input
                  type="text"
                  value={bankDraft.swiftOrRouting}
                  onChange={(e) =>
                    setBankDraft((p) => ({
                      ...p,
                      swiftOrRouting: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3F3F3B] mb-1">
                Instructions for Buyers
              </label>
              <textarea
                rows={3}
                value={bankDraft.instructions}
                onChange={(e) =>
                  setBankDraft((p) => ({ ...p, instructions: e.target.value }))
                }
                className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#DCDCD5] rounded-md"
              />
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-medium text-white bg-[#243B34] hover:bg-[#1B2E28] rounded-md cursor-pointer"
              >
                Save Bank Details
              </button>
              {settingsSavedMsg && (
                <span className="text-xs font-medium text-[#243B34]">
                  {settingsSavedMsg}
                </span>
              )}
            </div>
          </form>

          <div className="p-5 bg-[#EFEFEA] border border-[#DCDCD5] rounded-md flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#18181B]">
                Reset Sample Data
              </p>
              <p className="text-xs text-[#6B6B64]">
                Restores default sample items, inquiries, and Nepal bank
                settings.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#18181B] bg-white border border-[#DCDCD5] hover:bg-[#F8F8F6] rounded-md cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
