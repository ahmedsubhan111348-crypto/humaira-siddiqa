import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileUp, Plus, Trash2 } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampString, generateReferenceCode, isValidEmail, isValidPhone } from '../lib/validation';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { ContainerType, InquiryProductLine } from '../types/domain';

export const RequestQuotationPage: React.FC = () => {
  const { products, rfqItems, addRfqItem, removeRfqItem, clearRfqItems, navigate, logAnalyticsEvent } = useApp();

  const [lines, setLines] = useState<InquiryProductLine[]>(() =>
    rfqItems.length > 0
      ? rfqItems
      : [
          {
            productSlug: products[0]?.slug || 'himalayan-pink-salt-coarse',
            productName: products[0]?.name || 'Himalayan Pink Salt Coarse',
            grade: products[0]?.grades[0] || 'Grinder Grade (2–5 mm)',
            quantity: '1',
            unit: '20FT FCL',
          },
        ]
  );

  const [pickerSlug, setPickerSlug] = useState(products[0]?.slug || 'himalayan-pink-salt-coarse');
  const [pickerGrade, setPickerGrade] = useState(products[0]?.grades[0] || 'Standard Export Grade');
  const [pickerQty, setPickerQty] = useState('25');
  const [pickerUnit, setPickerUnit] = useState('Metric Tons');

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [country, setCountry] = useState('');
  const [destinationPort, setDestinationPort] = useState('');
  const [containerType, setContainerType] = useState<ContainerType>('20FT Container');
  const [estimatedQuantity, setEstimatedQuantity] = useState('1 Full Container (~24 MT)');
  const [packagingPreference, setPackagingPreference] = useState('25kg PP Woven Bag with PE Liner');
  const [customNotes, setCustomNotes] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState('');

  const [refDocName, setRefDocName] = useState('');
  const [refDocUrl, setRefDocUrl] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRef, setSubmittedRef] = useState<{
    inquiryRef: string;
    companyName: string;
    destinationPort: string;
    country: string;
  } | null>(null);

  useEffect(() => {
    logAnalyticsEvent('page_view', '/request-quotation');
    try {
      const prefill = sessionStorage.getItem('ng_prefill_container');
      if (prefill) {
        const parsed = JSON.parse(prefill) as { containerType?: ContainerType; note?: string };
        if (parsed.containerType) setContainerType(parsed.containerType);
        if (parsed.note) setCustomNotes(parsed.note);
        sessionStorage.removeItem('ng_prefill_container');
      }
    } catch {
      // ignore
    }
  }, [logAnalyticsEvent]);

  // Sync basket additions
  useEffect(() => {
    if (rfqItems.length > 0) {
      setLines(rfqItems);
    }
  }, [rfqItems]);

  const pickerProduct = products.find((p) => p.slug === pickerSlug) || products[0];

  useEffect(() => {
    if (pickerProduct) {
      setPickerGrade(pickerProduct.grades[0] || 'Standard Export Grade');
    }
  }, [pickerProduct]);

  const handleAddLine = () => {
    if (!pickerProduct || lines.length >= 20) return;
    const newLine: InquiryProductLine = {
      productSlug: pickerProduct.slug,
      productName: pickerProduct.name,
      grade: clampString(pickerGrade, 100),
      quantity: clampString(pickerQty || '1', 40),
      unit: clampString(pickerUnit || 'MT', 40),
    };
    addRfqItem(newLine);
    setLines((prev) => [...prev, newLine]);
  };

  const handleRemoveLine = (idx: number) => {
    removeRfqItem(idx);
    setLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg('Reference document must be under 4 MB.');
      return;
    }
    setUploadingFile(true);
    setErrorMsg('');

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const split = result.split(',')[1] || '';
          resolve(split);
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });

      const resp = await fetch('/api/files/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purpose: 'rfq',
          mimeType: file.type,
          dataBase64: base64,
        }),
      });
      if (!resp.ok) {
        const errData = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || 'Upload rejected');
      }
      const data = (await resp.json()) as { url: string };
      setRefDocName(file.name.slice(0, 200));
      setRefDocUrl(data.url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to attach file.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (websiteTrap) {
      setErrorMsg('Invalid submission.');
      return;
    }
    if (lines.length === 0) {
      setErrorMsg('Please include at least one salt product in your quotation request.');
      return;
    }
    if (fullName.trim().length < 2 || companyName.trim().length < 2) {
      setErrorMsg('Full name and company name are required.');
      return;
    }
    if (!isValidEmail(businessEmail)) {
      setErrorMsg('Please enter a valid business email address.');
      return;
    }
    if (!isValidPhone(whatsappNumber)) {
      setErrorMsg('Please enter a valid WhatsApp or business phone number.');
      return;
    }
    if (country.trim().length < 2 || destinationPort.trim().length < 2) {
      setErrorMsg('Destination country and discharge port are required.');
      return;
    }

    setSubmitting(true);
    const inquiryRef = generateReferenceCode('RFQ');
    const docId = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const sanitizedLines = lines.slice(0, 20).map((l) => ({
      productSlug: clampString(l.productSlug, 100),
      productName: clampString(l.productName, 160),
      grade: clampString(l.grade, 100),
      quantity: clampString(l.quantity, 40),
      unit: clampString(l.unit, 40),
    }));

    const payload: Record<string, unknown> = {
      inquiryRef,
      fullName: clampString(fullName, 140),
      companyName: clampString(companyName, 180),
      businessEmail: clampString(businessEmail, 200),
      whatsappNumber: clampString(whatsappNumber, 50),
      country: clampString(country, 100),
      destinationPort: clampString(destinationPort, 140),
      containerType,
      products: sanitizedLines,
      estimatedQuantity: clampString(estimatedQuantity, 140),
      packagingPreference: clampString(packagingPreference, 200),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (customNotes.trim()) payload.customNotes = clampString(customNotes, 3000);
    if (refDocName) payload.referenceDocName = clampString(refDocName, 200);
    if (refDocUrl) payload.referenceDocUrl = clampString(refDocUrl, 600);
    if (auth.currentUser?.uid) payload.ownerUid = auth.currentUser.uid;

    try {
      await setDoc(doc(db, 'inquiries', docId), payload);

      try {
        await fetch('/api/notify/inquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            inquiryRef,
            fullName: payload.fullName,
            companyName: payload.companyName,
            businessEmail: payload.businessEmail,
            country: payload.country,
            destinationPort: payload.destinationPort,
            containerType: payload.containerType,
            estimatedQuantity: payload.estimatedQuantity,
          }),
        });
      } catch {
        // non-blocking email dispatch
      }

      clearRfqItems();
      setSubmittedRef({
        inquiryRef,
        companyName: String(payload.companyName),
        destinationPort: String(payload.destinationPort),
        country: String(payload.country),
      });
    } catch (err) {
      if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(err, OperationType.CREATE, `inquiries/${docId}`);
      }
      setErrorMsg('Unable to submit quotation request. Please check your inputs and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
      <Breadcrumbs items={[{ label: 'Request Export Quotation' }]} />

      <div className="max-w-3xl mb-10 space-y-3">
        <p className="text-xs font-mono text-[#292929]/70">Export RFQ Desk</p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#171717]">
          Request a Container Export Quotation
        </h1>
        <p className="text-base text-[#292929]/85 leading-relaxed">
          Select one or multiple Himalayan salt products, specify grade and packaging preferences, and provide your destination port for formal FOB / CIF / CFR quotation review. Minimum order quantity: 1 full shipping container.
        </p>
      </div>

      {submittedRef ? (
        <div className="bg-white border border-[#D6CEC2] rounded-xl p-8 sm:p-12 max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono bg-[#EFECE6] text-[#171717] px-3 py-1.5 rounded-md">
            <CheckCircle2 className="w-4 h-4 text-[#D9A0A0]" />
            <span>RFQ Logged in Export System</span>
          </div>
          <h2 className="font-display text-3xl font-bold text-[#171717]">
            Quotation Request Submitted
          </h2>
          <p className="text-sm text-[#292929] leading-relaxed">
            Thank you. Nation Group – Fast Target Co. has recorded your export inquiry for {submittedRef.companyName} ({submittedRef.destinationPort}, {submittedRef.country}).
          </p>
          <div className="bg-[#171717] text-[#F8F6F2] rounded-lg p-6">
            <p className="text-xs font-mono text-[#D9A0A0] mb-1">Inquiry Reference ID</p>
            <p className="font-mono text-2xl font-bold tracking-wider tabular-nums">
              {submittedRef.inquiryRef}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setSubmittedRef(null);
                setLines([
                  {
                    productSlug: products[0]?.slug || 'himalayan-pink-salt-coarse',
                    productName: products[0]?.name || 'Himalayan Pink Salt Coarse',
                    grade: products[0]?.grades[0] || 'Standard Export Grade',
                    quantity: '1',
                    unit: '20FT FCL',
                  },
                ]);
              }}
              className="px-5 py-2.5 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md cursor-pointer"
            >
              Submit Another RFQ
            </button>
            <button
              type="button"
              onClick={() => navigate('/book-appointment')}
              className="px-5 py-2.5 border border-[#D6CEC2] text-[#171717] text-sm font-medium rounded-md cursor-pointer"
            >
              Book Consultation Call
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Product Line Builder */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#171717]">
                01. Selected Products ({lines.length})
              </h2>

              {lines.length === 0 ? (
                <p className="text-xs text-[#292929]/75 py-4 border-y border-[#D6CEC2]/60">
                  No products added yet. Add a product line below.
                </p>
              ) : (
                <ul className="divide-y divide-[#D6CEC2]/60 border-y border-[#D6CEC2]/60">
                  {lines.map((item, idx) => (
                    <li key={`${item.productSlug}-${idx}`} className="py-3 flex items-start justify-between gap-3">
                      <div className="space-y-0.5 text-sm">
                        <p className="font-semibold text-[#171717]">{item.productName}</p>
                        <p className="text-xs text-[#292929]/80">
                          {item.grade} · {item.quantity} {item.unit}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveLine(idx)}
                        className="p-1.5 text-[#292929]/70 hover:text-[#171717] cursor-pointer"
                        aria-label={`Remove ${item.productName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {/* Add Product Line Widget */}
              <div className="pt-2 space-y-3">
                <p className="text-xs font-semibold text-[#171717]">Add Product to This RFQ</p>
                <select
                  value={pickerSlug}
                  onChange={(e) => setPickerSlug(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                >
                  {products.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={pickerGrade}
                  onChange={(e) => setPickerGrade(e.target.value)}
                  placeholder="Grade / Mesh specification"
                  className="w-full px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={pickerQty}
                    onChange={(e) => setPickerQty(e.target.value)}
                    placeholder="Qty (e.g. 25)"
                    className="px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  />
                  <select
                    value={pickerUnit}
                    onChange={(e) => setPickerUnit(e.target.value)}
                    className="px-3 py-2 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                  >
                    <option value="Metric Tons">Metric Tons</option>
                    <option value="20FT FCL">20FT FCL</option>
                    <option value="40FT FCL">40FT FCL</option>
                    <option value="1,000kg Jumbo Bags">1,000kg Jumbo Bags</option>
                    <option value="Cartons / Units">Cartons / Units</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleAddLine}
                  className="w-full py-2.5 px-4 bg-[#EFECE6] border border-[#D6CEC2] text-[#171717] text-xs font-semibold rounded-md hover:bg-[#E5E0D6] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Product Line</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Buyer & Port Details Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white border border-[#D6CEC2] rounded-xl p-6 sm:p-10 space-y-5"
          >
            <h2 className="font-display text-lg font-bold text-[#171717]">
              02. Buyer, Container & Destination Port Details
            </h2>

            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={websiteTrap}
              onChange={(e) => setWebsiteTrap(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">Company Name *</label>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">Business Email *</label>
                <input
                  type="email"
                  required
                  maxLength={200}
                  value={businessEmail}
                  onChange={(e) => setBusinessEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={50}
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">Destination Country *</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g., Germany / United States / UAE"
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">Destination Seaport *</label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={destinationPort}
                  onChange={(e) => setDestinationPort(e.target.value)}
                  placeholder="e.g., Port of Hamburg / Jebel Ali"
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">Container Type *</label>
                <select
                  value={containerType}
                  onChange={(e) => setContainerType(e.target.value as ContainerType)}
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                >
                  <option value="20FT Container">20FT Container</option>
                  <option value="40FT Container">40FT Container</option>
                  <option value="Custom Container Inquiry">Custom Container Inquiry</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">Estimated Total Quantity *</label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={estimatedQuantity}
                  onChange={(e) => setEstimatedQuantity(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1.5">Packaging & Labeling Preference *</label>
              <select
                value={packagingPreference}
                onChange={(e) => setPackagingPreference(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
              >
                <option value="25kg PP Woven Bag with PE Liner">25kg PP Woven Bag with PE Liner</option>
                <option value="50kg Heavy Export Sack">50kg Heavy Export Sack</option>
                <option value="1,000kg–1,250kg Jumbo FIBC Bag">1,000kg–1,250kg Jumbo FIBC Bag</option>
                <option value="Retail Private Label Pouches / Jars (Master Cartons)">
                  Retail Private Label Pouches / Jars (Master Cartons)
                </option>
                <option value="ISPM-15 Export Pallets / Wooden Crates">
                  ISPM-15 Export Pallets / Wooden Crates
                </option>
                <option value="Custom Packaging Specification">Custom Packaging Specification</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                Upload Reference Document (Optional PDF / Image, max 4 MB)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#EFECE6] border border-[#D6CEC2] rounded-md text-xs font-semibold text-[#171717] cursor-pointer hover:bg-[#E5E0D6]">
                  <FileUp className="w-4 h-4" />
                  <span>{uploadingFile ? 'Uploading...' : 'Attach Specification File'}</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {refDocName && (
                  <span className="text-xs text-[#292929]">Attached: {refDocName}</span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                Additional Notes / Incoterm Preference (FOB / CIF / CFR)
              </label>
              <textarea
                rows={3}
                maxLength={3000}
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="Specify desired delivery Incoterm, palletizing instructions, or private-label artwork details..."
                className="w-full p-3.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm"
              />
            </div>

            {errorMsg && (
              <div className="p-3.5 bg-[#D9A0A0]/20 border border-[#D9A0A0] rounded-md text-xs font-medium text-[#171717]">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || uploadingFile}
              className="w-full py-3.5 px-6 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md hover:bg-[#292929] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Submitting Export Quotation Request...' : 'Submit Quotation Request'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
