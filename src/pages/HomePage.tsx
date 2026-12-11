import { motion } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Calendar,
  Factory,
  Globe2,
  Handshake,
  Languages,
  Package,
  Search,
  ShieldCheck,
  Ship,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { ResilientImage } from '../components/BrandMark.tsx';
import { PackagesSection } from '../components/PackagesSection.tsx';
import { TradeRoutesMap } from '../components/TradeRoutesMap.tsx';
import { CALENDLY_BOOKING_URL, CORE_SERVICES, HOW_IT_WORKS_STEPS, UI_TRANSLATIONS } from '../data/content.ts';
import { buildWhatsAppUrl, resolveAssetSrc } from '../lib/apiSubmit.ts';
import type {
  AppLanguage,
  AppPage,
  BusinessOpportunity,
  ConsultingPackage,
  ManufacturingSolution,
  SiteCredentials,
} from '../types.ts';

interface HomePageProps {
  language: AppLanguage;
  packages: ConsultingPackage[];
  solutions: ManufacturingSolution[];
  opportunities: BusinessOpportunity[];
  credentials: SiteCredentials;
  calendlyUrl?: string;
  whatsappNumber?: string;
  onNavigate: (page: AppPage, param?: string) => void;
  onSelectPackage: (pkg: ConsultingPackage) => void;
  onQuoteSolution: (solution: ManufacturingSolution) => void;
}

const HIGHLIGHT_ITEMS = [
  { slug: 'business-consulting', label: 'Business Consulting', Icon: Handshake },
  { slug: 'china-product-sourcing', label: 'China Product Sourcing', Icon: ShoppingCart },
  { slug: 'supplier-verification', label: 'Supplier Verification', Icon: ShieldCheck },
  { slug: 'chinese-translation', label: 'Chinese Translation', Icon: Languages },
  { slug: 'international-procurement', label: 'International Procurement', Icon: Ship },
  { slug: 'business-development', label: 'Business Development', Icon: TrendingUp },
];

const SERVICE_ICONS = [
  Briefcase,
  Search,
  ShieldCheck,
  Languages,
  Ship,
  TrendingUp,
];

