import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_PRIMARY_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_SOCIAL_LINKS,
  DEFAULT_WEBSITE_SETTINGS,
} from '../data/catalog';
import type {
  AppointmentSlotRecord,
  CategoryRecord,
  CertificateRecord,
  InquiryProductLine,
  ProductRecord,
  SocialLinkRecord,
  WebsiteSettingsRecord,
} from '../types/domain';

interface AppContextValue {
  currentPath: string;
  navigate: (path: string) => void;
  authReady: boolean;
  user: FirebaseUser | null;
  isAdmin: boolean;
  categories: CategoryRecord[];
  products: ProductRecord[];
  settings: WebsiteSettingsRecord;
  socialLinks: SocialLinkRecord[];
  certificates: CertificateRecord[];
  appointmentSlots: AppointmentSlotRecord[];
  dataLoading: boolean;
  refreshPublicData: () => Promise<void>;
  rfqItems: InquiryProductLine[];
  addRfqItem: (item: InquiryProductLine) => void;
  removeRfqItem: (index: number) => void;
  clearRfqItems: () => void;
  logAnalyticsEvent: (
    eventType: 'page_view' | 'product_view' | 'category_view',
    path: string,
    productSlug?: string,
    productName?: string
  ) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  const [categories, setCategories] = useState<CategoryRecord[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<ProductRecord[]>(DEFAULT_PRODUCTS);
  const [settings, setSettings] = useState<WebsiteSettingsRecord>(DEFAULT_WEBSITE_SETTINGS);
  const [socialLinks, setSocialLinks] = useState<SocialLinkRecord[]>(DEFAULT_SOCIAL_LINKS);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [appointmentSlots, setAppointmentSlots] = useState<AppointmentSlotRecord[]>([]);
  const [dataLoading, setDataLoading] = useState<boolean>(true);

  const [rfqItems, setRfqItems] = useState<InquiryProductLine[]>(() => {
    try {
      const saved = localStorage.getItem('ng_rfq_items');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, 20);
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const loggedPathsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    try {
      localStorage.setItem('ng_rfq_items', JSON.stringify(rfqItems));
    } catch {
      // ignore storage errors
    }
  }, [rfqItems]);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    if (normalized !== window.location.pathname) {
      window.history.pushState({}, '', normalized);
      setCurrentPath(normalized);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Auth readiness gate
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser && firebaseUser.emailVerified) {
        if (firebaseUser.email === ADMIN_PRIMARY_EMAIL) {
          setIsAdmin(true);
        } else {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
            setIsAdmin(adminSnap.exists());
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const refreshPublicData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [catSnap, prodSnap, settingsSnap, socialSnap, certSnap, slotsSnap] = await Promise.all([
        getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(20))),
        getDocs(query(collection(db, 'products'), limit(100))),
        getDoc(doc(db, 'websiteSettings', 'main')),
        getDocs(query(collection(db, 'socialLinks'), orderBy('sortOrder', 'asc'), limit(12))),
        getDocs(query(collection(db, 'certificates'), where('verified', '==', true), limit(50))),
        getDocs(query(collection(db, 'appointmentSlots'), limit(60))),
      ]);

      if (!catSnap.empty) {
        const list = catSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as CategoryRecord);
        setCategories(list.filter((c) => c.active !== false));
      } else {
        setCategories(DEFAULT_CATEGORIES);
      }

      if (!prodSnap.empty) {
        const list = prodSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as ProductRecord);
        setProducts(list.filter((p) => p.active !== false));
      } else {
        setProducts(DEFAULT_PRODUCTS);
      }

      if (settingsSnap.exists()) {
        setSettings({ ...DEFAULT_WEBSITE_SETTINGS, ...(settingsSnap.data() as WebsiteSettingsRecord) });
      } else {
        setSettings(DEFAULT_WEBSITE_SETTINGS);
      }

      if (!socialSnap.empty) {
        setSocialLinks(socialSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as SocialLinkRecord));
      } else {
        setSocialLinks(DEFAULT_SOCIAL_LINKS);
      }

      setCertificates(certSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as CertificateRecord));
      setAppointmentSlots(slotsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as AppointmentSlotRecord));
    } catch (error) {
      // Fallback safely to bundled defaults if offline or rules reject empty query
      console.warn('Public catalog sync fallback:', error);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  const addRfqItem = useCallback((item: InquiryProductLine) => {
    setRfqItems((prev) => {
      const existsIdx = prev.findIndex(
        (p) => p.productSlug === item.productSlug && p.grade === item.grade
      );
      if (existsIdx >= 0) {
        const updated = [...prev];
        updated[existsIdx] = item;
        return updated;
      }
      if (prev.length >= 20) return prev;
      return [...prev, item];
    });
  }, []);

  const removeRfqItem = useCallback((index: number) => {
    setRfqItems((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const clearRfqItems = useCallback(() => {
    setRfqItems([]);
  }, []);

  const logAnalyticsEvent = useCallback(
    (
      eventType: 'page_view' | 'product_view' | 'category_view',
      path: string,
      productSlug?: string,
      productName?: string
    ) => {
      const key = `${eventType}:${path}`;
      if (loggedPathsRef.current.has(key)) return;
      loggedPathsRef.current.add(key);

      const id = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const payload: Record<string, unknown> = {
        eventType,
        path: path.slice(0, 200),
        createdAt: serverTimestamp(),
      };
      if (productSlug) payload.productSlug = productSlug.slice(0, 100);
      if (productName) payload.productName = productName.slice(0, 160);

      setDoc(doc(db, 'analytics', id), payload).catch((err) => {
        // Non-blocking telemetry failure does not crash user browsing
        if (err?.message?.includes('Missing or insufficient permissions')) {
          try {
            handleFirestoreError(err, OperationType.CREATE, `analytics/${id}`);
          } catch {
            // logged
          }
        }
      });
    },
    []
  );

  const value = useMemo<AppContextValue>(
    () => ({
      currentPath,
      navigate,
      authReady,
      user,
      isAdmin,
      categories,
      products,
      settings,
      socialLinks,
      certificates,
      appointmentSlots,
      dataLoading,
      refreshPublicData,
      rfqItems,
      addRfqItem,
      removeRfqItem,
      clearRfqItems,
      logAnalyticsEvent,
    }),
    [
      currentPath,
      navigate,
      authReady,
      user,
      isAdmin,
      categories,
      products,
      settings,
      socialLinks,
      certificates,
      appointmentSlots,
      dataLoading,
      refreshPublicData,
      rfqItems,
      addRfqItem,
      removeRfqItem,
      clearRfqItems,
      logAnalyticsEvent,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
