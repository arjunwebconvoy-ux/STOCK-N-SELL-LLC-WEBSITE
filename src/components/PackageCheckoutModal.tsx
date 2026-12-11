import { useState, type FormEvent } from 'react';
import { CheckCircle2, CreditCard, ShieldCheck, X } from 'lucide-react';
import {
  buildWhatsAppUrl,
  isStaticHostResponse,
  openWhatsAppUrl,
  saveStaticFallbackSubmission,
} from '../lib/apiSubmit.ts';
import { optionalAuthFetch } from '../lib/firebase.ts';
import type { ConsultingPackage, PackageOrder, UserProfile } from '../types.ts';

interface PackageCheckoutModalProps {
  pkg: ConsultingPackage | null;
  userProfile: UserProfile | null;
  whatsappNumber?: string;
  onClose: () => void;
  onOrderCreated: (order: PackageOrder) => void;
}

export function PackageCheckoutModal({
  pkg,
  userProfile,
  whatsappNumber,
  onClose,
  onOrderCreated,
}: PackageCheckoutModalProps) {
  const [clientName, setClientName] = useState(userProfile?.displayName || '');
  const [clientEmail, setClientEmail] = useState(userProfile?.email || '');
  const [company, setCompany] = useState(userProfile?.company || '');
  const [country, setCountry] = useState(userProfile?.country || 'United States');
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal'>('stripe');
  const [paymentOption, setPaymentOption] = useState<'initial' | 'full'>('initial');
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<PackageOrder | null>(null);
  const [orderWaUrl, setOrderWaUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!pkg) return null;

  const amountDue = paymentOption === 'full' ? pkg.priceUsd : pkg.initialPaymentUsd;
  const remaining = Math.max(0, pkg.priceUsd - amountDue);

  const buildStaticOrder = (): PackageOrder => {
    const payload = {
      packageSlug: pkg.slug,
      packageName: pkg.name,
      clientName,
      clientEmail,
      company,
      country,
      paymentMethod,
      paymentOption,
      amountPaidUsd: amountDue,
      remainingBalanceUsd: remaining,
      status: remaining === 0 ? ('paid_in_full' as const) : ('deposit_paid' as const),
    };
    const id = saveStaticFallbackSubmission('package_orders', payload);
    const prefix = paymentMethod === 'stripe' ? 'STR' : 'PP';
    return {
      id,
      ...payload,
      transactionRef: `${prefix}-STATIC-${id}`,
      createdAt: new Date().toISOString(),
    };
  };

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const waUrl = buildWhatsAppUrl(
      whatsappNumber,
      [
        `Hello Stock'n Sell LLC — Package Enrollment Inquiry: ${pkg.name}`,
        `Payment Option: ${paymentOption === 'full' ? 'Full Payment' : 'Initial Deposit'} ($${amountDue.toLocaleString()} USD via ${paymentMethod.toUpperCase()})`,
        `Name: ${clientName}`,
        `Email: ${clientEmail}`,
        company ? `Company: ${company}` : '',
        `Country: ${country}`,
      ]
        .filter(Boolean)
        .join('\n'),
    );
    setOrderWaUrl(waUrl);
    openWhatsAppUrl(waUrl);
    try {
      const res = await optionalAuthFetch('/api/package-orders', {
        method: 'POST',
        body: JSON.stringify({
          packageSlug: pkg.slug,
          clientName,
          clientEmail,
          company,
          country,
          paymentMethod,
          paymentOption,
        }),
      });
      if (isStaticHostResponse(res)) {
        const order = buildStaticOrder();
        setCompletedOrder(order);
        onOrderCreated(order);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Checkout could not be completed.');
      } else {
        setCompletedOrder(data.order);
        onOrderCreated(data.order);
      }
    } catch {
      const order = buildStaticOrder();
      setCompletedOrder(order);
      onOrderCreated(order);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full overflow-hidden shadow-xl my-8">
        <div className="bg-[#0B192C] text-white px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#C89B3C]">Consulting Package Checkout</p>
            <h3 className="font-display text-xl font-bold">{pkg.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {completedOrder ? (
            <div className="space-y-5">
              <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-2">
                <div className="flex items-center gap-2 font-display text-lg font-bold">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Package Enrollment Confirmed</span>
                </div>
                <p className="text-sm">
                  Reference:{' '}
                  <strong className="font-mono">{completedOrder.transactionRef}</strong>
                </p>
                <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                  <div>
                    <span className="text-emerald-700 block">Amount Recorded</span>
                    <span className="font-mono font-bold text-sm tabular-nums">
                      ${completedOrder.amountPaidUsd.toLocaleString()} USD
                    </span>
                  </div>
                  <div>
                    <span className="text-emerald-700 block">Remaining Balance</span>
                    <span className="font-mono font-bold text-sm tabular-nums">
                      ${completedOrder.remainingBalanceUsd.toLocaleString()} USD
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                {orderWaUrl && (
                  <a
                    href={orderWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl text-center"
                  >
                    Confirm on WhatsApp &rarr;
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 bg-[#0B192C] text-white text-sm font-semibold rounded-xl"
                >
                  Return to Platform
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleCheckout} className="space-y-5">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 text-xs text-red-700">{error}</div>
              )}

              {/* Payment Schedule Selection */}
              {pkg.remainingBalanceUsd > 0 && (
                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-2">
                    Payment Schedule
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentOption('initial')}
                      className={`p-3 rounded-xl border text-left text-xs ${
                        paymentOption === 'initial'
                          ? 'border-[#EA580C] bg-orange-50/70 text-slate-900'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <span className="font-semibold block">Initial Deposit</span>
                      <span className="font-mono text-sm font-bold text-[#0B192C] tabular-nums">
                        ${pkg.initialPaymentUsd.toLocaleString()} now
                      </span>
                      <span className="block text-[11px] text-slate-500 mt-0.5">
                        ${pkg.remainingBalanceUsd.toLocaleString()} balance later
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentOption('full')}
                      className={`p-3 rounded-xl border text-left text-xs ${
                        paymentOption === 'full'
                          ? 'border-[#EA580C] bg-orange-50/70 text-slate-900'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <span className="font-semibold block">Pay in Full</span>
                      <span className="font-mono text-sm font-bold text-[#0B192C] tabular-nums">
                        ${pkg.priceUsd.toLocaleString()} total
                      </span>
                      <span className="block text-[11px] text-slate-500 mt-0.5">
                        $0 remaining balance
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* Payment Method */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-2">
                  Payment Gateway
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('stripe')}
                    className={`py-2.5 px-4 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 ${
                      paymentMethod === 'stripe'
                        ? 'bg-[#0B192C] text-white border-[#0B192C]'
                        : 'border-slate-300 text-slate-700'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Stripe Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('paypal')}
                    className={`py-2.5 px-4 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 ${
                      paymentMethod === 'paypal'
                        ? 'bg-[#0B192C] text-white border-[#0B192C]'
                        : 'border-slate-300 text-slate-700'
                    }`}
                  >
                    <span>PayPal Checkout</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Country *
                  </label>
                  <input
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between text-sm">
                <div>
                  <span className="font-semibold text-slate-900 block">Due Today</span>
                  <span className="text-xs text-slate-500">
                    Remaining balance: ${remaining.toLocaleString()} USD
                  </span>
                </div>
                <span className="font-display text-2xl font-extrabold text-[#0B192C] tabular-nums">
                  ${amountDue.toLocaleString()}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#EA580C] hover:bg-[#c2410c] text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Confirming Enrollment...'
                    : `Complete ${paymentMethod === 'stripe' ? 'Stripe' : 'PayPal'} Payment ($${amountDue.toLocaleString()})`}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
