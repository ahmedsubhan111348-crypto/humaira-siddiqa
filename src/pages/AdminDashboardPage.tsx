import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Check,
  Database,
  Download,
  FileCheck2,
  FileText,
  Globe,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutAccount,
} from '../lib/firebase';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_SOCIAL_LINKS,
  DEFAULT_WEBSITE_SETTINGS,
  IMAGES,
} from '../data/catalog';
import { clampString, sanitizeSlug } from '../lib/validation';
import type {
  AnalyticsEventRecord,
  AppointmentRecord,
  AppointmentSlotRecord,
  AppointmentStatus,
  CategoryRecord,
  CertificateRecord,
  InquiryRecord,
  InquiryStatus,
  ModelType,
  ProductRecord,
  SocialLinkRecord,
  WebsiteSettingsRecord,
} from '../types/domain';

type AdminTab = 'analytics' | 'products' | 'inquiries' | 'appointments' | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const {
    authReady,
    user,
    isAdmin,
    categories,
    products,
    settings,
    socialLinks,
    appointmentSlots,
    refreshPublicData,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [authError, setAuthError] = useState('');
  const [statusBanner, setStatusBanner] = useState('');
  const [loadingAdminData, setLoadingAdminData] = useState(false);

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [allCertificates, setAllCertificates] = useState<CertificateRecord[]>([]);
  const [analyticsEvents, setAnalyticsEvents] = useState<AnalyticsEventRecord[]>([]);

  // Filters
  const [inqFilter, setInqFilter] = useState<'all' | InquiryStatus>('all');
  const [aptFilter, setAptFilter] = useState<'all' | AppointmentStatus>('all');
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryRecord | null>(null);
  const [inqNotesDraft, setInqNotesDraft] = useState('');
  const [inqStatusDraft, setInqStatusDraft] = useState<InquiryStatus>('pending');

  const [selectedApt, setSelectedApt] = useState<AppointmentRecord | null>(null);
  const [aptStatusDraft, setAptStatusDraft] = useState<AppointmentStatus>('pending');
  const [aptNotesDraft, setAptNotesDraft] = useState('');
  const [aptReschedDate, setAptReschedDate] = useState('');
  const [aptReschedTime, setAptReschedTime] = useState('');

  // Slot Manager
  const [slotDate, setSlotDate] = useState(() => new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [slotTimesText, setSlotTimesText] = useState('09:00 UTC, 11:00 UTC, 13:00 UTC, 15:00 UTC');
  const [slotAvailable, setSlotAvailable] = useState(true);

  // Product Editor State
  const [editingProduct, setEditingProduct] = useState<ProductRecord | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodSlug, setProdSlug] = useState('');
  const [prodCategory, setProdCategory] = useState(categories[0]?.slug || 'himalayan-pink-salt');
  const [prodShortDesc, setProdShortDesc] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodOrigin, setProdOrigin] = useState('Salt Range (Khewra / Punjab Region), Pakistan');
  const [prodGradesText, setProdGradesText] = useState('Food Grade Export, Commercial Bulk Grade');
  const [prodParticleSize, setProdParticleSize] = useState('2 mm – 5 mm');
  const [prodColorVar, setProdColorVar] = useState('Light Pink, Rose, Natural Translucent');
  const [prodPurity, setProdPurity] = useState('Natural mineral composition; batch COA supplied upon verification.');
  const [prodMoisture, setProdMoisture] = useState('Controlled low-moisture export standard');
  const [prodPackText, setProdPackText] = useState('25kg PP Woven Bag with PE Liner, 1,000kg Jumbo FIBC Bag');
  const [prodWeightsText, setProdWeightsText] = useState('1kg, 25kg, 50kg, 1,000kg');
  const [prodPrivateLabel, setProdPrivateLabel] = useState('Available on full-container orders.');
  const [prodExportPack, setProdExportPack] = useState('Moisture-barrier inner liners, palletized and shrink-wrapped.');
  const [prodStorage, setProdStorage] = useState('Store in a cool, dry, ventilated warehouse.');
  const [prodAppsText, setProdAppsText] = useState('Food Processing, Wholesale Retail, Private Label');
  const [prodMoq, setProdMoq] = useState('1 Full Shipping Container (20FT or 40FT FCL)');
  const [prodShippingText, setProdShippingText] = useState('FOB Karachi / Port Qasim, CIF Destination Port, CFR Destination Port');
  const [prodModelType, setProdModelType] = useState<ModelType>('crystal-jar');
  const [prodModelUrl, setProdModelUrl] = useState('');
  const [prodImagesText, setProdImagesText] = useState<string>(IMAGES.pinkCrystals);
  const [prodFeatured, setProdFeatured] = useState(false);

  // Category Editor
  const [catSlug, setCatSlug] = useState('');
  const [catName, setCatName] = useState('');
  const [catSubtitle, setCatSubtitle] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catOrder, setCatOrder] = useState(1);

  // Website & Social Settings
  const [siteForm, setSiteForm] = useState<WebsiteSettingsRecord>(settings);
  const [socialDrafts, setSocialDrafts] = useState<SocialLinkRecord[]>(socialLinks);

  // Certificate Upload
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certType, setCertType] = useState('Laboratory COA / Quality Report');
  const [certNumber, setCertNumber] = useState('');
  const [certIssuedDate, setCertIssuedDate] = useState('');
  const [certPdfUrl, setCertPdfUrl] = useState('');
  const [certNotes, setCertNotes] = useState('');

  useEffect(() => {
    setSiteForm(settings);
  }, [settings]);

  useEffect(() => {
    setSocialDrafts(socialLinks);
  }, [socialLinks]);

  const loadAdminCollections = useCallback(async () => {
    if (!authReady || !user || !isAdmin) return;
    setLoadingAdminData(true);
    try {
      const [inqSnap, aptSnap, certSnap, analyticsSnap] = await Promise.all([
        getDocs(query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(150))),
        getDocs(query(collection(db, 'appointments'), orderBy('createdAt', 'desc'), limit(150))),
        getDocs(query(collection(db, 'certificates'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'analytics'), orderBy('createdAt', 'desc'), limit(250))),
      ]);

      setInquiries(inqSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as InquiryRecord));
      setAppointments(aptSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as AppointmentRecord));
      setAllCertificates(certSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as CertificateRecord));
      setAnalyticsEvents(analyticsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as AnalyticsEventRecord));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admin-collections');
    } finally {
      setLoadingAdminData(false);
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (authReady && user && isAdmin) {
      loadAdminCollections();
    }
  }, [authReady, user, isAdmin, loadAdminCollections]);

  const notify = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(''), 4000);
  };

  // --- Sync Default Catalogue into Firestore ---
  const handleSyncDefaultsToFirestore = async () => {
    if (!isAdmin) return;
    setLoadingAdminData(true);
    try {
      const batch = writeBatch(db);
      for (const cat of DEFAULT_CATEGORIES) {
        batch.set(doc(db, 'categories', cat.slug), {
          slug: cat.slug,
          name: cat.name,
          subtitle: cat.subtitle || '',
          description: cat.description,
          heroImage: cat.heroImage || IMAGES.pinkCrystals,
          sortOrder: cat.sortOrder,
          active: true,
          updatedAt: serverTimestamp(),
        });
      }
      for (const link of DEFAULT_SOCIAL_LINKS) {
        batch.set(doc(db, 'socialLinks', link.id), {
          platform: link.platform,
          label: link.label,
          url: link.url,
          active: link.active,
          sortOrder: link.sortOrder,
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'websiteSettings', 'main'), {
        ...DEFAULT_WEBSITE_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      const existingProdsSnap = await getDocs(query(collection(db, 'products'), limit(150)));
      const existingIds = new Set(existingProdsSnap.docs.map((d) => d.id));

      // Products batched in chunks of 20
      for (let i = 0; i < DEFAULT_PRODUCTS.length; i += 20) {
        const pBatch = writeBatch(db);
        const slice = DEFAULT_PRODUCTS.slice(i, i + 20);
        for (const p of slice) {
          const baseFields = {
            slug: p.slug,
            name: p.name,
            categorySlug: p.categorySlug,
            shortDescription: p.shortDescription,
            description: p.description,
            origin: p.origin,
            grades: p.grades,
            particleSize: p.particleSize,
            colorVariations: p.colorVariations,
            puritySpec: p.puritySpec,
            moistureSpec: p.moistureSpec,
            packagingOptions: p.packagingOptions,
            availableWeights: p.availableWeights,
            privateLabeling: p.privateLabeling,
            exportPackaging: p.exportPackaging,
            storageInstructions: p.storageInstructions,
            applications: p.applications,
            moq: p.moq,
            shippingOptions: p.shippingOptions,
            modelType: p.modelType,
            galleryImages: p.galleryImages,
            featured: p.featured,
            active: true,
            updatedAt: serverTimestamp(),
          };
          const prodRef = doc(db, 'products', p.slug);
          if (existingIds.has(p.slug)) {
            pBatch.update(prodRef, baseFields);
          } else {
            pBatch.set(prodRef, {
              ...baseFields,
              createdAt: serverTimestamp(),
            });
          }
        }
        await pBatch.commit();
      }

      await refreshPublicData();
      notify('Default catalogue, categories, social links, and settings synced to Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'catalog-sync');
    } finally {
      setLoadingAdminData(false);
    }
  };

  // --- Product CRUD ---
  const populateProductForm = (p: ProductRecord) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdSlug(p.slug);
    setProdCategory(p.categorySlug);
    setProdShortDesc(p.shortDescription);
    setProdDesc(p.description);
    setProdOrigin(p.origin);
    setProdGradesText(p.grades.join(', '));
    setProdParticleSize(p.particleSize);
    setProdColorVar(p.colorVariations);
    setProdPurity(p.puritySpec);
    setProdMoisture(p.moistureSpec);
    setProdPackText(p.packagingOptions.join(', '));
    setProdWeightsText(p.availableWeights.join(', '));
    setProdPrivateLabel(p.privateLabeling);
    setProdExportPack(p.exportPackaging);
    setProdStorage(p.storageInstructions);
    setProdAppsText(p.applications.join(', '));
    setProdMoq(p.moq);
    setProdShippingText(p.shippingOptions.join(', '));
    setProdModelType(p.modelType);
    setProdModelUrl(p.modelUrl || '');
    setProdImagesText(p.galleryImages.join('\n'));
    setProdFeatured(p.featured);
  };

  const resetProductForm = () => {
    setEditingProduct(null);
    setProdName('');
    setProdSlug('');
    setProdShortDesc('');
    setProdDesc('');
    setProdModelUrl('');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = sanitizeSlug(prodSlug || prodName);
    if (!slug || prodName.trim().length < 2) return;

    const splitList = (raw: string, maxItems: number, maxLen: number) =>
      raw
        .split(',')
        .map((s) => clampString(s, maxLen))
        .filter(Boolean)
        .slice(0, maxItems);

    const gallery = prodImagesText
      .split(/\n|,/)
      .map((s) => clampString(s, 600))
      .filter(Boolean)
      .slice(0, 12);

    const payload: Record<string, unknown> = {
      slug,
      name: clampString(prodName, 160),
      categorySlug: prodCategory,
      shortDescription: clampString(prodShortDesc || prodName, 400),
      description: clampString(prodDesc || prodShortDesc || prodName, 4000),
      origin: clampString(prodOrigin, 200),
      grades: splitList(prodGradesText, 20, 100),
      particleSize: clampString(prodParticleSize, 200),
      colorVariations: clampString(prodColorVar, 300),
      puritySpec: clampString(prodPurity, 500),
      moistureSpec: clampString(prodMoisture, 200),
      packagingOptions: splitList(prodPackText, 20, 140),
      availableWeights: splitList(prodWeightsText, 20, 80),
      privateLabeling: clampString(prodPrivateLabel, 500),
      exportPackaging: clampString(prodExportPack, 600),
      storageInstructions: clampString(prodStorage, 500),
      applications: splitList(prodAppsText, 20, 120),
      moq: clampString(prodMoq, 200),
      shippingOptions: splitList(prodShippingText, 10, 140),
      modelType: prodModelType,
      galleryImages: gallery.length > 0 ? gallery : [IMAGES.pinkCrystals],
      featured: prodFeatured,
      active: true,
      updatedAt: serverTimestamp(),
    };
    if (prodModelUrl.trim()) payload.modelUrl = clampString(prodModelUrl, 600);

    try {
      if (editingProduct) {
        const targetRef = doc(db, 'products', editingProduct.id);
        const existingSnap = await getDoc(targetRef);
        if (existingSnap.exists()) {
          await updateDoc(targetRef, payload);
        } else {
          await setDoc(doc(db, 'products', slug), {
            ...payload,
            createdAt: serverTimestamp(),
          });
        }
        notify(`Updated product: ${prodName}`);
      } else {
        await setDoc(doc(db, 'products', slug), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        notify(`Added product: ${prodName}`);
      }
      resetProductForm();
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${slug}`);
    }
  };

  const handleDeleteProduct = async (product: ProductRecord) => {
    try {
      await deleteDoc(doc(db, 'products', product.id));
      await refreshPublicData();
      notify(`Removed product: ${product.name}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${product.id}`);
    }
  };

  const handleUploadProductPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await new Promise<string>((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || '').split(',')[1] || '');
      r.readAsDataURL(file);
    });
    const resp = await fetch('/api/files/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ purpose: 'rfq', mimeType: file.type, dataBase64: base64 }),
    });
    if (resp.ok) {
      const data = (await resp.json()) as { url: string };
      setProdImagesText((prev) => (prev.trim() ? `${prev.trim()}\n${data.url}` : data.url));
      notify('Product image uploaded and added to gallery list.');
    }
  };

  // --- Category Save ---
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = sanitizeSlug(catSlug || catName);
    if (!slug || catName.trim().length < 2) return;
    try {
      await setDoc(doc(db, 'categories', slug), {
        slug,
        name: clampString(catName, 120),
        subtitle: clampString(catSubtitle, 200),
        description: clampString(catDesc, 2000),
        heroImage: IMAGES.pinkCrystals,
        sortOrder: Number(catOrder) || 1,
        active: true,
        updatedAt: serverTimestamp(),
      });
      setCatSlug('');
      setCatName('');
      setCatSubtitle('');
      setCatDesc('');
      await refreshPublicData();
      notify(`Saved category: ${catName}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${slug}`);
    }
  };

  // --- Inquiry Update & CSV Export ---
  const handleUpdateInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInquiry?.id) return;
    try {
      await updateDoc(doc(db, 'inquiries', selectedInquiry.id), {
        status: inqStatusDraft,
        internalNotes: clampString(inqNotesDraft, 3000),
        updatedAt: serverTimestamp(),
      });
      await loadAdminCollections();
      notify(`Updated inquiry ${selectedInquiry.inquiryRef}`);
      setSelectedInquiry(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `inquiries/${selectedInquiry.id}`);
    }
  };

  const handleExportInquiriesCsv = () => {
    const headers = ['InquiryRef', 'Company', 'ContactName', 'Email', 'WhatsApp', 'Country', 'Port', 'Container', 'Quantity', 'Status'];
    const rows = inquiries.map((inq) => [
      inq.inquiryRef,
      inq.companyName,
      inq.fullName,
      inq.businessEmail,
      inq.whatsappNumber,
      inq.country,
      inq.destinationPort,
      inq.containerType,
      inq.estimatedQuantity,
      inq.status,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nation-group-inquiries-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- Appointment Actions & Slot Management ---
  const handleUpdateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApt?.id) return;
    try {
      const updatePayload: Record<string, unknown> = {
        status: aptStatusDraft,
        adminNotes: clampString(aptNotesDraft, 2000),
        updatedAt: serverTimestamp(),
      };
      if (aptStatusDraft === 'rescheduled') {
        updatePayload.rescheduledDate = clampString(aptReschedDate, 20);
        updatePayload.rescheduledTime = clampString(aptReschedTime, 40);
      }
      await updateDoc(doc(db, 'appointments', selectedApt.id), updatePayload);
      await loadAdminCollections();
      notify(`Updated booking ${selectedApt.bookingRef} (${aptStatusDraft})`);
      setSelectedApt(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `appointments/${selectedApt.id}`);
    }
  };

  const handleSaveSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotDate) return;
    const slots = slotTimesText
      .split(',')
      .map((s) => clampString(s, 40))
      .filter(Boolean)
      .slice(0, 24);
    try {
      await setDoc(doc(db, 'appointmentSlots', slotDate), {
        date: slotDate,
        timeSlots: slots,
        available: slotAvailable,
        updatedAt: serverTimestamp(),
      });
      await refreshPublicData();
      notify(`Saved appointment availability for ${slotDate}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `appointmentSlots/${slotDate}`);
    }
  };

  // --- Website Settings, Social Links & Verified Certificates ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'websiteSettings', 'main'), {
        ...siteForm,
        updatedAt: serverTimestamp(),
      });
      await refreshPublicData();
      notify('Website content and company details updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'websiteSettings/main');
    }
  };

  const handleSaveSocialLinks = async () => {
    try {
      const batch = writeBatch(db);
      for (const s of socialDrafts) {
        batch.set(doc(db, 'socialLinks', s.id), {
          platform: s.platform,
          label: clampString(s.label, 60),
          url: clampString(s.url, 500),
          active: s.active,
          sortOrder: s.sortOrder,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await refreshPublicData();
      notify('Social media links updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'socialLinks');
    }
  };

  const handleUploadCertificatePdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser) return;
    const token = await auth.currentUser.getIdToken();
    const base64 = await new Promise<string>((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || '').split(',')[1] || '');
      r.readAsDataURL(file);
    });
    const resp = await fetch('/api/files/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ purpose: 'certificate', mimeType: file.type, dataBase64: base64 }),
    });
    if (resp.ok) {
      const data = (await resp.json()) as { url: string };
      setCertPdfUrl(data.url);
      notify('Certificate PDF uploaded safely. Complete fields below to publish.');
    } else {
      notify('Certificate upload rejected. Ensure PDF/Image is under 4 MB.');
    }
  };

  const handleCreateCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTitle.trim() || !certIssuer.trim() || !certPdfUrl.trim()) return;
    const id = `cert_${Date.now()}`;
    try {
      await setDoc(doc(db, 'certificates', id), {
        title: clampString(certTitle, 180),
        issuer: clampString(certIssuer, 180),
        documentType: clampString(certType, 100),
        certificateNumber: clampString(certNumber, 100),
        issuedDate: clampString(certIssuedDate, 30),
        verified: true,
        pdfUrl: clampString(certPdfUrl, 600),
        notes: clampString(certNotes, 1000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCertTitle('');
      setCertIssuer('');
      setCertNumber('');
      setCertIssuedDate('');
      setCertPdfUrl('');
      setCertNotes('');
      await Promise.all([loadAdminCollections(), refreshPublicData()]);
      notify('Verified certificate published to Quality Assurance page.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `certificates/${id}`);
    }
  };

  const handleDeleteCertificate = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'certificates', id));
      await Promise.all([loadAdminCollections(), refreshPublicData()]);
      notify('Certificate removed.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `certificates/${id}`);
    }
  };

  // --- Analytics Derived Stats ---
  const analyticsStats = useMemo(() => {
    const productCounts = new Map<string, number>();
    analyticsEvents.forEach((ev) => {
      if (ev.eventType === 'product_view' && ev.productName) {
        productCounts.set(ev.productName, (productCounts.get(ev.productName) || 0) + 1);
      }
    });
    inquiries.forEach((inq) => {
      inq.products?.forEach((p) => {
        productCounts.set(p.productName, (productCounts.get(p.productName) || 0) + 1);
      });
    });

    const popularProducts = Array.from(productCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const statusCounts = inquiries.reduce<Record<string, number>>((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {});

    return {
      popularProducts,
      statusCounts,
      pageViewsCount: analyticsEvents.filter((e) => e.eventType === 'page_view').length,
      confirmedCount: statusCounts.confirmed || 0,
      quotedCount: statusCounts.quoted || 0,
    };
  }, [analyticsEvents, inquiries]);

  // --- Auth Gates ---
  if (!authReady) {
    return (
      <div className="max-w-[920px] mx-auto px-4 py-24 text-center text-sm text-[#292929]">
        Verifying administrator session...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-[540px] mx-auto px-4 py-20">
        <div className="bg-white border border-[#D6CEC2] rounded-xl p-8 sm:p-10 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#292929]/75">
            <ShieldCheck className="w-4 h-4 text-[#D9A0A0]" />
            <span>Role-Based Access Control</span>
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#171717]">
              Nation Group Admin Console
            </h1>
            <p className="text-sm text-[#292929]/85 leading-relaxed">
              Sign in with your authorized Google Workspace / company administrator account to manage salt products, export inquiries, appointments, verified certificates, and website settings.
            </p>
          </div>

          {user && !isAdmin && (
            <div className="p-4 bg-[#D9A0A0]/20 border border-[#D9A0A0] rounded-lg text-xs text-[#171717] space-y-2">
              <p className="font-semibold">Access Denied for {user.email}</p>
              <p>This account is not listed in the authorized company administrator registry.</p>
              <button
                type="button"
                onClick={() => signOutAccount()}
                className="underline font-semibold cursor-pointer"
              >
                Sign out and switch account
              </button>
            </div>
          )}

          {authError && (
            <div className="p-3 bg-[#D9A0A0]/20 border border-[#D9A0A0] rounded-md text-xs text-[#171717]">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={async () => {
              setAuthError('');
              try {
                await signInWithGoogle();
              } catch (err) {
                setAuthError(err instanceof Error ? err.message : 'Google Sign-In cancelled or blocked.');
              }
            }}
            className="w-full py-3.5 px-5 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md hover:bg-[#292929] transition-colors cursor-pointer"
          >
            Sign In with Authorized Google Account
          </button>
        </div>
      </div>
    );
  }

  const filteredInquiries =
    inqFilter === 'all' ? inquiries : inquiries.filter((i) => i.status === inqFilter);
  const filteredAppointments =
    aptFilter === 'all' ? appointments : appointments.filter((a) => a.status === aptFilter);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-10 space-y-8">
      {/* Top Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#D6CEC2]">
        <div>
          <p className="text-xs font-mono text-[#292929]/70">
            Authorized Console · {user.email}
          </p>
          <h1 className="font-display text-3xl font-bold text-[#171717]">
            Export Operations & Website Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSyncDefaultsToFirestore}
            disabled={loadingAdminData}
            className="px-4 py-2 bg-[#EFECE6] border border-[#D6CEC2] text-[#171717] text-xs font-semibold rounded-md hover:bg-[#E5E0D6] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Sync Default Catalogue</span>
          </button>
          <button
            type="button"
            onClick={loadAdminCollections}
            disabled={loadingAdminData}
            className="px-3.5 py-2 bg-white border border-[#D6CEC2] text-[#171717] text-xs font-semibold rounded-md hover:bg-[#EFECE6] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingAdminData ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => signOutAccount()}
            className="px-3.5 py-2 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md hover:bg-[#292929] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="p-3.5 bg-[#171717] text-[#F8F6F2] text-xs font-medium rounded-md flex items-center gap-2">
          <Check className="w-4 h-4 text-[#D9A0A0]" />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-[#EFECE6] p-1.5 rounded-lg border border-[#D6CEC2]">
        {[
          { id: 'analytics' as const, label: 'Analytics Overview', icon: BarChart3 },
          { id: 'inquiries' as const, label: `Inquiries (${inquiries.length})`, icon: FileText },
          { id: 'appointments' as const, label: `Appointments (${appointments.length})`, icon: Calendar },
          { id: 'products' as const, label: `Products & Categories (${products.length})`, icon: Package },
          { id: 'settings' as const, label: 'Website, Social & Certificates', icon: Globe },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[#171717] text-[#F8F6F2]'
                : 'text-[#292929] hover:text-[#171717]'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-1">
              <p className="text-xs text-[#292929]/75">Total Export Inquiries</p>
              <p className="font-mono text-3xl font-bold tabular-nums text-[#171717]">{inquiries.length}</p>
            </div>
            <div className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-1">
              <p className="text-xs text-[#292929]/75">Total Appointments</p>
              <p className="font-mono text-3xl font-bold tabular-nums text-[#171717]">{appointments.length}</p>
            </div>
            <div className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-1">
              <p className="text-xs text-[#292929]/75">Active Products</p>
              <p className="font-mono text-3xl font-bold tabular-nums text-[#171717]">{products.length}</p>
            </div>
            <div className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-1">
              <p className="text-xs text-[#292929]/75">Logged Visitor Views</p>
              <p className="font-mono text-3xl font-bold tabular-nums text-[#171717]">
                {analyticsEvents.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#171717]">
                Popular Products (Views & Inquiries)
              </h2>
              {analyticsStats.popularProducts.length === 0 ? (
                <p className="text-sm text-[#292929]/75">
                  No product interactions recorded yet. Views and RFQs will appear here automatically.
                </p>
              ) : (
                <div className="divide-y divide-[#D6CEC2]/60 text-sm">
                  {analyticsStats.popularProducts.map(([name, count]) => (
                    <div key={name} className="py-2.5 flex items-center justify-between">
                      <span className="font-medium text-[#171717]">{name}</span>
                      <span className="font-mono tabular-nums text-xs text-[#292929]">{count} interactions</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#171717]">
                Inquiry Pipeline Conversion Status
              </h2>
              <div className="divide-y divide-[#D6CEC2]/60 text-sm">
                {(['pending', 'reviewing', 'quoted', 'confirmed', 'archived'] as InquiryStatus[]).map((st) => {
                  const count = analyticsStats.statusCounts[st] || 0;
                  const pct = inquiries.length > 0 ? Math.round((count / inquiries.length) * 100) : 0;
                  return (
                    <div key={st} className="py-2.5 flex items-center justify-between">
                      <span className="capitalize font-medium text-[#171717]">{st}</span>
                      <span className="font-mono tabular-nums text-xs text-[#292929]">
                        {count} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INQUIRIES */}
      {activeTab === 'inquiries' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'pending', 'reviewing', 'quoted', 'confirmed', 'archived'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setInqFilter(st)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                    inqFilter === st ? 'bg-[#171717] text-[#F8F6F2]' : 'bg-white border border-[#D6CEC2] text-[#292929]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportInquiriesCsv}
              disabled={inquiries.length === 0}
              className="px-4 py-2 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Inquiries CSV</span>
            </button>
          </div>

          <div className="bg-white border border-[#D6CEC2] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#D6CEC2] bg-[#F8F6F2] text-xs font-semibold text-[#292929]">
                  <th className="py-3 px-4">Ref</th>
                  <th className="py-3 px-4">Buyer / Company</th>
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Container & Qty</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D6CEC2]/60">
                {filteredInquiries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-[#292929]/75">
                      No export inquiries match this filter yet.
                    </td>
                  </tr>
                ) : (
                  filteredInquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-[#F8F6F2]/70">
                      <td className="py-3 px-4 font-mono text-xs font-semibold">{inq.inquiryRef}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#171717]">{inq.companyName}</p>
                        <p className="text-xs text-[#292929]/75">{inq.fullName} · {inq.businessEmail}</p>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {inq.destinationPort}, {inq.country}
                      </td>
                      <td className="py-3 px-4 text-xs font-mono">
                        {inq.containerType} · {inq.estimatedQuantity}
                      </td>
                      <td className="py-3 px-4 text-xs capitalize font-semibold">{inq.status}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedInquiry(inq);
                            setInqStatusDraft(inq.status);
                            setInqNotesDraft(inq.internalNotes || '');
                          }}
                          className="px-3 py-1.5 bg-[#EFECE6] text-[#171717] text-xs font-semibold rounded cursor-pointer hover:bg-[#E5E0D6]"
                        >
                          Inspect / Update
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {selectedInquiry && (
            <form
              onSubmit={handleUpdateInquiry}
              className="bg-white border border-[#171717] rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#171717]">
                  RFQ Dossier: {selectedInquiry.inquiryRef} — {selectedInquiry.companyName}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedInquiry(null)}
                  className="text-xs underline cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#292929]">
                <div>
                  <p><strong>Contact:</strong> {selectedInquiry.fullName} ({selectedInquiry.businessEmail})</p>
                  <p><strong>WhatsApp:</strong> {selectedInquiry.whatsappNumber}</p>
                  <p><strong>Port:</strong> {selectedInquiry.destinationPort}, {selectedInquiry.country}</p>
                  <p><strong>Packaging:</strong> {selectedInquiry.packagingPreference}</p>
                  {selectedInquiry.customNotes && <p className="pt-1"><strong>Buyer Notes:</strong> {selectedInquiry.customNotes}</p>}
                  {selectedInquiry.referenceDocUrl && (
                    <p className="pt-1">
                      <a
                        href={selectedInquiry.referenceDocUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline font-semibold text-[#171717]"
                      >
                        Download Attached Buyer File ({selectedInquiry.referenceDocName || 'Attachment'})
                      </a>
                    </p>
                  )}
                </div>
                <div>
                  <p className="font-semibold mb-1">Requested Products:</p>
                  <ul className="space-y-1">
                    {selectedInquiry.products?.map((p, i) => (
                      <li key={i}>
                        {p.productName} — {p.grade} ({p.quantity} {p.unit})
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[#D6CEC2]">
                <div>
                  <label className="block text-xs font-semibold mb-1">Status</label>
                  <select
                    value={inqStatusDraft}
                    onChange={(e) => setInqStatusDraft(e.target.value as InquiryStatus)}
                    className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="quoted">Quoted</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Internal Export Desk Notes</label>
                  <input
                    type="text"
                    maxLength={3000}
                    value={inqNotesDraft}
                    onChange={(e) => setInqNotesDraft(e.target.value)}
                    placeholder="Quoted FOB Karachi pricing, assigned lot..."
                    className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md cursor-pointer"
              >
                Save Inquiry Update
              </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 3: APPOINTMENTS & AVAILABILITY */}
      {activeTab === 'appointments' && (
        <div className="space-y-8">
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'pending', 'approved', 'rescheduled', 'rejected'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setAptFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                  aptFilter === st ? 'bg-[#171717] text-[#F8F6F2]' : 'bg-white border border-[#D6CEC2] text-[#292929]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="bg-white border border-[#D6CEC2] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#D6CEC2] bg-[#F8F6F2] text-xs font-semibold text-[#292929]">
                  <th className="py-3 px-4">Booking Ref</th>
                  <th className="py-3 px-4">Buyer / Company</th>
                  <th className="py-3 px-4">Product & Volume</th>
                  <th className="py-3 px-4">Schedule</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D6CEC2]/60">
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-[#292929]/75">
                      No consultation bookings found.
                    </td>
                  </tr>
                ) : (
                  filteredAppointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-[#F8F6F2]/70">
                      <td className="py-3 px-4 font-mono text-xs font-semibold">{apt.bookingRef}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#171717]">{apt.companyName}</p>
                        <p className="text-xs text-[#292929]/75">
                          {apt.fullName} · {apt.city}, {apt.country}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {apt.interestedProduct} ({apt.containerType})
                      </td>
                      <td className="py-3 px-4 text-xs font-mono">
                        {apt.preferredDate} · {apt.preferredTime}
                        <div className="text-[#292929]/75">{apt.meetingType}</div>
                      </td>
                      <td className="py-3 px-4 text-xs capitalize font-semibold">{apt.status}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedApt(apt);
                            setAptStatusDraft(apt.status);
                            setAptNotesDraft(apt.adminNotes || '');
                            setAptReschedDate(apt.rescheduledDate || apt.preferredDate);
                            setAptReschedTime(apt.rescheduledTime || apt.preferredTime);
                          }}
                          className="px-3 py-1.5 bg-[#EFECE6] text-[#171717] text-xs font-semibold rounded cursor-pointer"
                        >
                          Approve / Reschedule
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {selectedApt && (
            <form
              onSubmit={handleUpdateAppointment}
              className="bg-white border border-[#171717] rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#171717]">
                  Manage Booking {selectedApt.bookingRef} — {selectedApt.companyName}
                </h3>
                <button type="button" onClick={() => setSelectedApt(null)} className="text-xs underline cursor-pointer">
                  Close
                </button>
              </div>
              <p className="text-xs text-[#292929]">
                Email: {selectedApt.businessEmail} · WhatsApp: {selectedApt.whatsappNumber}
                {selectedApt.message ? ` · Message: ${selectedApt.message}` : ''}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Decision</label>
                  <select
                    value={aptStatusDraft}
                    onChange={(e) => setAptStatusDraft(e.target.value as AppointmentStatus)}
                    className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rescheduled">Rescheduled</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                {aptStatusDraft === 'rescheduled' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold mb-1">New Date</label>
                      <input
                        type="date"
                        value={aptReschedDate}
                        onChange={(e) => setAptReschedDate(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">New Time Window</label>
                      <input
                        type="text"
                        value={aptReschedTime}
                        onChange={(e) => setAptReschedTime(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                      />
                    </div>
                  </>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Internal / Meeting Notes</label>
                <input
                  type="text"
                  maxLength={2000}
                  value={aptNotesDraft}
                  onChange={(e) => setAptNotesDraft(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md cursor-pointer"
              >
                Save Appointment Decision
              </button>
            </form>
          )}

          {/* Availability Slot Manager */}
          <form onSubmit={handleSaveSlot} className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#171717]">
              Appointment Availability Slots Manager
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold mb-1">Date</label>
                <input
                  type="date"
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">Time Windows (comma-separated)</label>
                <input
                  type="text"
                  value={slotTimesText}
                  onChange={(e) => setSlotTimesText(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={slotAvailable}
                    onChange={(e) => setSlotAvailable(e.target.checked)}
                  />
                  <span>Open</span>
                </label>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md cursor-pointer"
                >
                  Save Slot
                </button>
              </div>
            </div>
            {appointmentSlots.length > 0 && (
              <div className="pt-3 border-t border-[#D6CEC2] flex flex-wrap gap-2 text-xs">
                {appointmentSlots.map((s) => (
                  <span key={s.id} className="px-2.5 py-1 bg-[#F8F6F2] border border-[#D6CEC2] rounded font-mono">
                    {s.date}: {s.available ? `${s.timeSlots.length} slots` : 'Blocked'}
                  </span>
                ))}
              </div>
            )}
          </form>
        </div>
      )}

      {/* TAB 4: PRODUCTS & CATEGORIES */}
      {activeTab === 'products' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSaveProduct}
              className="lg:col-span-7 bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Export Salt Product'}
                </h2>
                {editingProduct && (
                  <button type="button" onClick={resetProductForm} className="text-xs underline cursor-pointer">
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">URL Slug</label>
                  <input
                    type="text"
                    value={prodSlug}
                    onChange={(e) => setProdSlug(e.target.value)}
                    placeholder="auto-generated-from-name"
                    className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">3D Model Type</label>
                  <select
                    value={prodModelType}
                    onChange={(e) => setProdModelType(e.target.value as ModelType)}
                    className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  >
                    <option value="crystal-jar">Transparent Jar + Coarse Crystals</option>
                    <option value="coarse-crystals">Coarse Crystal Container</option>
                    <option value="fine-grain">Fine Grain Container</option>
                    <option value="salt-block">Sawn Salt Block / Pallet</option>
                    <option value="salt-lamp">Carved Salt Lamp</option>
                    <option value="bath-crystals">Bath & Spa Jar</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Short Summary *</label>
                <input
                  type="text"
                  required
                  value={prodShortDesc}
                  onChange={(e) => setProdShortDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Full Description *</label>
                <textarea
                  rows={3}
                  required
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full p-3 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Particle Size</label>
                  <input
                    type="text"
                    value={prodParticleSize}
                    onChange={(e) => setProdParticleSize(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Color Variations</label>
                  <input
                    type="text"
                    value={prodColorVar}
                    onChange={(e) => setProdColorVar(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Grades (comma-separated)</label>
                  <input
                    type="text"
                    value={prodGradesText}
                    onChange={(e) => setProdGradesText(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Weights (comma-separated)</label>
                  <input
                    type="text"
                    value={prodWeightsText}
                    onChange={(e) => setProdWeightsText(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">External 3D Model URL (optional)</label>
                  <input
                    type="text"
                    value={prodModelUrl}
                    onChange={(e) => setProdModelUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prodFeatured}
                      onChange={(e) => setProdFeatured(e.target.checked)}
                    />
                    <span>Feature on Homepage</span>
                  </label>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold">Gallery Image URLs (one per line)</label>
                  <label className="text-xs font-semibold underline cursor-pointer inline-flex items-center gap-1">
                    <Upload className="w-3 h-3" />
                    <span>Upload Image</span>
                    <input type="file" accept=".png,.jpg,.jpeg,.webp" onChange={handleUploadProductPhoto} className="hidden" />
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={prodImagesText}
                  onChange={(e) => setProdImagesText(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-xs font-mono"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{editingProduct ? 'Save Product Changes' : 'Create Product'}</span>
              </button>
            </form>

            {/* Category Manager + Existing Products List */}
            <div className="lg:col-span-5 space-y-6">
              <form onSubmit={handleSaveCategory} className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-[#171717]">Add / Update Category</h2>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Category Name"
                    className="px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  />
                  <input
                    type="text"
                    value={catSlug}
                    onChange={(e) => setCatSlug(e.target.value)}
                    placeholder="slug (optional)"
                    className="px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm font-mono"
                  />
                </div>
                <input
                  type="text"
                  value={catSubtitle}
                  onChange={(e) => setCatSubtitle(e.target.value)}
                  placeholder="Subtitle"
                  className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
                <textarea
                  rows={2}
                  required
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Category description..."
                  className="w-full p-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
                <div className="flex items-center justify-between">
                  <input
                    type="number"
                    value={catOrder}
                    onChange={(e) => setCatOrder(Number(e.target.value))}
                    className="w-20 px-2.5 py-1.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md cursor-pointer"
                  >
                    Save Category
                  </button>
                </div>
              </form>

              <div className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-3 max-h-[520px] overflow-y-auto">
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  Catalogue Products ({products.length})
                </h2>
                <div className="divide-y divide-[#D6CEC2]/60">
                  {products.map((p) => (
                    <div key={p.slug} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#171717] truncate">{p.name}</p>
                        <p className="text-[#292929]/75 font-mono truncate">{p.categorySlug}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => populateProductForm(p)}
                          className="px-2.5 py-1 bg-[#EFECE6] rounded font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p)}
                          className="p-1 text-[#292929]/70 hover:text-[#171717] cursor-pointer"
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: WEBSITE, SOCIAL & CERTIFICATES */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Website Copy Form */}
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-7 bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#171717]">
              Homepage, Company & Contact Information
            </h2>

            <div>
              <label className="block text-xs font-semibold mb-1">Hero Headline</label>
              <input
                type="text"
                value={siteForm.heroHeadline}
                onChange={(e) => setSiteForm({ ...siteForm, heroHeadline: e.target.value })}
                className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Hero Subheadline</label>
              <input
                type="text"
                value={siteForm.heroSubheadline}
                onChange={(e) => setSiteForm({ ...siteForm, heroSubheadline: e.target.value })}
                className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">About Company Introduction</label>
              <textarea
                rows={3}
                value={siteForm.aboutIntro}
                onChange={(e) => setSiteForm({ ...siteForm, aboutIntro: e.target.value })}
                className="w-full p-3 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Contact Email</label>
                <input
                  type="email"
                  value={siteForm.contactEmail}
                  onChange={(e) => setSiteForm({ ...siteForm, contactEmail: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  value={siteForm.whatsappNumber}
                  onChange={(e) => setSiteForm({ ...siteForm, whatsappNumber: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Office Address</label>
              <input
                type="text"
                value={siteForm.officeAddress || ''}
                onChange={(e) => setSiteForm({ ...siteForm, officeAddress: e.target.value })}
                className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md cursor-pointer"
            >
              Save Website Settings
            </button>
          </form>

          {/* Social Links & Certificates */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#171717]">Social Media URLs</h2>
              <div className="space-y-2.5">
                {socialDrafts.map((link, idx) => (
                  <div key={link.id} className="flex items-center gap-2">
                    <span className="w-20 text-xs font-semibold text-[#171717]">{link.label}</span>
                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) => {
                        const next = [...socialDrafts];
                        next[idx] = { ...link, url: e.target.value };
                        setSocialDrafts(next);
                      }}
                      className="flex-1 px-2.5 py-1.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded text-xs"
                    />
                    <input
                      type="checkbox"
                      checked={link.active}
                      onChange={(e) => {
                        const next = [...socialDrafts];
                        next[idx] = { ...link, active: e.target.checked };
                        setSocialDrafts(next);
                      }}
                      aria-label={`Toggle ${link.label}`}
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSaveSocialLinks}
                className="px-4 py-2 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md cursor-pointer"
              >
                Save Social Links
              </button>
            </div>

            {/* Verified Certificates Upload */}
            <form
              onSubmit={handleCreateCertificate}
              className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-3"
            >
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#D9A0A0]" />
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  Upload Verified Certificate PDF
                </h2>
              </div>

              <input
                type="text"
                required
                value={certTitle}
                onChange={(e) => setCertTitle(e.target.value)}
                placeholder="Certificate Title (e.g. Batch COA / Halal Cert)"
                className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={certIssuer}
                  onChange={(e) => setCertIssuer(e.target.value)}
                  placeholder="Issuing Authority"
                  className="px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-xs"
                />
                <input
                  type="text"
                  value={certNumber}
                  onChange={(e) => setCertNumber(e.target.value)}
                  placeholder="Certificate Ref #"
                  className="px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={certType}
                  onChange={(e) => setCertType(e.target.value)}
                  placeholder="Document Type"
                  className="px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-xs"
                />
                <input
                  type="text"
                  value={certIssuedDate}
                  onChange={(e) => setCertIssuedDate(e.target.value)}
                  placeholder="Issued Date (YYYY-MM-DD)"
                  className="px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-xs"
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="px-3 py-2 bg-[#EFECE6] border border-[#D6CEC2] rounded text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload PDF</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={handleUploadCertificatePdf}
                    className="hidden"
                  />
                </label>
                {certPdfUrl && <span className="text-xs text-[#292929] truncate">{certPdfUrl}</span>}
              </div>

              <button
                type="submit"
                disabled={!certPdfUrl}
                className="w-full py-2.5 bg-[#171717] text-[#F8F6F2] text-xs font-semibold rounded-md cursor-pointer disabled:opacity-50"
              >
                Publish Verified Certificate
              </button>

              {allCertificates.length > 0 && (
                <div className="pt-3 border-t border-[#D6CEC2] space-y-2">
                  {allCertificates.map((c) => (
                    <div key={c.id} className="flex items-center justify-between text-xs">
                      <span className="font-medium truncate">{c.title}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteCertificate(c.id)}
                        className="text-[#292929]/70 hover:text-[#171717] cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
