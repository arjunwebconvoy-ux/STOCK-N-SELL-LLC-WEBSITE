export type AppLanguage = 'en' | 'zh' | 'fr' | 'es';

export type AppPage =
  | 'home'
  | 'about'
  | 'services'
  | 'service-detail'
  | 'sourcing'
  | 'translation'
  | 'opportunities'
  | 'manufacturing'
  | 'manufacturing-detail'
  | 'packages'
  | 'blog'
  | 'blog-detail'
  | 'contact'
  | 'book'
  | 'login'
  | 'client-dashboard'
  | 'admin-dashboard'
  | 'legal';

export type LegalPolicyType = 'privacy' | 'terms' | 'refund' | 'cancellation';

export interface SpecItem {
  label: string;
  value: string;
}

export interface ConsultingPackage {
  id: number;
  slug: 'silver' | 'gold' | 'platinum';
  name: string;
  tagline: string;
  priceUsd: number;
  initialPaymentUsd: number;
  remainingBalanceUsd: number;
  billingType: 'one-time' | 'monthly';
  consultationHours: number;
  interpretationHours: number;
  productCategories: number;
  supplierIdentifications: number;
  followUpDays: number;
  followUpSupportHours: number;
  benefits: string[];
  featured: boolean;
  sortOrder: number;
}

export interface ManufacturingSolution {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  imageUrl: string;
  specifications: SpecItem[];
  features: string[];
  sortOrder: number;
}

export interface BusinessOpportunity {
  id: number;
  slug: string;
  title: string;
  industry: string;
  country: string;
  category: string;
  estimatedCapitalMinUsd: number;
  estimatedCapitalMaxUsd: number;
  marketPotential: string;
  sourcingNotes: string;
  riskNotes: string;
  disclaimer: string;
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  authorName: string;
  readTime: string;
  publishedAt: string;
  isPublished: boolean;
}

export interface SiteCredentials {
  heading: string;
  cage: string;
  uei: string;
  usdot: string;
  scac: string;
  csb: string;
  duns: string;
  verificationNote: string;
}

export interface ContactInfo {
  email: string;
  phone: string;
  whatsapp: string;
  headquarters: string;
  operatingHours: string;
  calendlyUrl: string;
}

export interface SocialLinks {
  linkedin: string;
  instagram: string;
  facebook: string;
  youtube: string;
  x: string;
}

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  role: 'client' | 'admin';
  company: string;
  country: string;
  phone: string;
  createdAt: string;
}

export interface PackageOrder {
  id: number;
  packageSlug: string;
  packageName: string;
  clientName: string;
  clientEmail: string;
  company: string;
  country: string;
  paymentMethod: 'stripe' | 'paypal';
  paymentOption: 'initial' | 'full';
  amountPaidUsd: number;
  remainingBalanceUsd: number;
  status: string;
  transactionRef: string;
  createdAt: string;
}

export interface Consultation {
  id: number;
  clientName: string;
  clientEmail: string;
  phone: string;
  company: string;
  country: string;
  serviceSlug: string;
  topic: string;
  preferredDate: string;
  preferredTime: string;
  channel: 'zoom' | 'calendly' | 'whatsapp';
  notes: string;
  status: string;
  meetingLink: string;
  createdAt: string;
}

export interface SourcingRequest {
  id: number;
  clientName: string;
  clientEmail: string;
  company: string;
  country: string;
  productCategory: string;
  productName: string;
  targetQuantity: string;
  targetBudgetUsd: string;
  specifications: string;
  shippingDestination: string;
  status: string;
  assignedNotes: string;
  createdAt: string;
}

export interface TranslationBooking {
  id: number;
  clientName: string;
  clientEmail: string;
  phone: string;
  serviceType: string;
  languagePair: string;
  units: number;
  locationCity: string;
  preferredDate: string;
  estimatedCostUsd: number;
  notes: string;
  status: string;
  createdAt: string;
}

export interface Inquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  country: string;
  category: string;
  subject: string;
  message: string;
  solutionSlug: string;
  status: string;
  createdAt: string;
}
