import { useEffect, useState } from 'react';
import {
  INITIAL_CREATORS,
  INITIAL_INQUIRIES,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/seedData';
import {
  BagItem,
  CreatorAccount,
  InquiryMessage,
  InquiryOrder,
  InquiryStatus,
  Product,
  ProductStatus,
  ShopSettings,
  StudioSession,
} from '../types';

const STORAGE_KEY = 'own_and_made_store_v2';

interface PersistedState {
  products: Product[];
  creators: CreatorAccount[];
  inquiries: InquiryOrder[];
  settings: ShopSettings;
  bag: BagItem[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.products && parsed.creators && parsed.inquiries && parsed.settings) {
        return {
          products: parsed.products,
          creators: parsed.creators,
          inquiries: parsed.inquiries,
          settings: parsed.settings,
          bag: parsed.bag ?? [],
        };
      }
    }
  } catch {
    // Fall back to default seeded store if localStorage is unavailable or malformed
  }
  return {
    products: INITIAL_PRODUCTS,
    creators: INITIAL_CREATORS,
    inquiries: INITIAL_INQUIRIES,
    settings: INITIAL_SETTINGS,
    bag: [],
  };
}

export function useShopStore() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [session, setSession] = useState<StudioSession>({ role: 'visitor' });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors safely
    }
  }, [state]);

  const addToBag = (product: Product, quantity = 1) => {
    if (product.status !== 'published') return;
    setState((prev) => {
      const existing = prev.bag.find((item) => item.product.id === product.id);
      if (existing) {
        if (product.isUniqueOriginal) {
          return prev;
        }
        return {
          ...prev,
          bag: prev.bag.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          ),
        };
      }
      return {
        ...prev,
        bag: [
          ...prev.bag,
          { product, quantity: product.isUniqueOriginal ? 1 : quantity },
        ],
      };
    });
  };

  const updateBagQuantity = (productId: string, quantity: number) => {
    setState((prev) => {
      if (quantity <= 0) {
        return {
          ...prev,
          bag: prev.bag.filter((item) => item.product.id !== productId),
        };
      }
      return {
        ...prev,
        bag: prev.bag.map((item) => {
          if (item.product.id !== productId) return item;
          return {
            ...item,
            quantity: item.product.isUniqueOriginal ? 1 : quantity,
          };
        }),
      };
    });
  };

  const removeFromBag = (productId: string) => {
    setState((prev) => ({
      ...prev,
      bag: prev.bag.filter((item) => item.product.id !== productId),
    }));
  };

  const clearBag = () => {
    setState((prev) => ({ ...prev, bag: [] }));
  };

  const submitInquiryOrder = (payload: {
    buyerName: string;
    buyerEmail: string;
    buyerPhone: string;
    shippingAddress: string;
    paymentPreference: 'Bank Transfer + 1:1 Inquiry' | '1:1 Inquiry First';
    messageText: string;
    items: BagItem[];
  }): InquiryOrder => {
    const idNumber = 1043 + state.inquiries.length;
    const referenceId = `OM-2026-${idNumber}`;
    const now = new Date().toISOString();
    const subtotal = payload.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    const newOrder: InquiryOrder = {
      id: referenceId,
      buyerName: payload.buyerName,
      buyerEmail: payload.buyerEmail,
      buyerPhone: payload.buyerPhone,
      shippingAddress: payload.shippingAddress,
      paymentPreference: payload.paymentPreference,
      items: payload.items.map((item) => ({
        productId: item.product.id,
        title: item.product.title,
        artistName: item.product.artistName,
        price: item.product.price,
        quantity: item.quantity,
        imageUrl: item.product.imageUrl,
      })),
      subtotal,
      status:
        payload.paymentPreference === 'Bank Transfer + 1:1 Inquiry'
          ? 'Awaiting Transfer'
          : 'New Inquiry',
      transferReference:
        payload.paymentPreference === 'Bank Transfer + 1:1 Inquiry'
          ? 'Waiting for bank transfer'
          : undefined,
      createdAt: now,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderRole: 'buyer',
          senderName: payload.buyerName,
          text:
            payload.messageText.trim() ||
            `Sent ${payload.paymentPreference.toLowerCase()} for ${payload.items.length} item(s).`,
          createdAt: now,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      inquiries: [newOrder, ...prev.inquiries],
      bag: [],
    }));

    return newOrder;
  };

  const addInquiryMessage = (
    inquiryId: string,
    message: Omit<InquiryMessage, 'id' | 'createdAt'>
  ) => {
    const entry: InquiryMessage = {
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((inq) =>
        inq.id === inquiryId
          ? { ...inq, messages: [...inq.messages, entry] }
          : inq
      ),
    }));
  };

  const updateInquiryStatus = (
    inquiryId: string,
    status: InquiryStatus,
    transferReference?: string
  ) => {
    setState((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((inq) =>
        inq.id === inquiryId
          ? {
              ...inq,
              status,
              transferReference:
                transferReference !== undefined
                  ? transferReference
                  : inq.transferReference,
            }
          : inq
      ),
    }));
  };

  const createProduct = (
    input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...input,
      id: `prod-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({
      ...prev,
      products: [newProduct, ...prev.products],
    }));
    return newProduct;
  };

  const updateProduct = (
    productId: string,
    updates: Partial<Omit<Product, 'id' | 'createdAt'>>
  ) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      products: prev.products.map((prod) =>
        prod.id === productId ? { ...prod, ...updates, updatedAt: now } : prod
      ),
    }));
  };

  const reviewProduct = (
    productId: string,
    status: ProductStatus,
    reviewNote?: string
  ) => {
    updateProduct(productId, { status, reviewNote });
  };

  const deleteProduct = (productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((prod) => prod.id !== productId),
      bag: prev.bag.filter((item) => item.product.id !== productId),
    }));
  };

  const addCreator = (creator: Omit<CreatorAccount, 'id'>) => {
    const newCreator: CreatorAccount = {
      ...creator,
      id: `creator-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      creators: [...prev.creators, newCreator],
    }));
  };

  const toggleCreatorActive = (creatorId: string) => {
    setState((prev) => ({
      ...prev,
      creators: prev.creators.map((c) =>
        c.id === creatorId ? { ...c, active: !c.active } : c
      ),
    }));
  };

  const updateSettings = (updates: Partial<ShopSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  };

  const resetDemoData = () => {
    const fresh: PersistedState = {
      products: INITIAL_PRODUCTS,
      creators: INITIAL_CREATORS,
      inquiries: INITIAL_INQUIRIES,
      settings: INITIAL_SETTINGS,
      bag: [],
    };
    setState(fresh);
    setSession({ role: 'visitor' });
  };

  return {
    products: state.products,
    creators: state.creators,
    inquiries: state.inquiries,
    settings: state.settings,
    bag: state.bag,
    session,
    setSession,
    addToBag,
    updateBagQuantity,
    removeFromBag,
    clearBag,
    submitInquiryOrder,
    addInquiryMessage,
    updateInquiryStatus,
    createProduct,
    updateProduct,
    reviewProduct,
    deleteProduct,
    addCreator,
    toggleCreatorActive,
    updateSettings,
    resetDemoData,
  };
}
