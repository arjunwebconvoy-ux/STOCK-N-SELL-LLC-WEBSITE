import { Check, Minus } from 'lucide-react';
import type { ConsultingPackage } from '../types.ts';

interface PackagesSectionProps {
  packages: ConsultingPackage[];
  onSelectPackage: (pkg: ConsultingPackage) => void;
}

export function PackagesSection({ packages, onSelectPackage }: PackagesSectionProps) {
  const comparisonRows = [
    {
      feature: 'Total Consultation Hours',
      silver: '2 hours',
      gold: '5 hours',
      platinum: '10 hours',
    },
    {
      feature: 'Business Discovery & Roadmap',
      silver: 'Included',
      gold: 'Included',
      platinum: 'Included',
    },
    {
      feature: 'Market Research & Projections',
      silver: 'Preliminary',
      gold: 'Detailed',
      platinum: 'Detailed',
    },
    {
      feature: 'Product Categories Researched',
      silver: '1 category',
      gold: '3 categories',
      platinum: '5 categories',
    },
    {
      feature: 'Verified Supplier Identifications',
      silver: '—',
      gold: '5 suppliers',
      platinum: '10 suppliers',
    },
    {
      feature: 'Chinese Interpretation Hours',
      silver: '—',
      gold: '3 hours',
      platinum: '10 hours',
    },
    {
      feature: 'Formal Business Plan',
      silver: '—',
      gold: '—',
      platinum: 'Included',
    },
    {
      feature: 'Factory Visit, Sample & QC Coordination',
      silver: '—',
      gold: '—',
      platinum: 'Included',
    },
    {
      feature: 'Post-Consultation Follow-Up Window',
      silver: '7 days (1 hr)',
      gold: '15 days (2 hrs)',
      platinum: '30 days (10 hrs)',
    },
    {
      feature: 'Initial Payment / Remaining Balance',
      silver: '$500 / $0',
      gold: '$750 / $750',
      platinum: '$1,250 / $1,250',
    },
  ];

  const getTierPresentation = (slug: string) => {
    if (slug === 'gold') {
      return {
        kicker: 'Tier 02 · Recommended',
        kickerColor: 'text-[#B45309]',
        wrapper: 'bg-white border-2 border-[#D97706] shadow-sm',
        cta: 'bg-[#EA580C] hover:bg-[#c2410c] text-white',
        ctaLabel: 'Select Gold Package',
      };
    }
    if (slug === 'platinum') {
      return {
        kicker: 'Tier 03 · Full Execution',
        kickerColor: 'text-[#0E3B8C]',
        wrapper: 'bg-[#061838] text-white border border-[#061838]',
        cta: 'bg-white hover:bg-slate-100 text-[#061838]',
        ctaLabel: 'Select Platinum Package',
      };
    }
    return {
      kicker: 'Tier 01 · Discovery',
      kickerColor: 'text-slate-500',
      wrapper: 'bg-white border border-slate-200',
      cta: 'bg-[#061838] hover:bg-[#0A2540] text-white',
      ctaLabel: 'Select Silver Package',
    };
  };

  return (
    <div className="space-y-14">
      {/* Three Clean Corporate Package Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {packages.map((pkg) => {
          const style = getTierPresentation(pkg.slug);
          const isDark = pkg.slug === 'platinum';
          return (
            <div
              key={pkg.slug}
              className={`rounded-xl p-7 sm:p-8 flex flex-col justify-between transition-colors ${style.wrapper}`}
            >
              <div>
                <p className={`text-xs font-semibold tracking-wide mb-2 ${style.kickerColor}`}>
                  {isDark ? (
                    <span className="text-[#FBBF24]">{style.kicker}</span>
                  ) : (
                    style.kicker
                  )}
                </p>

                <h3
                  className={`font-display text-2xl font-bold tracking-tight ${
                    isDark ? 'text-white' : 'text-[#061838]'
                  }`}
                >
                  {pkg.name}
                </h3>
                <p
                  className={`text-sm mt-1 leading-snug ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {pkg.tagline}
                </p>

                <div
                  className={`mt-6 pb-6 border-b ${
                    isDark ? 'border-white/15' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`font-display text-4xl font-extrabold tabular-nums ${
                        isDark ? 'text-white' : 'text-[#061838]'
                      }`}
                    >
                      ${pkg.priceUsd.toLocaleString()}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        isDark ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      USD · {pkg.billingType === 'monthly' ? 'per month' : 'one-time engagement'}
                    </span>
                  </div>
                  <p
                    className={`mt-2 text-xs font-mono tabular-nums ${
                      isDark ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    Initial deposit ${pkg.initialPaymentUsd.toLocaleString()}
                    {' · '}
                    Balance ${pkg.remainingBalanceUsd.toLocaleString()}
                  </p>
                </div>

                <ul className="mt-6 space-y-3 text-sm">
                  {pkg.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5">
                      <Check
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          isDark ? 'text-[#FBBF24]' : 'text-[#EA580C]'
                        }`}
                      />
                      <span
                        className={`leading-snug ${
                          isDark ? 'text-slate-100' : 'text-slate-700'
                        }`}
                      >
                        {benefit}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectPackage(pkg)}
                  className={`w-full py-3 px-5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${style.cta}`}
                >
                  {style.ctaLabel}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Complete Scope Comparison Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50">
          <div>
            <h3 className="font-display text-lg font-bold text-[#061838]">
              Scope &amp; Deliverable Comparison
            </h3>
            <p className="text-xs text-slate-600">
              Side-by-side advisory hours, supplier identifications, interpretation coverage, and
              payment milestones.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-600">
            Stripe &amp; PayPal Supported
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-[#061838] bg-white">
                <th className="py-3.5 px-6 font-semibold">Deliverable / Scope</th>
                <th className="py-3.5 px-4 font-semibold tabular-nums">Silver ($500)</th>
                <th className="py-3.5 px-4 font-semibold text-[#B45309] tabular-nums">
                  Gold ($1,500)
                </th>
                <th className="py-3.5 px-4 font-semibold text-[#061838] tabular-nums">
                  Platinum ($2,500)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {comparisonRows.map((row) => (
                <tr key={row.feature} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-6 font-medium text-slate-900">{row.feature}</td>
                  {[row.silver, row.gold, row.platinum].map((val, idx) => (
                    <td key={idx} className="py-3.5 px-4 text-slate-700 tabular-nums">
                      {val === '—' ? (
                        <Minus className="w-4 h-4 text-slate-300" aria-label="Not included" />
                      ) : (
                        <span className={idx === 1 ? 'font-semibold text-[#061838]' : ''}>
                          {val}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
