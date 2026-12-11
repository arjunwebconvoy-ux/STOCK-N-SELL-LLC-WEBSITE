import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Factory, ShieldCheck, Ship } from 'lucide-react';
import { AiImageStudio } from '../components/AiImageStudio.tsx';
import { ResilientImage } from '../components/BrandMark.tsx';
import {
  buildWhatsAppUrl,
  isStaticHostResponse,
  openWhatsAppUrl,
  saveStaticFallbackSubmission,
} from '../lib/apiSubmit.ts';
import { optionalAuthFetch } from '../lib/firebase.ts';
import type { AppPage, ManufacturingSolution, UserProfile } from '../types.ts';

const SOURCING_STAGES = [
  {
    step: '01',
    title: 'Product Sourcing Process',
    body: 'We translate your commercial goals into precise factory RFQs specifying materials, packaging, unit weights, and target landed price.',
  },
  {
    step: '02',
    title: 'Manufacturer Identification',
    body: 'Direct sourcing across Guangdong, Zhejiang, Jiangsu, Shandong, and Henan manufacturing belts—avoiding trading markups.',
  },
  {
    step: '03',
    title: 'Supplier Verification',
    body: 'Corporate license checks, Unified Social Credit Code validation, export track records, and beneficiary bank verification.',
  },
  {
    step: '04',
    title: 'Factory Research',
    body: 'Evaluating production capacity, tooling readiness, certifications (CE, ISO, UL), and real-time factory floor video walkthroughs.',
  },
  {
    step: '05',
    title: 'Price Negotiation',
    body: 'Mandarin-speaking trade negotiators secure transparent MOQs, tiered volume pricing, warranty terms, and milestone schedules.',
  },
  {
    step: '06',
    title: 'Quality Control Coordination',
    body: 'Pre-production sample inspection, mid-production checks, and pre-shipment defect/quantity audits prior to balance release.',
  },
  {
    step: '07',
    title: 'International Shipping Coordination',
    body: 'Container consolidation, FCL/LCL ocean freight, Ro-Ro machinery transport, air cargo, and customs export documentation.',
  },
];