export function HomePage({
  language,
  packages,
  solutions,
  opportunities,
  credentials,
  calendlyUrl = CALENDLY_BOOKING_URL,
  whatsappNumber,
  onNavigate,
  onSelectPackage,
  onQuoteSolution: _onQuoteSolution,
}: HomePageProps) {
  const t = UI_TRANSLATIONS[language];
  const bookingHref = calendlyUrl || CALENDLY_BOOKING_URL;

  // Top 3 featured production lines for the signature angled showcase strip
  const featuredLines = solutions.slice(0, 3);
  const additionalEquipment = solutions.slice(3);

  return (
    <div>
      {/* SECTION 1: HERO SECTION (Royal Blue + Gold Headline + Founder & Heavy Machinery Trade Visual) */}
      <section className="relative bg-gradient-to-br from-[#051430] via-[#0A2760] to-[#0E3B8C] text-white overflow-hidden pb-16 pt-10 lg:pt-14 lg:pb-20">
        <div className="absolute inset-0 world-dots-dark opacity-70 pointer-events-none" />

        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Copy & 3 Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6 space-y-5"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold tracking-[0.2em] uppercase text-slate-200">
                  Your Global Business Partner
                </span>
                <span className="h-[1px] w-16 bg-[#FBBF24]/70" />
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.1rem] font-extrabold leading-[1.08] tracking-tight [text-wrap:balance]">
                {language === 'en' ? (
                  <>
                    From Business Ideas to{' '}
                    <span className="text-[#FBBF24]">Global Business Execution.</span>
                  </>
                ) : (
                  <span className="text-white">{t.heroHeadline}</span>
                )}
              </h1>

              <p className="text-sm sm:text-base text-slate-100 leading-relaxed max-w-xl">
                {t.heroSubhead}
              </p>

              {/* Three Rounded Pill CTAs matching reference */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={bookingHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-[#EA580C] to-[#F97316] hover:from-[#c2410c] hover:to-[#ea580c] text-white text-xs sm:text-sm font-bold rounded-full shadow-md transition-all whitespace-nowrap shrink-0"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{t.bookCta} &rarr;</span>
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('packages')}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#061838]/75 hover:bg-[#061838] text-white border border-blue-300/45 text-xs sm:text-sm font-semibold rounded-full transition-colors whitespace-nowrap shrink-0"
                >
                  <Package className="w-4 h-4 text-[#FBBF24]" />
                  <span>{t.explorePackagesCta} &rarr;</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('sourcing')}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#061838]/75 hover:bg-[#061838] text-white border border-blue-300/45 text-xs sm:text-sm font-semibold rounded-full transition-colors whitespace-nowrap shrink-0"
                >
                  <Search className="w-4 h-4 text-[#FBBF24]" />
                  <span>{t.requestSourcingCta} &rarr;</span>
                </button>
              </div>
            </motion.div>

            {/* Right Founder + Heavy Machinery + Cargo Ship Visual */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-[#071D49]">
                <div className="grid grid-cols-12 items-stretch bg-gradient-to-r from-[#072B6B] via-[#0A3A86] to-[#0E3B8C]">
                  <div className="col-span-5 relative overflow-hidden border-r border-white/15">
                    <img
                      src={resolveAssetSrc('/assets/aistudio/founder_clean.jpg')}
                      alt="Founder of Stock'n Sell LLC"
                      referrerPolicy="no-referrer"
                      className="w-full h-full min-h-[240px] sm:min-h-[290px] object-cover object-top"
                    />
                  </div>
                  <div className="col-span-7 relative overflow-hidden">
                    <img
                      src={resolveAssetSrc('/assets/aistudio/hero_machinery_port.jpg')}
                      alt="Heavy machinery, dump trucks, international trade routes, and cargo vessel"
                      referrerPolicy="no-referrer"
                      className="w-full h-full min-h-[240px] sm:min-h-[290px] object-cover object-center"
                    />
                  </div>
                </div>
                <div className="bg-[#051430]/95 border-t border-white/15 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#FBBF24]">
                    USA · China · Africa Trade Execution
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('about')}
                    className="font-semibold text-white hover:text-[#FBBF24] inline-flex items-center gap-1"
                  >
                    <span>Founder Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: FLOATING 6-PILLAR BUSINESS HIGHLIGHTS STRIP */}
      <section className="relative z-20 max-w-[1320px] mx-auto px-4 sm:px-6 -mt-9 mb-10">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden">
          {HIGHLIGHT_ITEMS.map(({ slug, label, Icon }) => (
            <button
              key={slug}
              type="button"
              onClick={() => onNavigate('service-detail', slug)}
              className="group px-4 py-4 flex items-center justify-center gap-3 hover:bg-slate-50 transition-colors text-left"
            >
              <Icon className="w-7 h-7 text-[#061838] group-hover:text-[#EA580C] transition-colors shrink-0" />
              <span className="font-display text-xs sm:text-[13px] font-bold text-[#061838] leading-tight">
                {label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 4 (SIGNATURE SHOWCASE STRIP): INDUSTRIAL PRODUCTION LINES */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 pb-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featuredLines.map((item) => (
            <div
              key={item.slug}
              className="group rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-[#061838] flex flex-col"
            >
              <div className="aspect-[16/9] overflow-hidden relative">
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="px-5 py-3.5 bg-gradient-to-r from-[#051430] to-[#0B2A64] text-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#EA580C] text-white flex items-center justify-center shrink-0">
                    <Factory className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-wide truncate">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-[#FBBF24] truncate">{item.category}</p>
                  </div>
                </div>
                <a
                  href={buildWhatsAppUrl(
                    whatsappNumber,
                    `Hello Stock'n Sell LLC, I would like a factory quote for ${item.title} (${item.category}).`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-white/10 hover:bg-[#EA580C] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Quote
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: CONSULTING PACKAGES */}
      <section className="relative bg-[#F8FAFC] border-y border-slate-200 py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#EA580C] mb-1">
                Consulting Packages
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#061838] mb-2">
                Choose Your Consulting Package
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Structured advisory, bilingual sourcing, and trade execution for every stage of your business.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('packages')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#061838] hover:text-[#EA580C] shrink-0"
            >
              View Full Packages &amp; FAQs <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <PackagesSection packages={packages} onSelectPackage={onSelectPackage} />
        </div>
      </section>

      {/* SECTION 3: OUR SERVICES (Detailed Six Services Grid) */}
      <section className="bg-white py-16 border-b border-slate-200">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C] mb-1">
                Our Services
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#061838]">
                Advisory, Sourcing &amp; Bilingual Trade Support
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#061838] hover:text-[#EA580C]"
            >
              <span>Explore All Services</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CORE_SERVICES.map((svc, idx) => {
              const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
              return (
                <div
                  key={svc.slug}
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between hover:border-[#0B2A64]/40 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-xl bg-[#061838] text-[#FBBF24] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-mono text-xs text-slate-500 block">
                          Service {svc.index}
                        </span>
                        <h3 className="font-display text-lg font-bold text-[#061838]">
                          {svc.title}
                        </h3>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-slate-800 mb-1.5">{svc.shortDesc}</p>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5">{svc.longDesc}</p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => onNavigate('service-detail', svc.slug)}
                      className="px-4 py-2 text-xs font-bold text-[#061838] border border-slate-300 bg-white hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      Learn More
                    </button>
                    <a
                      href={bookingHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#EA580C] to-[#F97316] rounded-lg transition-colors"
                    >
                      Book Consultation
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ADDITIONAL MANUFACTURING & FLEET SOLUTIONS + INTERACTIVE TRADE MAP */}
      <section className="bg-slate-50 py-16 border-b border-slate-200">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C] mb-1">
                Turnkey Industrial Showcase
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#061838]">
                Dump Trucks, Heavy Machinery &amp; Custom Plants
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('manufacturing')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#061838] hover:text-[#EA580C]"
            >
              <span>All 5 Manufacturing Categories</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {(additionalEquipment.length ? additionalEquipment : solutions.slice(0, 2)).map(
                (item) => (
                  <div
                    key={item.slug}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] bg-[#061838]">
                        <ResilientImage
                          src={item.imageUrl}
                          alt={item.title}
                          fallbackTitle={item.title}
                        />
                      </div>
                      <div className="p-5">
                        <span className="text-xs font-semibold text-[#EA580C]">
                          {item.category}
                        </span>
                        <h3 className="font-display text-base font-bold text-[#061838] mt-1 mb-2">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{item.summary}</p>
                      </div>
                    </div>
                    <div className="px-5 pb-5 flex gap-2">
                      <a
                        href={buildWhatsAppUrl(
                          whatsappNumber,
                          `Hello Stock'n Sell LLC, I would like a quote for ${item.title} (${item.category}).`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2 bg-[#EA580C] hover:bg-[#c2410c] text-white text-xs font-bold rounded-lg text-center transition-colors"
                      >
                        Request Quote
                      </a>
                      <button
                        type="button"
                        onClick={() => onNavigate('manufacturing-detail', item.slug)}
                        className="px-3 py-2 border border-slate-300 text-xs font-semibold rounded-lg"
                      >
                        Specs
                      </button>
                    </div>
                  </div>
                ),
              )}
            </div>

            <div className="lg:col-span-6">
              <TradeRoutesMap />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: HOW IT WORKS */}
      <section className="bg-gradient-to-r from-[#051430] via-[#0B2A64] to-[#0E3B8C] text-white py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-[#FBBF24] mb-1">
              How It Works
            </p>
            <h2 className="font-display text-3xl font-extrabold">
              Four Disciplined Steps from Concept to Launch
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_IT_WORKS_STEPS.map((item, idx) => (
              <div
                key={item.step}
                className="bg-[#061838]/75 border border-white/15 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-2xl font-extrabold text-[#FBBF24] tabular-nums">
                      {item.step}
                    </span>
                    {idx < 3 && <ArrowRight className="hidden lg:block w-5 h-5 text-[#EA580C]" />}
                  </div>
                  <h3 className="font-display text-xl font-extrabold tracking-tight mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs font-semibold text-[#FBBF24] mb-2.5">{item.subtitle}</p>
                  <p className="text-sm text-slate-200 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: BUSINESS OPPORTUNITIES */}
      <section className="bg-white py-16 border-b border-slate-200">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C] mb-1">
                Business Opportunities
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#061838]">
                Researched Ventures Across Six Core Sectors
              </h2>
              <p className="text-xs text-slate-600 mt-1.5">
                All capital figures are research-based planning estimates and do not constitute
                guaranteed returns.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#061838] hover:text-[#EA580C]"
            >
              <span>Search Full Directory</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {opportunities.slice(0, 6).map((opp) => (
              <div
                key={opp.slug}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs text-slate-500 mb-2">
                    <span>{opp.industry}</span>
                    <span className="mx-1.5">·</span>
                    <span>{opp.country}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#061838] mb-3">
                    {opp.title}
                  </h3>
                  <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 mb-4">
                    <span className="text-xs text-slate-500 block">
                      Estimated Startup Capital
                    </span>
                    <span className="font-mono text-sm font-bold text-[#061838] tabular-nums">
                      ${opp.estimatedCapitalMinUsd.toLocaleString()} – $
                      {opp.estimatedCapitalMaxUsd.toLocaleString()} USD
                    </span>
                  </div>
                  <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
                    <p>
                      <strong className="text-slate-900">Market Potential:</strong>{' '}
                      {opp.marketPotential}
                    </p>
                    <p>
                      <strong className="text-slate-900">Sourcing Path:</strong>{' '}
                      {opp.sourcingNotes}
                    </p>
                    <p>
                      <strong className="text-slate-900">Key Risks:</strong> {opp.riskNotes}
                    </p>
                  </div>
                </div>
                <p className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-500">
                  {opp.disclaimer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: COMPANY CREDENTIALS */}
      <section className="bg-slate-50 py-14">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-slate-200">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#061838] text-[#FBBF24] flex items-center justify-center shrink-0">
                  <BadgeCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                    Corporate Verification
                  </p>
                  <h2 className="font-display text-2xl font-extrabold text-[#061838]">
                    {credentials.heading}
                  </h2>
                </div>
              </div>
              <p className="text-xs text-slate-500 max-w-xs">{credentials.verificationNote}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'CAGE', value: credentials.cage },
                { label: 'UEI', value: credentials.uei },
                { label: 'USDOT', value: credentials.usdot },
                { label: 'SCAC', value: credentials.scac },
                { label: 'CSB', value: credentials.csb },
                { label: 'DUNS', value: credentials.duns },
              ].map((cred) => (
                <div
                  key={cred.label}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4"
                >
                  <span className="text-xs font-bold text-slate-500 block mb-1">
                    {cred.label}
                  </span>
                  <span className="font-mono text-sm sm:text-base font-bold text-[#061838] tabular-nums break-all">
                    {cred.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: FINAL CTA */}
      <section className="bg-gradient-to-r from-[#051430] via-[#0B2A64] to-[#0E3B8C] text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FBBF24]">
            <Globe2 className="w-4 h-4" />
            <span>Discover. Plan. Source. Launch. Grow.</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold [text-wrap:balance]">
            Ready to Turn Your Business Idea Into Reality?
          </h2>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
            Book an executive consultation, initiate product sourcing from China, or enroll in a
            structured consulting package today.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href={bookingHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-7 py-3.5 bg-gradient-to-r from-[#EA580C] to-[#F97316] hover:from-[#c2410c] hover:to-[#ea580c] text-white text-sm font-bold rounded-full shadow-md transition-all"
            >
              Book a Consultation
            </a>
            <button
              type="button"
              onClick={() => onNavigate('packages')}
              className="px-7 py-3.5 bg-white text-[#061838] hover:bg-slate-100 text-sm font-bold rounded-full transition-colors"
            >
              Get Started Today
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
