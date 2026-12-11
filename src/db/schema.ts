import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface SpecItem {
  label: string;
  value: string;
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

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  role: text('role').notNull().default('client'), // 'client' | 'admin'
  company: text('company').notNull().default(''),
  country: text('country').notNull().default(''),
  phone: text('phone').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const consultingPackages = pgTable('consulting_packages', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(), // 'silver' | 'gold' | 'platinum'
  name: text('name').notNull(),
  tagline: text('tagline').notNull(),
  priceUsd: integer('price_usd').notNull(),
  initialPaymentUsd: integer('initial_payment_usd').notNull(),
  remainingBalanceUsd: integer('remaining_balance_usd').notNull(),
  billingType: text('billing_type').notNull().default('one-time'), // 'one-time' | 'monthly'
  consultationHours: integer('consultation_hours').notNull(),
  interpretationHours: integer('interpretation_hours').notNull().default(0),
  productCategories: integer('product_categories').notNull().default(0),
  supplierIdentifications: integer('supplier_identifications').notNull().default(0),
  followUpDays: integer('follow_up_days').notNull(),
  followUpSupportHours: integer('follow_up_support_hours').notNull(),
  benefits: jsonb('benefits').$type<string[]>().notNull(),
  featured: boolean('featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const packageOrders = pgTable('package_orders', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  packageSlug: text('package_slug').notNull(),
  packageName: text('package_name').notNull(),
  clientName: text('client_name').notNull(),
  clientEmail: text('client_email').notNull(),
  company: text('company').notNull().default(''),
  country: text('country').notNull().default(''),
  paymentMethod: text('payment_method').notNull(), // 'stripe' | 'paypal'
  paymentOption: text('payment_option').notNull(), // 'initial' | 'full'
  amountPaidUsd: integer('amount_paid_usd').notNull(),
  remainingBalanceUsd: integer('remaining_balance_usd').notNull(),
  status: text('status').notNull().default('deposit_paid'), // 'deposit_paid' | 'paid_in_full'
  transactionRef: text('transaction_ref').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const consultations = pgTable('consultations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  clientName: text('client_name').notNull(),
  clientEmail: text('client_email').notNull(),
  phone: text('phone').notNull().default(''),
  company: text('company').notNull().default(''),
  country: text('country').notNull().default(''),
  serviceSlug: text('service_slug').notNull().default('business-consulting'),
  topic: text('topic').notNull(),
  preferredDate: text('preferred_date').notNull(),
  preferredTime: text('preferred_time').notNull(),
  channel: text('channel').notNull().default('zoom'), // 'zoom' | 'calendly' | 'whatsapp'
  notes: text('notes').notNull().default(''),
  status: text('status').notNull().default('scheduled'),
  meetingLink: text('meeting_link').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const sourcingRequests = pgTable('sourcing_requests', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  clientName: text('client_name').notNull(),
  clientEmail: text('client_email').notNull(),
  company: text('company').notNull().default(''),
  country: text('country').notNull(),
  productCategory: text('product_category').notNull(),
  productName: text('product_name').notNull(),
  targetQuantity: text('target_quantity').notNull(),
  targetBudgetUsd: text('target_budget_usd').notNull().default(''),
  specifications: text('specifications').notNull(),
  shippingDestination: text('shipping_destination').notNull(),
  status: text('status').notNull().default('submitted'),
  assignedNotes: text('assigned_notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const translationBookings = pgTable('translation_bookings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  clientName: text('client_name').notNull(),
  clientEmail: text('client_email').notNull(),
  phone: text('phone').notNull().default(''),
  serviceType: text('service_type').notNull(),
  languagePair: text('language_pair').notNull(),
  units: integer('units').notNull(),
  locationCity: text('location_city').notNull().default(''),
  preferredDate: text('preferred_date').notNull(),
  estimatedCostUsd: integer('estimated_cost_usd').notNull(),
  notes: text('notes').notNull().default(''),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const manufacturingSolutions = pgTable('manufacturing_solutions', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  summary: text('summary').notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  specifications: jsonb('specifications').$type<SpecItem[]>().notNull(),
  features: jsonb('features').$type<string[]>().notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const businessOpportunities = pgTable('business_opportunities', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  industry: text('industry').notNull(),
  country: text('country').notNull(),
  category: text('category').notNull(),
  estimatedCapitalMinUsd: integer('estimated_capital_min_usd').notNull(),
  estimatedCapitalMaxUsd: integer('estimated_capital_max_usd').notNull(),
  marketPotential: text('market_potential').notNull(),
  sourcingNotes: text('sourcing_notes').notNull(),
  riskNotes: text('risk_notes').notNull(),
  disclaimer: text('disclaimer').notNull(),
});

export const blogPosts = pgTable('blog_posts', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  excerpt: text('excerpt').notNull(),
  content: text('content').notNull(),
  authorName: text('author_name').notNull(),
  readTime: text('read_time').notNull(),
  publishedAt: text('published_at').notNull(),
  isPublished: boolean('is_published').notNull().default(true),
});

export const inquiries = pgTable('inquiries', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  country: text('country').notNull().default(''),
  category: text('category').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  solutionSlug: text('solution_slug').notNull().default(''),
  status: text('status').notNull().default('new'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: jsonb('value').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
