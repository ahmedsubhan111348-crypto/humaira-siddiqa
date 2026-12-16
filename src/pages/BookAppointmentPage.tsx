import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampString, generateReferenceCode, isValidEmail, isValidPhone } from '../lib/validation';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { ContainerType, MeetingType } from '../types/domain';

const DEFAULT_TIME_SLOTS = [
  '09:00 UTC (14:00 PKT)',
  '11:00 UTC (16:00 PKT)',
  '13:00 UTC (18:00 PKT)',
  '15:00 UTC (20:00 PKT)',
  '17:00 UTC (22:00 PKT)',
];

export const BookAppointmentPage: React.FC = () => {
  const { products, appointmentSlots, navigate, logAnalyticsEvent } = useApp();

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [interestedProduct, setInterestedProduct] = useState(
    products[0]?.name || 'Himalayan Pink Salt Coarse'
  );
  const [expectedQuantity, setExpectedQuantity] = useState('1 x 20FT Container');
  const [containerType, setContainerType] = useState<ContainerType>('20FT Container');
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date(Date.now() + 2 * 86400000);
    return d.toISOString().split('T')[0];
  });
  const [preferredTime, setPreferredTime] = useState(DEFAULT_TIME_SLOTS[0]);
  const [meetingType, setMeetingType] = useState<MeetingType>('Online Meeting');
  const [message, setMessage] = useState('');
  const [websiteTrap, setWebsiteTrap] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<{
    bookingRef: string;
    preferredDate: string;
    preferredTime: string;
    meetingType: MeetingType;
    emailNotified: boolean;
  } | null>(null);

  useEffect(() => {
    logAnalyticsEvent('page_view', '/book-appointment');
  }, [logAnalyticsEvent]);

  const activeDateSlot = useMemo(() => {
    return appointmentSlots.find((s) => s.date === preferredDate);
  }, [appointmentSlots, preferredDate]);

  const availableTimesForDate = useMemo(() => {
    if (activeDateSlot) {
      if (!activeDateSlot.available) return [];
      return activeDateSlot.timeSlots.length > 0 ? activeDateSlot.timeSlots : DEFAULT_TIME_SLOTS;
    }
    return DEFAULT_TIME_SLOTS;
  }, [activeDateSlot]);

  useEffect(() => {
    if (availableTimesForDate.length > 0 && !availableTimesForDate.includes(preferredTime)) {
      setPreferredTime(availableTimesForDate[0]);
    }
  }, [availableTimesForDate, preferredTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (websiteTrap) {
      setErrorMsg('Submission blocked.');
      return;
    }
    if (fullName.trim().length < 2 || companyName.trim().length < 2) {
      setErrorMsg('Please enter your full name and company name.');
      return;
    }
    if (!isValidEmail(businessEmail)) {
      setErrorMsg('Please provide a valid business email address.');
      return;
    }
    if (!isValidPhone(whatsappNumber)) {
      setErrorMsg('Please provide a valid WhatsApp / contact phone number.');
      return;
    }
    if (country.trim().length < 2 || city.trim().length < 1) {
      setErrorMsg('Please specify your destination country and city.');
      return;
    }
    if (availableTimesForDate.length === 0) {
      setErrorMsg('The selected date is marked unavailable by the export desk. Please choose another date.');
      return;
    }

    setSubmitting(true);
    const bookingRef = generateReferenceCode('APT');
    const docId = `apt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const payload: Record<string, unknown> = {
      bookingRef,
      fullName: clampString(fullName, 140),
      companyName: clampString(companyName, 180),
      businessEmail: clampString(businessEmail, 200),
      whatsappNumber: clampString(whatsappNumber, 50),
      country: clampString(country, 100),
      city: clampString(city, 120),
      interestedProduct: clampString(interestedProduct, 200),
      expectedQuantity: clampString(expectedQuantity, 120),
      containerType,
      preferredDate: clampString(preferredDate, 20),
      preferredTime: clampString(preferredTime, 40),
      meetingType,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (message.trim()) {
      payload.message = clampString(message, 2000);
    }
    if (auth.currentUser?.uid) {
      payload.ownerUid = auth.currentUser.uid;
    }

    try {
      await setDoc(doc(db, 'appointments', docId), payload);

      let emailNotified = false;
      try {
        const notifyRes = await fetch('/api/notify/appointment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookingRef,
            fullName: payload.fullName,
            companyName: payload.companyName,
            businessEmail: payload.businessEmail,
            country: payload.country,
            preferredDate: payload.preferredDate,
            preferredTime: payload.preferredTime,
            meetingType: payload.meetingType,
          }),
        });
        if (notifyRes.ok) {
          const d = (await notifyRes.json()) as { companyDispatched?: boolean };
          emailNotified = Boolean(d.companyDispatched);
        }
      } catch {
        // Non-blocking notification failure
      }

      setConfirmedBooking({
        bookingRef,
        preferredDate,
        preferredTime,
        meetingType,
        emailNotified,
      });
    } catch (err) {
      if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(err, OperationType.CREATE, `appointments/${docId}`);
      }
      setErrorMsg('Unable to save your appointment right now. Please verify your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
      <Breadcrumbs items={[{ label: 'Book an Appointment' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Context Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-mono text-[#292929]/70">Export Consultation Desk</p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#171717] leading-tight">
              LET'S DISCUSS YOUR NEXT IMPORT ORDER.
            </h1>
            <p className="text-base text-[#292929]/85 leading-relaxed">
              Schedule a direct B2B consultation with Nation Group – Fast Target Co. to review product grades, private-label packaging, container loading schedules, and destination port logistics.
            </p>
          </div>

          <div className="bg-white border border-[#D6CEC2] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#171717]">Available Consultation Formats</h2>
            <ul className="space-y-2.5 text-sm text-[#292929]">
              <li>01. Online Meeting (Video specification & packaging walkthrough)</li>
              <li>02. WhatsApp Meeting (Direct trade desk coordination)</li>
              <li>03. Phone Consultation (Immediate export requirements)</li>
              <li>04. In-Person Business Meeting (By advance schedule)</li>
            </ul>
          </div>

          {appointmentSlots.length > 0 && (
            <div className="bg-[#EFECE6] border border-[#D6CEC2] rounded-xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#171717]">
                <Calendar className="w-4 h-4" />
                <span>Admin-Scheduled Availability Windows</span>
              </div>
              <div className="space-y-2 text-xs text-[#292929]">
                {appointmentSlots.slice(0, 6).map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={!slot.available}
                    onClick={() => setPreferredDate(slot.date)}
                    className={`w-full text-left px-3 py-2 rounded-md border transition-colors flex items-center justify-between ${
                      slot.available
                        ? 'bg-white border-[#D6CEC2] hover:border-[#171717] cursor-pointer'
                        : 'bg-[#E5E0D6] border-transparent opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <span className="font-mono font-medium">{slot.date}</span>
                    <span>{slot.available ? `${slot.timeSlots.length || 5} windows` : 'Unavailable'}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Form / Confirmation Column */}
        <div className="lg:col-span-7 bg-white border border-[#D6CEC2] rounded-xl p-6 sm:p-10">
          {confirmedBooking ? (
            <div className="space-y-6 py-6">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-[#171717] bg-[#EFECE6] px-3 py-1.5 rounded-md">
                <CheckCircle2 className="w-4 h-4 text-[#D9A0A0]" />
                <span>Appointment Saved</span>
              </div>

              <div className="space-y-2">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171717]">
                  Consultation Request Logged
                </h2>
                <p className="text-sm text-[#292929] leading-relaxed">
                  Your appointment booking has been stored in our export desk system. Reference this booking code in any follow-up correspondence:
                </p>
              </div>

              <div className="bg-[#171717] text-[#F8F6F2] rounded-lg p-6 space-y-3">
                <p className="text-xs text-[#D9A0A0] font-mono">Booking Reference</p>
                <p className="font-mono text-2xl font-bold tracking-wider tabular-nums">
                  {confirmedBooking.bookingRef}
                </p>
                <div className="pt-2 border-t border-[#292929] text-xs text-[#D6CEC2] space-y-1">
                  <p>Date & Window: {confirmedBooking.preferredDate} · {confirmedBooking.preferredTime}</p>
                  <p>Format: {confirmedBooking.meetingType} · Status: Pending Review</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedBooking(null);
                    setMessage('');
                  }}
                  className="px-5 py-2.5 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md cursor-pointer"
                >
                  Schedule Another Meeting
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/products')}
                  className="px-5 py-2.5 border border-[#D6CEC2] text-[#171717] text-sm font-medium rounded-md cursor-pointer"
                >
                  Browse Salt Products
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Honeypot */}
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
                    placeholder="Muhammad Tariq / Buyer Name"
                    className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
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
                    placeholder="Importing Company Ltd."
                    className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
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
                    placeholder="procurement@company.com"
                    className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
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
                    placeholder="+44 7700 900000"
                    className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5">Country *</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="United Arab Emirates"
                    className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5">City *</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Dubai"
                    className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5">Interested Product *</label>
                  <select
                    value={interestedProduct}
                    onChange={(e) => setInterestedProduct(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                  >
                    {products.map((p) => (
                      <option key={p.slug} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                    <option value="Mixed Container / Custom Salt Specification">
                      Mixed Container / Custom Specification
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5">Expected Order Quantity *</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={expectedQuantity}
                    onChange={(e) => setExpectedQuantity(e.target.value)}
                    placeholder="1 x 20FT Container"
                    className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5">Container Type *</label>
                  <select
                    value={containerType}
                    onChange={(e) => setContainerType(e.target.value as ContainerType)}
                    className="w-full px-3 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                  >
                    <option value="20FT Container">20FT Container</option>
                    <option value="40FT Container">40FT Container</option>
                    <option value="Custom Container Inquiry">Custom Container Inquiry</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5">Preferred Date *</label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5">Preferred Time *</label>
                  {availableTimesForDate.length > 0 ? (
                    <select
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                    >
                      {availableTimesForDate.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="px-3 py-2.5 bg-[#EFECE6] border border-[#D6CEC2] rounded-md text-xs text-[#292929] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Date unavailable</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1.5">Meeting Type *</label>
                  <select
                    value={meetingType}
                    onChange={(e) => setMeetingType(e.target.value as MeetingType)}
                    className="w-full px-3 py-2.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                  >
                    <option value="Online Meeting">Online Meeting</option>
                    <option value="WhatsApp Meeting">WhatsApp Meeting</option>
                    <option value="Phone Consultation">Phone Consultation</option>
                    <option value="In-Person Business Meeting">In-Person Business Meeting</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Additional Message
                </label>
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share packaging requirements, target Incoterms (FOB / CIF / CFR), or certification needs..."
                  className="w-full p-3.5 bg-[#F8F6F2] border border-[#D6CEC2] rounded-md text-sm focus:outline-none focus:border-[#171717]"
                />
              </div>

              {errorMsg && (
                <div className="p-3.5 bg-[#D9A0A0]/20 border border-[#D9A0A0] rounded-md text-xs font-medium text-[#171717]">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 bg-[#171717] text-[#F8F6F2] text-sm font-semibold rounded-md hover:bg-[#292929] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Submitting Appointment Request...' : 'Confirm Appointment Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
