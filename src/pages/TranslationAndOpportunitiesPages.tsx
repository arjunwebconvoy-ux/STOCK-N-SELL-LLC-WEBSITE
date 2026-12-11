import { useMemo, useState, type FormEvent } from 'react';
import { Calculator, CheckCircle2, Languages, Search } from 'lucide-react';
import { TRANSLATION_TIERS } from '../data/content.ts';
import {
  buildWhatsAppUrl,
  isStaticHostResponse,
  openWhatsAppUrl,
  saveStaticFallbackSubmission,
} from '../lib/apiSubmit.ts';
import { optionalAuthFetch } from '../lib/firebase.ts';
import type { BusinessOpportunity, UserProfile } from '../types.ts';

export function TranslationPage({
  userProfile,
  whatsappNumber,
}: {
  userProfile: UserProfile | null;
  whatsappNumber?: string;
}) {
  const [selectedTierId, setSelectedTierId] = useState<string>(TRANSLATION_TIERS[0].id);
  const [units, setUnits] = useState<number>(3);
  const [languagePair, setLanguagePair] = useState('English ↔ Mandarin Chinese');
  const [form, setForm] = useState({
    clientName: userProfile?.displayName || '',
    clientEmail: userProfile?.email || '',
    phone: userProfile?.phone || '',
    locationCity: 'Online / Remote (Zoom)',
    preferredDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState<{ id: number; estimatedCostUsd: number } | null>(
    null,
  );
  const [bookedWaUrl, setBookedWaUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedTier =
    TRANSLATION_TIERS.find((t) => t.id === selectedTierId) ?? TRANSLATION_TIERS[0];
  const estimatedCost = selectedTier.rateUsd * Math.max(1, units);

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const payload = {
      ...form,
      serviceType: selectedTier.id,
      languagePair,
      units: Math.max(1, units),
    };
    const waUrl = buildWhatsAppUrl(
      whatsappNumber,
      [
        `Hello Stock'n Sell LLC — Chinese Translation Booking Inquiry`,
        `Service: ${selectedTier.title}`,
        `Language Pair: ${languagePair}`,
        `Units: ${Math.max(1, units)} ($${estimatedCost.toLocaleString()} USD est.)`,
        `Name: ${form.clientName}`,
        `Email: ${form.clientEmail}`,
        form.phone ? `Phone: ${form.phone}` : '',
        `City/Platform: ${form.locationCity}`,
        `Preferred Date: ${form.preferredDate}`,
        form.notes ? `Notes: ${form.notes}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    );
    setBookedWaUrl(waUrl);
    openWhatsAppUrl(waUrl);
    try {
      const res = await optionalAuthFetch('/api/translation-bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (isStaticHostResponse(res)) {
        const id = saveStaticFallbackSubmission('translation_bookings', {
          ...payload,
          estimatedCostUsd: estimatedCost,
        });
        setBookingResult({ id, estimatedCostUsd: estimatedCost });
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to schedule translation service.');
      } else {
        setBookingResult(data.booking);
      }
    } catch {
      const id = saveStaticFallbackSubmission('translation_bookings', {
        ...payload,
        estimatedCostUsd: estimatedCost,
      });
      setBookingResult({ id, estimatedCostUsd: estimatedCost });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <section className="bg-[#0B192C] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <p className="text-xs font-semibold text-[#C89B3C] mb-2">Translation Services</p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold max-w-3xl [text-wrap:balance] mb-4">
            Chinese Business Interpretation &amp; Technical Document Translation
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Eliminate specification misunderstandings during factory visits, Zoom negotiations, and
            contract reviews. Calculate your estimate and book online.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        {/* 6 Service Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TRANSLATION_TIERS.map((tier) => {
            const active = tier.id === selectedTierId;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedTierId(tier.id)}
                className={`text-left p-6 rounded-2xl border transition-colors ${
                  active
                    ? 'bg-[#0B192C] text-white border-[#C89B3C]'
                    : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <Languages className={`w-5 h-5 ${active ? 'text-[#C89B3C]' : 'text-[#EA580C]'}`} />
                  <span
                    className={`font-mono text-sm font-bold tabular-nums ${
                      active ? 'text-[#C89B3C]' : 'text-[#0B192C]'
                    }`}
                  >
                    ${tier.rateUsd} / {tier.unitName}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold mb-1.5">{tier.title}</h2>
                <p className={`text-xs leading-relaxed ${active ? 'text-slate-300' : 'text-slate-600'}`}>
                  {tier.summary}
                </p>
              </button>
            );
          })}
        </div>

        {/* Interactive Calculator & Booking Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-2.5">
              <Calculator className="w-5 h-5 text-[#EA580C]" />
              <h2 className="font-display text-xl font-bold text-slate-900">
                Interactive Pricing Calculator
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Service Type
                </label>
                <select
                  value={selectedTierId}
                  onChange={(e) => setSelectedTierId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                >
                  {TRANSLATION_TIERS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} (${t.rateUsd}/{t.unitName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Language Pair
                </label>
                <select
                  value={languagePair}
                  onChange={(e) => setLanguagePair(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                >
                  <option>English ↔ Mandarin Chinese</option>
                  <option>French ↔ Mandarin Chinese</option>
                  <option>Spanish ↔ Mandarin Chinese</option>
                  <option>English ↔ Cantonese</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Quantity ({selectedTier.unitLabel})
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={units}
                  onChange={(e) => setUnits(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-xl"
                />
              </div>
            </div>

            <div className="bg-[#0B192C] text-white rounded-xl p-5 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-300 block">Estimated Total</span>
                <span className="text-xs text-[#C89B3C]">
                  {units} × ${selectedTier.rateUsd} ({selectedTier.unitName})
                </span>
              </div>
              <span className="font-display text-3xl font-extrabold tabular-nums">
                ${estimatedCost.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
              Book Interpretation or Translation
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Reserve your interpreter session or upload scope details for technical document
              translation.
            </p>

            {bookingResult ? (
              <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Translation Booking #{bookingResult.id} Confirmed</span>
                </div>
                <p>
                  Estimated Total: <strong className="font-mono">${bookingResult.estimatedCostUsd}</strong>{' '}
                  USD. Our bilingual coordinator will send session calendar details to{' '}
                  {form.clientEmail}.
                </p>
                {bookedWaUrl && (
                  <a
                    href={bookedWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg mt-2"
                  >
                    Send Booking Details on WhatsApp &rarr;
                  </a>
                )}
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-4">
                {error && (
                  <div className="p-3 rounded-lg bg-red-50 text-xs text-red-700">{error}</div>
                )}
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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      City / Platform *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.locationCity}
                      onChange={(e) => setForm({ ...form, locationCity: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Preferred Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={form.preferredDate}
                      onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Session Agenda / Document Context
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Supplier names, negotiation topics, factory city in China, or document page count..."
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#EA580C] hover:bg-[#c2410c] text-white text-sm font-semibold rounded-xl"
                >
                  {submitting
                    ? 'Submitting Booking...'
                    : `Confirm Booking Estimate ($${estimatedCost.toLocaleString()})`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function OpportunitiesPage({
  opportunities,
  whatsappNumber,
  onBookForOpportunity: _onBookForOpportunity,
}: {
  opportunities: BusinessOpportunity[];
  whatsappNumber?: string;
  onBookForOpportunity: (title: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [countryFilter, setCountryFilter] = useState('All');
  const [investmentFilter, setInvestmentFilter] = useState('All');

  const industries = useMemo(
    () => ['All', ...Array.from(new Set(opportunities.map((o) => o.industry)))],
    [opportunities],
  );
  const countries = useMemo(
    () => ['All', ...Array.from(new Set(opportunities.map((o) => o.country)))],
    [opportunities],
  );

  const filtered = useMemo(() => {
    return opportunities.filter((opp) => {
      const matchesQuery =
        !query.trim() ||
        opp.title.toLowerCase().includes(query.toLowerCase()) ||
        opp.marketPotential.toLowerCase().includes(query.toLowerCase()) ||
        opp.category.toLowerCase().includes(query.toLowerCase());
      const matchesIndustry = industryFilter === 'All' || opp.industry === industryFilter;
      const matchesCountry = countryFilter === 'All' || opp.country === countryFilter;

      let matchesBudget = true;
      if (investmentFilter === 'under-50k') {
        matchesBudget = opp.estimatedCapitalMinUsd < 50000;
      } else if (investmentFilter === '50k-150k') {
        matchesBudget = opp.estimatedCapitalMaxUsd >= 50000 && opp.estimatedCapitalMinUsd <= 150000;
      } else if (investmentFilter === 'over-150k') {
        matchesBudget = opp.estimatedCapitalMaxUsd > 150000;
      }
      return matchesQuery && matchesIndustry && matchesCountry && matchesBudget;
    });
  }, [opportunities, query, industryFilter, countryFilter, investmentFilter]);

  return (
    <div className="bg-slate-50 min-h-screen py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#EA580C] mb-2">Business Opportunities</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
            Searchable Global Opportunity Directory
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Filter vetted cross-border ventures by industry, capital range, and region. All figures
            are research-based planning estimates, not guaranteed financial returns.
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sectors or products..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
          <select
            value={industryFilter}
            onChange={(e) => setIndustryFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
          >
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                Industry: {ind}
              </option>
            ))}
          </select>
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
          >
            {countries.map((c) => (
              <option key={c} value={c}>
                Region: {c}
              </option>
            ))}
          </select>
          <select
            value={investmentFilter}
            onChange={(e) => setInvestmentFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
          >
            <option value="All">Investment: All Ranges</option>
            <option value="under-50k">Under $50,000 min</option>
            <option value="50k-150k">$50,000 – $150,000</option>
            <option value="over-150k">Over $150,000 scale</option>
          </select>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <p className="text-sm text-slate-600 mb-3">
              No opportunities match your active filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setIndustryFilter('All');
                setCountryFilter('All');
                setInvestmentFilter('All');
              }}
              className="px-4 py-2 text-xs font-semibold bg-[#0B192C] text-white rounded-lg"
            >
              Reset Directory Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((opp) => (
              <div
                key={opp.slug}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs text-slate-500 mb-2">
                    <span>{opp.industry}</span>
                    <span className="mx-1.5">·</span>
                    <span>{opp.category}</span>
                    <span className="mx-1.5">·</span>
                    <span>{opp.country}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
                    {opp.title}
                  </h2>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 mb-4">
                    <span className="text-xs text-slate-500 block">
                      Estimated Startup Capital
                    </span>
                    <span className="font-mono text-sm font-bold text-[#0B192C] tabular-nums">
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
                      <strong className="text-slate-900">Sourcing Possibilities:</strong>{' '}
                      {opp.sourcingNotes}
                    </p>
                    <p>
                      <strong className="text-slate-900">Operational Risks:</strong>{' '}
                      {opp.riskNotes}
                    </p>
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
                  <p className="text-[11px] text-slate-500">{opp.disclaimer}</p>
                  <a
                    href={buildWhatsAppUrl(
                      whatsappNumber,
                      `Hello Stock'n Sell LLC, I would like to inquire about evaluating this business opportunity: ${opp.title} (${opp.industry}, ${opp.country}).`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-center w-full py-2.5 bg-[#0B192C] hover:bg-[#13294B] text-white text-xs font-semibold rounded-xl transition-colors"
                  >
                    Evaluate This Opportunity
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
