export type ProductCategory = 'Calendars' | 'Paintings' | 'Books' | 'Paper Goods';

export type ProductStatus = 'published' | 'pending' | 'draft' | 'rejected' | 'sold';

export interface Product {
  id: string;
  title: string;
  artistName: string;
  creatorId: string;
  category: ProductCategory;
  price: number;
  editionLabel: string;
  dimensions: string;
  medium: string;
  description: string;
  imageUrl: string;
  status: ProductStatus;
  isUniqueOriginal: boolean;
  reviewNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatorAccount {
  id: string;
  name: string;
  studioName: string;
  email: string;
  passcode: string;
  specialty: string;
  active: boolean;
}

export type InquiryStatus =
  | 'New Inquiry'
  | 'Awaiting Transfer'
  | 'Payment Confirmed'
  | 'Dispatched'
  | 'Closed';

export interface InquiryItem {
  productId: string;
  title: string;
  artistName: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface InquiryMessage {
  id: string;
  senderRole: 'buyer' | 'curator' | 'artist';
  senderName: string;
  text: string;
  createdAt: string;
}

export interface InquiryOrder {
  id: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  shippingAddress: string;
  paymentPreference: 'Bank Transfer + 1:1 Inquiry' | '1:1 Inquiry First';
  items: InquiryItem[];
  subtotal: number;
  status: InquiryStatus;
  messages: InquiryMessage[];
  transferReference?: string;
  createdAt: string;
}

export interface BankTransferConfig {
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  swiftOrRouting: string;
  paymentWindowHours: number;
  instructions: string;
}

export interface ShopSettings {
  shopName: string;
  operatingMode: 'curated_artists' | 'admin_only';
  curatorEmail: string;
  bankConfig: BankTransferConfig;
}

export interface BagItem {
  product: Product;
  quantity: number;
}

export type StudioSession =
  | { role: 'visitor' }
  | { role: 'admin'; name: string }
  | { role: 'creator'; creator: CreatorAccount };
