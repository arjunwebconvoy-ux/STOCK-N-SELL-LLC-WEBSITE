import { ArrowLeft, ArrowRight, CheckCircle2, Compass, Globe2, ShieldCheck } from 'lucide-react';
import { CALENDLY_BOOKING_URL, CORE_SERVICES, LEGAL_POLICIES } from '../data/content.ts';
import { resolveAssetSrc } from '../lib/apiSubmit.ts';
import type { AppPage, LegalPolicyType } from '../types.ts';

export function AboutPage({
  onNavigate,
  calendlyUrl = CALENDLY_BOOKING_URL,
}: {
  onNavigate: (page: AppPage, param?: string) => void;
  calendlyUrl?: string;
}) {
  const bookingHref = calendlyUrl || CALENDLY_BOOKING_URL;
  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header */}
      <section className="bg-[#0B192C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#C89B3C] mb-2">About Stock&apos;n Sell LLC</p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold max-w-3xl [text-wrap:balance] mb-4">
            Bridging International Entrepreneurs With Verified Global Supply Chains
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Discover. Plan. Source. Launch. Grow. We combine U.S. corporate governance with direct
            on-the-ground Chinese sourcing and bilingual negotiation expertise.
          </p>
        </div>
      </section>

      {/* Founder Profile & Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="aspect-[1/1] bg-[#071D49] overflow-hidden">
            <img
              src={resolveAssetSrc('/assets/aistudio/founder_clean.jpg')}
              alt="Founder of Stock'n Sell LLC"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="p-6">
            <p className="text-xs font-semibold text-[#EA580C] mb-1">Founder Profile</p>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Principal Trade &amp; Sourcing Advisor
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Leading international business consulting, cross-border manufacturing procurement,
              and federal/private-sector contracting coordination across the United States, China,
              and African growth corridors.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-8">
            <h2 className="font-display text-2xl font-bold text-slate-900 mb-3">
              Company Mission &amp; Vision
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed mb-4">
              <strong>Mission:</strong> Empower entrepreneurs, wholesalers, and industrial operators
              to execute profitable international ventures without falling victim to unverified
              middlemen, language miscommunications, or unvetted manufacturing lines.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              <strong>Vision:</strong> Become the premier cross-border execution partner linking
              North American, African, and global businesses directly to audited industrial capacity
              worldwide.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                icon: ShieldCheck,
                title: 'Verified Contracting Rigor',
                body: 'Registered U.S. entity holding CAGE, UEI, USDOT, SCAC, CSB, and DUNS credentials for institutional reliability.',
              },
              {
                icon: Globe2,
                title: 'Multi-Continent Execution',
                body: 'Coordinated operations linking U.S. compliance, Chinese manufacturing hubs, and West/East African port logistics.',
              },
              {
                icon: Compass,
                title: 'Research-First Advisory',
                body: 'Every sourcing mandate begins with realistic capital modeling, transparent risk evaluation, and verified MOQs.',
              },
              {
                icon: CheckCircle2,
                title: 'End-to-End Accountability',
                body: 'From initial business roadmap to bilingual contract negotiation, sample validation, and pre-shipment QC.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-white border border-slate-200 rounded-2xl p-6">
                  <Icon className="w-6 h-6 text-[#EA580C] mb-3" />
                  <h3 className="font-display text-base font-bold text-slate-900 mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.body}</p>
                </div>
              );
            })}
          </div>

          <div className="bg-[#0B192C] text-white rounded-2xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-xl font-bold mb-1">
                Discuss Your Cross-Border Venture
              </h3>
              <p className="text-sm text-slate-300">
                Schedule a 1-on-1 advisory consultation with our international team.
              </p>
            </div>
            <a
              href={bookingHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-[#EA580C] hover:bg-[#c2410c] text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              Book a Consultation
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ServicesOverviewPage({
  onNavigate,
  calendlyUrl = CALENDLY_BOOKING_URL,
}: {
  onNavigate: (page: AppPage, param?: string) => void;
  calendlyUrl?: string;
}) {
  const bookingHref = calendlyUrl || CALENDLY_BOOKING_URL;
  return (
    <div className="bg-slate-50 min-h-screen py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold text-[#EA580C] mb-2">Our Services</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
            Six Specialized International Trade &amp; Advisory Services
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Explore full deliverables, execution timelines, and consultation options for each core
            practice area.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CORE_SERVICES.map((svc) => (
            <div
              key={svc.slug}
              className="bg-white border border-slate-200 rounded-2xl p-8 flex flex-col justify-between"
            >
              <div>
                <span className="font-mono text-xs font-semibold text-[#EA580C]">
                  {svc.index} · {svc.turnaround}
                </span>
                <h2 className="font-display text-2xl font-bold text-slate-900 mt-1 mb-2">
                  {svc.title}
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed mb-5">{svc.longDesc}</p>

                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
                  Key Benefits &amp; Scope
                </h3>
                <ul className="space-y-2 mb-6 text-sm text-slate-700">
                  {svc.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#EA580C] mt-0.5 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onNavigate('service-detail', svc.slug)}
                  className="px-4 py-2.5 text-xs font-semibold text-[#0B192C] border border-slate-300 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5"
                >
                  <span>Full Service Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={bookingHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#c2410c] rounded-lg"
                >
                  Book Consultation
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ServiceDetailPage({
  serviceSlug,
  onNavigate,
  calendlyUrl = CALENDLY_BOOKING_URL,
}: {
  serviceSlug: string;
  onNavigate: (page: AppPage, param?: string) => void;
  calendlyUrl?: string;
}) {
  const service = CORE_SERVICES.find((s) => s.slug === serviceSlug) ?? CORE_SERVICES[0];
  const bookingHref = calendlyUrl || CALENDLY_BOOKING_URL;

  return (
    <div className="bg-slate-50 min-h-screen py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('services')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Our Services</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 space-y-8">
          <div className="border-b border-slate-200 pb-6">
            <span className="font-mono text-xs font-semibold text-[#EA580C]">
              Service {service.index} · {service.turnaround}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1 mb-3">
              {service.title}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">{service.longDesc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
                Included Execution Scope
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {service.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#EA580C] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
                Client Deliverables
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0B192C] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
                <strong className="text-slate-900 block mb-1">Ideal For:</strong>
                {service.idealFor}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center gap-3">
            <a
              href={bookingHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-[#EA580C] hover:bg-[#c2410c] text-white text-sm font-semibold rounded-xl"
            >
              Book Consultation for {service.title}
            </a>
            <button
              type="button"
              onClick={() => onNavigate('packages')}
              className="px-6 py-3 bg-[#0B192C] hover:bg-[#13294B] text-white text-sm font-semibold rounded-xl"
            >
              Compare Consulting Packages
            </button>
            {service.slug === 'china-product-sourcing' && (
              <button
                type="button"
                onClick={() => onNavigate('sourcing')}
                className="px-6 py-3 border border-slate-300 text-slate-800 hover:bg-slate-50 text-sm font-semibold rounded-xl"
              >
                Open Sourcing Request Form
              </button>
            )}
            {service.slug === 'chinese-translation' && (
              <button
                type="button"
                onClick={() => onNavigate('translation')}
                className="px-6 py-3 border border-slate-300 text-slate-800 hover:bg-slate-50 text-sm font-semibold rounded-xl"
              >
                Open Translation Calculator
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function LegalPolicyPage({
  policy,
  onNavigate,
}: {
  policy: LegalPolicyType;
  onNavigate: (page: AppPage) => void;
}) {
  const data = LEGAL_POLICIES[policy];
  return (
    <div className="bg-slate-50 min-h-screen py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 space-y-6">
          <div className="border-b border-slate-200 pb-5">
            <p className="text-xs font-semibold text-[#EA580C] mb-1">
              Stock&apos;n Sell LLC Corporate Policy
            </p>
            <h1 className="font-display text-3xl font-bold text-slate-900">{data.title}</h1>
            <p className="text-xs text-slate-500 mt-1">{data.updated}</p>
          </div>

          <div className="space-y-5">
            {data.sections.map((sec) => (
              <div key={sec.heading}>
                <h2 className="font-display text-base font-bold text-slate-900 mb-1.5">
                  {sec.heading}
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">{sec.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
