/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { Suspense, lazy, useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingContact } from './components/FloatingContact';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AppProvider, useApp } from './context/AppContext';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ProductsCatalogPage = lazy(() =>
  import('./pages/ProductsCatalogPage').then((m) => ({ default: m.ProductsCatalogPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const ExportSolutionsPage = lazy(() =>
  import('./pages/ExportSolutionsPage').then((m) => ({ default: m.ExportSolutionsPage }))
);
const QualityAssurancePage = lazy(() =>
  import('./pages/QualityAssurancePage').then((m) => ({ default: m.QualityAssurancePage }))
);
const GlobalMarketsPage = lazy(() =>
  import('./pages/GlobalMarketsPage').then((m) => ({ default: m.GlobalMarketsPage }))
);
const BookAppointmentPage = lazy(() =>
  import('./pages/BookAppointmentPage').then((m) => ({ default: m.BookAppointmentPage }))
);
const RequestQuotationPage = lazy(() =>
  import('./pages/RequestQuotationPage').then((m) => ({ default: m.RequestQuotationPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.TermsPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.NotFoundPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

interface RouteMeta {
  title: string;
  description: string;
}

function getRouteMeta(path: string, categoryName?: string, productName?: string): RouteMeta {
  if (path === '/') {
    return {
      title: 'Nation Group – Fast Target Co. | Himalayan Salt Exporters from Pakistan',
      description:
        'International B2B supplier and container-based exporter of premium Pakistani Himalayan pink salt, edible salt, industrial blocks, livestock licks, bath salts, and salt lamps.',
    };
  }
  if (path === '/about') {
    return {
      title: 'About Our Company | Nation Group – Fast Target Co.',
      description:
        'Learn about Nation Group – Fast Target Co., our mission, quality commitment, Pakistani Salt Range sourcing, and full-container international export operations.',
    };
  }
  if (path === '/products') {
    return {
      title: 'Salt Product Catalogue | Nation Group – Fast Target Co.',
      description:
        'Explore our 7 Himalayan salt categories including Pink Salt, Edible, Industrial, Animal & Livestock, Decorative, Bath & Spa, and Custom Salt Products.',
    };
  }
  if (path.startsWith('/products/') && categoryName) {
    return {
      title: `${categoryName} | Nation Group – Fast Target Co.`,
      description: `Wholesale & container-based export supply of Pakistani ${categoryName} with custom packaging and international shipping.`,
    };
  }
  if (path.startsWith('/product/') && productName) {
    return {
      title: `${productName} | Nation Group – Fast Target Co.`,
      description: `Export specifications, particle size, packaging options, and interactive 3D inspection for ${productName} from Pakistan.`,
    };
  }
  if (path === '/export-solutions') {
    return {
      title: 'Global Salt Export Solutions | Nation Group – Fast Target Co.',
      description:
        'Minimum order quantity 1 full shipping container (20FT & 40FT FCL), private labeling, FOB/CIF/CFR shipping, and export documentation from Pakistan.',
    };
  }
  if (path === '/quality-assurance') {
    return {
      title: 'Quality Assurance & Certificates | Nation Group – Fast Target Co.',
      description:
        'Our quality control workflow from Salt Range sourcing to moisture-barrier packaging and verified export certificates.',
    };
  }
  if (path === '/global-markets') {
    return {
      title: 'Global Target Markets | Nation Group – Fast Target Co.',
      description:
        'Containerized Pakistani Himalayan salt export corridors serving North America, Europe, GCC Middle East, and Asia-Pacific.',
    };
  }
  if (path === '/book-appointment') {
    return {
      title: 'Book an Appointment | Nation Group – Fast Target Co.',
      description:
        'Schedule an online, WhatsApp, phone, or in-person B2B salt import consultation with Nation Group – Fast Target Co.',
    };
  }
  if (path === '/request-quotation') {
    return {
      title: 'Request Export Quotation (RFQ) | Nation Group – Fast Target Co.',
      description:
        'Submit a multi-product container RFQ with destination port, packaging preference, and specification attachments.',
    };
  }
  if (path === '/contact') {
    return {
      title: 'Contact Export Desk | Nation Group – Fast Target Co.',
      description:
        'Contact Nation Group – Fast Target Co. via email or WhatsApp for wholesale Pakistani salt inquiries.',
    };
  }
  if (path === '/admin') {
    return {
      title: 'Admin Console | Nation Group – Fast Target Co.',
      description: 'Authorized export operations and website administration.',
    };
  }
  return {
    title: 'Nation Group – Fast Target Co. | Himalayan Salt Exporters',
    description:
      'Premium Pakistani Himalayan salt exports, wholesale supply, and container logistics.',
  };
}

const PageLoader: React.FC = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center space-y-3">
    <div className="w-8 h-8 rounded-full border-2 border-[#D6CEC2] border-t-[#171717] animate-spin" />
    <p className="font-mono text-xs text-[#292929]/75">Loading export module...</p>
  </div>
);

const AppShell: React.FC = () => {
  const { currentPath, categories, products } = useApp();

  const cleanPath =
    currentPath.length > 1 && currentPath.endsWith('/')
      ? currentPath.slice(0, -1)
      : currentPath || '/';

  const categoryMatch = cleanPath.startsWith('/products/')
    ? cleanPath.slice('/products/'.length)
    : null;
  const matchedCategory = categoryMatch
    ? categories.find((c) => c.slug === categoryMatch)
    : undefined;

  const productMatch = cleanPath.startsWith('/product/')
    ? cleanPath.slice('/product/'.length)
    : null;
  const matchedProduct = productMatch
    ? products.find((p) => p.slug === productMatch)
    : undefined;

  useEffect(() => {
    const meta = getRouteMeta(cleanPath, matchedCategory?.name, matchedProduct?.name);
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) {
      descTag.setAttribute('content', meta.description);
    }
    const ogTitleTag = document.querySelector('meta[property="og:title"]');
    if (ogTitleTag) {
      ogTitleTag.setAttribute('content', meta.title);
    }
    const ogDescTag = document.querySelector('meta[property="og:description"]');
    if (ogDescTag) {
      ogDescTag.setAttribute('content', meta.description);
    }
  }, [cleanPath, matchedCategory?.name, matchedProduct?.name]);

  const renderPage = () => {
    if (cleanPath === '/') return <HomePage />;
    if (cleanPath === '/about') return <AboutPage />;
    if (cleanPath === '/products') return <ProductsCatalogPage />;
    if (categoryMatch) {
      if (matchedCategory || categoryMatch === 'custom-salt-products') {
        return <ProductsCatalogPage categorySlug={categoryMatch} />;
      }
      return <NotFoundPage />;
    }
    if (productMatch) {
      return <ProductDetailPage slug={productMatch} />;
    }
    if (cleanPath === '/export-solutions') return <ExportSolutionsPage />;
    if (cleanPath === '/quality-assurance') return <QualityAssurancePage />;
    if (cleanPath === '/global-markets') return <GlobalMarketsPage />;
    if (cleanPath === '/book-appointment') return <BookAppointmentPage />;
    if (cleanPath === '/request-quotation') return <RequestQuotationPage />;
    if (cleanPath === '/contact') return <ContactPage />;
    if (cleanPath === '/privacy-policy') return <PrivacyPolicyPage />;
    if (cleanPath === '/terms-and-conditions') return <TermsPage />;
    if (cleanPath === '/admin') return <AdminDashboardPage />;
    return <NotFoundPage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F2] text-[#171717]">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={cleanPath}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <Suspense fallback={<PageLoader />}>{renderPage()}</Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <FloatingContact />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <AppShell />
        </AppProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
