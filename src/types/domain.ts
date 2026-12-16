export type ModelType =
  | 'crystal-jar'
  | 'coarse-crystals'
  | 'fine-grain'
  | 'salt-block'
  | 'salt-lamp'
  | 'bath-crystals';

export type ContainerType =
  | '20FT Container'
  | '40FT Container'
  | 'Custom Container Inquiry';

export type InquiryStatus =
  | 'pending'
  | 'reviewing'
  | 'quoted'
  | 'confirmed'
  | 'archived';

export type AppointmentStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'rescheduled';

export type MeetingType =
  | 'Online Meeting'
  | 'WhatsApp Meeting'
  | 'Phone Consultation'
  | 'In-Person Business Meeting';

export type SocialPlatform =
  | 'facebook'
  | 'instagram'
  | 'linkedin'
  | 'tiktok'
  | 'youtube'
  | 'whatsapp';

export interface CategoryRecord {
  id: string;
  slug: string;
  name: string;
  subtitle?: string;
  description: string;
  heroImage?: string;
  sortOrder: number;
  active: boolean;
  updatedAt?: unknown;
}

export interface ProductRecord {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  origin: string;
  grades: string[];
  particleSize: string;
  colorVariations: string;
  puritySpec: string;
  moistureSpec: string;
  packagingOptions: string[];
  availableWeights: string[];
  privateLabeling: string;
  exportPackaging: string;
  storageInstructions: string;
  applications: string[];
  moq: string;
  shippingOptions: string[];
  modelType: ModelType;
  modelUrl?: string;
  galleryImages: string[];
  featured: boolean;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InquiryProductLine {
  productSlug: string;
  productName: string;
  grade: string;
  quantity: string;
  unit: string;
}

export interface InquiryRecord {
  id?: string;
  inquiryRef: string;
  fullName: string;
  companyName: string;
  businessEmail: string;
  whatsappNumber: string;
  country: string;
  destinationPort: string;
  containerType: ContainerType;
  products: InquiryProductLine[];
  estimatedQuantity: string;
  packagingPreference: string;
  customNotes?: string;
  referenceDocName?: string;
  referenceDocUrl?: string;
  status: InquiryStatus;
  internalNotes?: string;
  ownerUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AppointmentRecord {
  id?: string;
  bookingRef: string;
  fullName: string;
  companyName: string;
  businessEmail: string;
  whatsappNumber: string;
  country: string;
  city: string;
  interestedProduct: string;
  expectedQuantity: string;
  containerType: ContainerType;
  preferredDate: string;
  preferredTime: string;
  meetingType: MeetingType;
  message?: string;
  status: AppointmentStatus;
  adminNotes?: string;
  rescheduledDate?: string;
  rescheduledTime?: string;
  ownerUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AppointmentSlotRecord {
  id: string;
  date: string;
  timeSlots: string[];
  available: boolean;
  notes?: string;
  updatedAt?: unknown;
}

export interface CertificateRecord {
  id: string;
  title: string;
  issuer: string;
  documentType: string;
  certificateNumber?: string;
  issuedDate?: string;
  expiryDate?: string;
  verified: boolean;
  pdfUrl: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WebsiteSettingsRecord {
  heroHeadline: string;
  heroSubheadline: string;
  originStatement?: string;
  aboutTitle: string;
  aboutIntro: string;
  mission?: string;
  vision?: string;
  qualityStatement?: string;
  contactEmail: string;
  whatsappNumber: string;
  officeAddress?: string;
  footerTagline?: string;
  updatedAt?: unknown;
}

export interface SocialLinkRecord {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  active: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface AnalyticsEventRecord {
  id?: string;
  eventType: 'page_view' | 'product_view' | 'category_view';
  path: string;
  productSlug?: string;
  productName?: string;
  createdAt?: unknown;
}
