import { Calendar, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import { PackagesSection } from '../components/PackagesSection.tsx';
import { CALENDLY_BOOKING_URL } from '../data/content.ts';
import { buildWhatsAppUrl } from '../lib/apiSubmit.ts';
import type { AppPage, ConsultingPackage } from '../types.ts';

interface PackagesPageProps {
  packages: ConsultingPackage[];
  calendlyUrl?: string;
  whatsappNumber?: string;
  onSelectPackage: (pkg: ConsultingPackage) => void;
  onNavigate: (page: AppPage, param?: string) => void;
}

const ENGAGEMENT_PHASES = [
  {
    step: '01. Initial Deposit & Discovery',
    detail:
      'Enroll online with full payment (Silver) or a 50% milestone deposit (Gold $750 / Platinum $1,250) via Stripe or PayPal. We immediately schedule your first discovery call and assign a lead trade advisor.',
  },
  {
    step: '02. Research, Sourcing & Interpretation',
    detail:
      'Our team prepares market projections, identifies and vets Chinese manufacturers across your selected categories, and provides live Mandarin business interpretation on supplier calls.',
  },
  {
    step: '03. Execution & Milestone Settlement',
    detail:
      'Review factory shortlists, coordinate samples or pre-shipment quality control, and settle the remaining Gold or Platinum balance upon delivery of agreed research and sourcing milestones.',
  },
];

const PACKAGE_FAQS = [
  {
    q: 'Can I upgrade from Silver to Gold or Platinum after my initial session?',
    a: 'Yes. Clients who start with the Silver Package ($500) can credit their full Silver fee toward Gold or Platinum within 14 days of their initial discovery consultation.',
  },
  {
    q: 'How are the split payments structured for Gold and Platinum?',
    a: 'Gold requires $750 at enrollment with the remaining $750 due after market research and initial supplier shortlists are presented. Platinum requires $1,250 upfront with $1,250 due prior to factory inspection coordination.',
  },
  {
    q: 'Are factory samples or third-party lab fees included in the package fee?',
    a: 'Package fees cover our consulting hours, supplier verification, Mandarin interpretation, and coordination. Physical product samples, shipping courier charges, and factory equipment deposits are paid directly at cost.',
  },
  {
    q: 'How do I book my consultation hours once enrolled?',
    a: 'You receive a confirmation reference immediately after checkout and can reserve time slots directly through our 30-minute Calendly scheduler or from your Client Dashboard.',
  },
];

export function PackagesPage({
  packages,
  calendlyUrl = CALENDLY_BOOKING_URL,
  whatsappNumber,
  onSelectPackage,
  onNavigate: _onNavigate,
}: PackagesPageProps) {
  const bookingHref = calendlyUrl || CALENDLY_BOOKING_URL;

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Executive Header Band */}
      <section className="bg-[#061838] text-white border-b border-slate-800">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs font-semibold tracking-wide text-[#FBBF24]">
              Consulting &amp; Sourcing Packages
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] [text-wrap:balance]">
              Structured Advisory Packages for Global Trade Execution
            </h1>
            <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
              Select a transparent engagement tier matched to your venture stage. Every package
              combines structured business planning, Chinese manufacturer verification, and
              follow-up support without hidden broker commissions.
            </p>
          </div>

          <div className="lg:col-span-4 lg:text-right">
            <div className="inline-flex flex-col sm:flex-row lg:flex-col gap-3 w-full sm:w-auto">
              <a
                href={bookingHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#EA580C] hover:bg-[#c2410c] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule 30-Min Advisory Call</span>
              </a>
              <a
                href={buildWhatsAppUrl(
                  whatsappNumber,
                  "Hello Stock'n Sell LLC, I would like to inquire about a Custom Enterprise Consulting Retainer.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-5 py-3 border border-white/25 hover:bg-white/10 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
              >
                Request Custom Enterprise Retainer
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Packages Grid & Comparison Matrix */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <PackagesSection packages={packages} onSelectPackage={onSelectPackage} />
      </section>

      {/* Milestone Billing & Engagement Process */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#EA580C] mb-1.5">
              Engagement &amp; Payment Structure
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#061838]">
              How Package Onboarding &amp; Milestone Payments Work
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2 border-t border-slate-200">
            {ENGAGEMENT_PHASES.map((phase) => (
              <div key={phase.step} className="pt-6 space-y-2.5">
                <h3 className="font-display text-base font-bold text-[#061838]">{phase.step}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{phase.detail}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200 text-sm text-slate-700">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#061838] mt-1 shrink-0" />
              <span>Direct factory introductions with zero hidden vendor kickbacks</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#EA580C] mt-1 shrink-0" />
              <span>Stripe Card and PayPal split-deposit checkout available</span>
            </div>
            <div className="flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-[#061838] mt-1 shrink-0" />
              <span>Written deliverables tracked inside your Client Portal</span>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold text-[#EA580C] mb-1.5">Package Questions</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#061838]">
            Common Client Questions Before Enrolling
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PACKAGE_FAQS.map((item) => (
            <div key={item.q} className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
              <h3 className="font-display text-base font-bold text-[#061838]">{item.q}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
