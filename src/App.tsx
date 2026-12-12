/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CollectionSection } from './components/CollectionSection';
import { EthosSection } from './components/EthosSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InquiryBagDrawer } from './components/InquiryBagDrawer';
import { InquiryTrackerModal } from './components/InquiryTrackerModal';
import { LegalDocType, LegalDocumentModal } from './components/LegalDocumentModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { StudioPortal } from './components/StudioPortal';
import { useShopStore } from './hooks/useShopStore';
import { Product, ProductCategory } from './types';

export default function App() {
  const store = useShopStore();
  const [activeView, setActiveView] = useState<'storefront' | 'studio'>(
    'storefront'
  );
  const [selectedCategory, setSelectedCategory] = useState<
    ProductCategory | 'All'
  >('All');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [trackerReference, setTrackerReference] = useState('');
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocType | null>(
    null
  );

  const bagCount = store.bag.reduce((sum, item) => sum + item.quantity, 0);

  const handleNavigateStorefront = (category?: ProductCategory | 'All') => {
    setActiveView('storefront');
    if (category) {
      setSelectedCategory(category);
      setTimeout(() => {
        const el = document.getElementById('collection');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleQuickAdd = (product: Product) => {
    store.addToBag(product, 1);
    setBagOpen(true);
  };

  const handleDirectInquire = (product: Product) => {
    store.addToBag(product, 1);
    setActiveProduct(null);
    setBagOpen(true);
  };

  const handleOpenTracker = (referenceId = '') => {
    setTrackerReference(referenceId);
    setTrackerOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#18181B]">
      <Header
        bagCount={bagCount}
        activeView={activeView}
        onNavigateStorefront={handleNavigateStorefront}
        onOpenStudio={() => {
          setActiveView('studio');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenBag={() => setBagOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'storefront' ? (
          <>
            <Hero
              onExplore={() => handleNavigateStorefront('All')}
              onOpenLookup={() => handleOpenTracker()}
            />
            <CollectionSection
              products={store.products}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onSelectProduct={setActiveProduct}
              onQuickAdd={handleQuickAdd}
            />
            <EthosSection
              onOpenStudio={() => {
                setActiveView('studio');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenLookup={() => handleOpenTracker()}
            />
          </>
        ) : (
          <StudioPortal
            products={store.products}
            creators={store.creators}
            inquiries={store.inquiries}
            settings={store.settings}
            session={store.session}
            onSetSession={store.setSession}
            onBackToStorefront={() => handleNavigateStorefront()}
            onCreateProduct={store.createProduct}
            onUpdateProduct={store.updateProduct}
            onReviewProduct={store.reviewProduct}
            onDeleteProduct={store.deleteProduct}
            onAddCreator={store.addCreator}
            onToggleCreatorActive={store.toggleCreatorActive}
            onUpdateInquiryStatus={store.updateInquiryStatus}
            onAddInquiryMessage={store.addInquiryMessage}
            onUpdateSettings={store.updateSettings}
            onResetDemoData={store.resetDemoData}
          />
        )}
      </main>

      <Footer
        onNavigateStorefront={handleNavigateStorefront}
        onOpenStudio={() => {
          setActiveView('studio');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenLookup={() => handleOpenTracker()}
        onOpenLegal={(doc) => setActiveLegalDoc(doc)}
      />

      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToBag={(product) => {
          store.addToBag(product, 1);
          setBagOpen(true);
        }}
        onDirectInquire={handleDirectInquire}
      />

      <InquiryBagDrawer
        isOpen={bagOpen}
        items={store.bag}
        bankConfig={store.settings.bankConfig}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={store.updateBagQuantity}
        onRemoveItem={store.removeFromBag}
        onSubmitOrder={store.submitInquiryOrder}
        onOpenTracker={(refId) => handleOpenTracker(refId)}
      />

      <InquiryTrackerModal
        isOpen={trackerOpen}
        initialReference={trackerReference}
        inquiries={store.inquiries}
        bankConfig={store.settings.bankConfig}
        onClose={() => setTrackerOpen(false)}
        onSendMessage={store.addInquiryMessage}
      />

      <LegalDocumentModal
        activeDoc={activeLegalDoc}
        curatorEmail={store.settings.curatorEmail}
        onSwitchDoc={setActiveLegalDoc}
        onClose={() => setActiveLegalDoc(null)}
      />
    </div>
  );
}