export function ChinaSourcingPage({
  userProfile,
  whatsappNumber,
  onNavigate,
}: {
  userProfile: UserProfile | null;
  whatsappNumber?: string;
  onNavigate: (page: AppPage) => void;
}) {
  const [form, setForm] = useState({
    clientName: userProfile?.displayName || '',
    clientEmail: userProfile?.email || '',
    company: userProfile?.company || '',
    country: userProfile?.country || 'United States',
    productCategory: 'Industrial Machinery',
    productName: '',
    targetQuantity: '',
    targetBudgetUsd: '',
    specifications: '',
    shippingDestination: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<number | null>(null);
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const waUrl = buildWhatsAppUrl(
      whatsappNumber,
      [
        `Hello Stock'n Sell LLC — China Product Sourcing Inquiry`,
        `Name: ${form.clientName}`,
        `Email: ${form.clientEmail}`,
        form.company ? `Company: ${form.company}` : '',
        `Country: ${form.country}`,
        `Category: ${form.productCategory}`,
        `Product: ${form.productName}`,
        `Quantity: ${form.targetQuantity}`,
        `Budget: ${form.targetBudgetUsd || 'TBD'}`,
        `Destination: ${form.shippingDestination}`,
        `Specs: ${form.specifications}`,
      ]
        .filter(Boolean)
        .join('\n'),
    );
    setSubmittedWaUrl(waUrl);
    openWhatsAppUrl(waUrl);

    const resetFields = () =>
      setForm((prev) => ({
        ...prev,
        productName: '',
        targetQuantity: '',
        targetBudgetUsd: '',
        specifications: '',
        shippingDestination: '',
      }));
    try {
      const res = await optionalAuthFetch('/api/sourcing-requests', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      if (isStaticHostResponse(res)) {
        const id = saveStaticFallbackSubmission('sourcing_requests', form);
        setSubmittedRef(id);
        resetFields();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to submit sourcing request.');
      } else {
        setSubmittedRef(data.request.id);
        resetFields();
      }
    } catch {
      const id = saveStaticFallbackSubmission('sourcing_requests', form);
      setSubmittedRef(id);
      resetFields();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <section className="bg-[#0B192C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#C89B3C] mb-2">China Product Sourcing</p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold max-w-3xl [text-wrap:balance] mb-4">
            Direct Chinese Factory Sourcing, Verification &amp; Export Coordination
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            From commercial goods to turnkey manufacturing plants, we handle factory discovery,
            Mandarin negotiation, quality control, and freight logistics.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-14">
        {/* 7-Stage Sourcing Workflow */}
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
            Seven-Stage Sourcing &amp; Quality Execution
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {SOURCING_STAGES.map((stage) => (
              <div key={stage.step} className="bg-white border border-slate-200 rounded-xl p-6">
                <span className="font-mono text-xs font-bold text-[#EA580C]">{stage.step}</span>
                <h3 className="font-display text-base font-bold text-slate-900 mt-1 mb-2">
                  {stage.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{stage.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Sourcing Request Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">
              Submit Product Sourcing Request
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Provide your target product, specifications, and destination port. Requests save
              directly to your Stock&apos;n Sell project pipeline.
            </p>

            {submittedRef && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 space-y-2.5">
                <p>
                  <strong>Sourcing Request #{submittedRef} Received.</strong> Our China sourcing
                  desk will review your specifications and follow up within 1–2 business days.
                </p>
                {submittedWaUrl && (
                  <a
                    href={submittedWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg"
                  >
                    Continue Sourcing Inquiry on WhatsApp &rarr;
                  </a>
                )}
              </div>
            )}
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.clientName}
                    onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.clientEmail}
                    onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Country *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Product Category *
                  </label>
                  <select
                    value={form.productCategory}
                    onChange={(e) => setForm({ ...form, productCategory: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                  >
                    <option>Industrial Machinery</option>
                    <option>Heavy Equipment &amp; Vehicles</option>
                    <option>Construction Materials</option>
                    <option>Retail &amp; Wholesale Goods</option>
                    <option>Electronics &amp; Solar</option>
                    <option>Packaging &amp; Private Label</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Product / Equipment Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., 2T/hr Cassava Flour Line"
                    value={form.productName}
                    onChange={(e) => setForm({ ...form, productName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Quantity *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., 1 complete line / 2,000 units"
                    value={form.targetQuantity}
                    onChange={(e) => setForm({ ...form, targetQuantity: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Budget (USD)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., $45,000"
                    value={form.targetBudgetUsd}
                    onChange={(e) => setForm({ ...form, targetBudgetUsd: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Destination Port / City *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Houston, TX / Tema, Ghana"
                    value={form.shippingDestination}
                    onChange={(e) => setForm({ ...form, shippingDestination: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Technical Specifications &amp; Requirements *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe capacity, voltage/phase, materials, packaging, certifications..."
                  value={form.specifications}
                  onChange={(e) => setForm({ ...form, specifications: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#EA580C] hover:bg-[#c2410c] text-white text-sm font-semibold rounded-xl transition-colors"
              >
                {submitting ? 'Submitting Sourcing Brief...' : 'Submit Sourcing Request'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#0B192C] text-white rounded-2xl p-6 space-y-4">
              <ShieldCheck className="w-7 h-7 text-[#C89B3C]" />
              <h3 className="font-display text-xl font-bold">
                Why Clients Use Our China Desk
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-200">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#EA580C] mt-0.5 shrink-0" />
                  <span>Direct factory verification before any deposit is wired</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#EA580C] mt-0.5 shrink-0" />
                  <span>Bilingual Mandarin engineering &amp; price negotiation</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#EA580C] mt-0.5 shrink-0" />
                  <span>Sample consolidation &amp; pre-shipment QC inspection</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => onNavigate('packages')}
                className="w-full py-2.5 px-4 bg-[#C89B3C] text-[#0B192C] font-semibold text-xs rounded-xl hover:bg-[#d8ad4d] transition-colors"
              >
                Bundle with Gold or Platinum Package
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <Ship className="w-6 h-6 text-[#0B192C]" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Need Urgent Supplier Interpretation?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Already have a factory lined up and need a Mandarin interpreter for a live call or
                China site visit?
              </p>
              <button
                type="button"
                onClick={() => onNavigate('translation')}
                className="text-xs font-semibold text-[#EA580C] hover:underline"
              >
                Open Translation Calculator &amp; Booking →
              </button>
            </div>
          </div>
        </div>

        {/* High-Resolution Concept Image Visualizer (gemini-nano-banana-3 with 1K / 2K / 4K) */}
        <AiImageStudio />
      </div>
    </div>
  );
}

export function ManufacturingPage({
  solutions,
  whatsappNumber,
  onNavigate,
  onQuoteSolution: _onQuoteSolution,
}: {
  solutions: ManufacturingSolution[];
  whatsappNumber?: string;
  onNavigate: (page: AppPage, param?: string) => void;
  onQuoteSolution: (solution: ManufacturingSolution) => void;
}) {
  return (
    <div className="bg-slate-50 min-h-screen py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold text-[#EA580C] mb-2">Manufacturing Solutions</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
            Industrial Production Lines &amp; Heavy Machinery Showcase
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Explore dedicated equipment categories. Specifications are tailored to your facility
            capacity and updated directly by Stock&apos;n Sell administrators.
          </p>
        </div>

        <div className="space-y-8">
          {solutions.map((item) => (
            <div
              key={item.slug}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
            >
              <div className="lg:col-span-5 min-h-[260px]">
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-[#EA580C]">{item.category}</span>
                  <h2 className="font-display text-2xl font-bold text-slate-900 mt-1 mb-2">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">{item.description}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                    {item.specifications.map((spec) => (
                      <div
                        key={spec.label}
                        className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                      >
                        <span className="text-slate-500 block">{spec.label}</span>
                        <span className="font-semibold text-slate-900">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      whatsappNumber,
                      `Hello Stock'n Sell LLC, I would like a factory quote for ${item.title} (${item.category}).`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 bg-[#EA580C] hover:bg-[#c2410c] text-white text-xs font-semibold rounded-xl"
                  >
                    Request a Quote
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigate('manufacturing-detail', item.slug)}
                    className="px-5 py-2.5 border border-slate-300 text-slate-800 hover:bg-slate-50 text-xs font-semibold rounded-xl"
                  >
                    View Full Specifications
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ManufacturingDetailPage({
  solution,
  whatsappNumber,
  onNavigate,
}: {
  solution: ManufacturingSolution;
  whatsappNumber?: string;
  onNavigate: (page: AppPage) => void;
}) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    country: 'Nigeria',
    targetCapacity: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [sentWaUrl, setSentWaUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleQuote = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const waUrl = buildWhatsAppUrl(
      whatsappNumber,
      [
        `Hello Stock'n Sell LLC — Factory Quote Request: ${solution.title}`,
        `Name: ${form.name}`,
        `Email: ${form.email}`,
        form.phone ? `Phone/WhatsApp: ${form.phone}` : '',
        `Destination Country: ${form.country}`,
        `Target Capacity: ${form.targetCapacity}`,
        `Notes: ${form.message}`,
      ]
        .filter(Boolean)
        .join('\n'),
    );
    setSentWaUrl(waUrl);
    openWhatsAppUrl(waUrl);

    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      country: form.country,
      category: 'Manufacturing Quote',
      subject: `Quote Request: ${solution.title}`,
      message: `Target Capacity / Scope: ${form.targetCapacity}\n\n${form.message}`,
      solutionSlug: solution.slug,
    };
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (isStaticHostResponse(res)) {
        saveStaticFallbackSubmission('inquiries', payload);
        setSent(true);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to submit quote inquiry.');
      } else {
        setSent(true);
      }
    } catch {
      saveStaticFallbackSubmission('inquiries', payload);
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <button
          type="button"
          onClick={() => onNavigate('manufacturing')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Manufacturing Solutions</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 min-h-[300px]">
            <ResilientImage
              src={solution.imageUrl}
              alt={solution.title}
              fallbackTitle={solution.title}
            />
          </div>
          <div className="lg:col-span-6 p-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#EA580C]">
              <Factory className="w-4 h-4" />
              <span>{solution.category}</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900">
              {solution.title}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">{solution.description}</p>

            <div className="pt-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                Key Features
              </h2>
              <ul className="space-y-2 text-sm text-slate-700">
                {solution.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#EA580C] mt-0.5 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-7">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
              Technical Configuration Parameters
            </h2>
            <div className="divide-y divide-slate-200 text-sm">
              {solution.specifications.map((spec) => (
                <div key={spec.label} className="py-3 flex justify-between gap-4">
                  <span className="text-slate-500 font-medium">{spec.label}</span>
                  <span className="text-slate-900 font-semibold text-right">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-7">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
              Request Factory Quote
            </h2>
            <p className="text-xs text-slate-600 mb-5">
              Receive verified OEM line options, FOB/CIF pricing, and engineering layouts.
            </p>
            {sent ? (
              <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 space-y-3">
                <p>
                  <strong>Quote Inquiry Recorded.</strong> Our industrial sourcing engineers will
                  prepare verified manufacturer proposals for {solution.title}.
                </p>
                {sentWaUrl && (
                  <a
                    href={sentWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg"
                  >
                    Continue Quote on WhatsApp &rarr;
                  </a>
                )}
              </div>
            ) : (
              <form onSubmit={handleQuote} className="space-y-3.5">
                {error && (
                  <div className="p-3 rounded-lg bg-red-50 text-xs text-red-700">{error}</div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Work Email *"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Phone / WhatsApp"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Destination Country *"
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Desired Daily/Hourly Output Capacity *"
                  value={form.targetCapacity}
                  onChange={(e) => setForm({ ...form, targetCapacity: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Site power availability, port of discharge, and timeline..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#EA580C] hover:bg-[#c2410c] text-white text-sm font-semibold rounded-xl"
                >
                  {submitting ? 'Submitting Quote Request...' : 'Request a Quote'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
