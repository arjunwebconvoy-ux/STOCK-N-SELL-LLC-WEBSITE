import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, LogOut, Package, Ship, User } from 'lucide-react';
import { AiImageStudio } from '../components/AiImageStudio.tsx';
import { CALENDLY_BOOKING_URL } from '../data/content.ts';
import { authFetch, logOut } from '../lib/firebase.ts';
import type {
  AppPage,
  Consultation,
  PackageOrder,
  SourcingRequest,
  TranslationBooking,
  UserProfile,
} from '../types.ts';

interface ClientPortalData {
  user: UserProfile;
  orders: PackageOrder[];
  consultations: Consultation[];
  sourcingRequests: SourcingRequest[];
  translationBookings: TranslationBooking[];
}

export function ClientDashboardPage({
  onNavigate,
  onProfileUpdated,
  onSignedOut,
  calendlyUrl = CALENDLY_BOOKING_URL,
}: {
  onNavigate: (page: AppPage) => void;
  onProfileUpdated: (user: UserProfile) => void;
  onSignedOut: () => void;
  calendlyUrl?: string;
}) {
  const bookingHref = calendlyUrl || CALENDLY_BOOKING_URL;
  const [data, setData] = useState<ClientPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'sourcing' | 'studio' | 'profile'>('overview');
  const [profileForm, setProfileForm] = useState({
    displayName: '',
    company: '',
    country: '',
    phone: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const loadPortal = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/me');
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Unable to load dashboard.');
      } else {
        setData(json);
        setProfileForm({
          displayName: json.user.displayName || '',
          company: json.user.company || '',
          country: json.user.country || '',
          phone: json.user.phone || '',
        });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to connect to portal.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortal();
  }, []);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      const res = await authFetch('/api/me', {
        method: 'PATCH',
        body: JSON.stringify(profileForm),
      });
      const json = await res.json();
      if (res.ok && json.user) {
        setData((prev) => (prev ? { ...prev, user: json.user } : prev));
        onProfileUpdated(json.user);
        setProfileSaved(true);
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    await logOut();
    onSignedOut();
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-4">
        <div className="h-10 w-64 bg-slate-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-4">
          {error || 'Please sign in to access your Client Portal.'}
        </p>
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="px-5 py-2.5 bg-[#0B192C] text-white text-sm font-semibold rounded-xl"
        >
          Go to Client Login
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Header Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#EA580C]">Client Execution Portal</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Welcome, {data.user.displayName || data.user.email}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {data.user.email}
              {data.user.company ? ` · ${data.user.company}` : ''}
              {data.user.country ? ` · ${data.user.country}` : ''}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {data.user.role === 'admin' && (
              <button
                type="button"
                onClick={() => onNavigate('admin-dashboard')}
                className="px-4 py-2 text-xs font-semibold bg-[#C89B3C] text-[#0B192C] rounded-lg"
              >
                Open Admin Console
              </button>
            )}
            <a
              href={bookingHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-xs font-semibold bg-[#EA580C] hover:bg-[#c2410c] text-white rounded-lg"
            >
              Book Consultation
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-xl p-1.5 w-fit">
          {[
            { id: 'overview' as const, label: 'Packages & Bookings' },
            { id: 'sourcing' as const, label: `Sourcing Projects (${data.sourcingRequests.length})` },
            { id: 'studio' as const, label: 'Concept Visual Studio (1K–4K)' },
            { id: 'profile' as const, label: 'Company Profile' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                tab === item.id
                  ? 'bg-[#0B192C] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="space-y-8">
            {/* Summary Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
                  <span>Active Consulting Packages</span>
                  <Package className="w-4 h-4 text-[#EA580C]" />
                </div>
                <span className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                  {data.orders.length}
                </span>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
                  <span>Sourcing Requests</span>
                  <Ship className="w-4 h-4 text-[#0B192C]" />
                </div>
                <span className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                  {data.sourcingRequests.length}
                </span>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
                  <span>Scheduled Consultations</span>
                  <Calendar className="w-4 h-4 text-[#C89B3C]" />
                </div>
                <span className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                  {data.consultations.length}
                </span>
              </div>
            </div>

            {/* Package Orders Table */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Consulting Packages &amp; Payment Ledger
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('packages')}
                  className="text-xs font-semibold text-[#EA580C] hover:underline"
                >
                  + Add Package
                </button>
              </div>
              {data.orders.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-600">
                  No consulting packages purchased yet. Select Silver, Gold, or Platinum to begin.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                      <tr>
                        <th className="py-3 px-6">Package</th>
                        <th className="py-3 px-4">Method</th>
                        <th className="py-3 px-4">Paid</th>
                        <th className="py-3 px-4">Remaining</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Reference</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {data.orders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3.5 px-6 font-semibold text-slate-900">
                            {ord.packageName}
                          </td>
                          <td className="py-3.5 px-4 uppercase text-xs text-slate-600">
                            {ord.paymentMethod}
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums">
                            ${ord.amountPaidUsd.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums">
                            ${ord.remainingBalanceUsd.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-xs font-medium text-emerald-700">
                            {ord.status.replace(/_/g, ' ')}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-500">
                            {ord.transactionRef}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Consultations & Translations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Scheduled Consultations
                </h2>
                {data.consultations.length === 0 ? (
                  <p className="text-sm text-slate-500">No consultations scheduled yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {data.consultations.map((c) => (
                      <div key={c.id} className="py-3 text-sm space-y-1">
                        <div className="flex justify-between font-semibold text-slate-900">
                          <span>{c.topic}</span>
                          <span className="font-mono text-xs text-slate-500">
                            {c.preferredDate}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {c.preferredTime} · {c.channel.toUpperCase()} · Status: {c.status}
                        </p>
                        {c.meetingLink && (
                          <a
                            href={c.meetingLink}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-mono text-[#EA580C] hover:underline"
                          >
                            {c.meetingLink}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Translation Bookings
                </h2>
                {data.translationBookings.length === 0 ? (
                  <p className="text-sm text-slate-500">No translation bookings yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {data.translationBookings.map((tb) => (
                      <div key={tb.id} className="py-3 text-sm space-y-1">
                        <div className="flex justify-between font-semibold text-slate-900">
                          <span>{tb.serviceType.replace(/_/g, ' ')}</span>
                          <span className="font-mono tabular-nums">${tb.estimatedCostUsd}</span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {tb.languagePair} · {tb.preferredDate} · Status: {tb.status}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'sourcing' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Product Sourcing Pipeline
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('sourcing')}
                className="px-4 py-2 text-xs font-semibold bg-[#EA580C] text-white rounded-lg"
              >
                + New Sourcing Request
              </button>
            </div>
            {data.sourcingRequests.length === 0 ? (
              <p className="text-sm text-slate-600 py-6">
                No product sourcing requests submitted under your account yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {data.sourcingRequests.map((req) => (
                  <div key={req.id} className="py-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {req.productName}
                      </h3>
                      <span className="font-mono text-xs font-semibold text-[#EA580C] uppercase">
                        Stage: {req.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {req.productCategory} · Qty: {req.targetQuantity} · Destination:{' '}
                      {req.shippingDestination}
                    </p>
                    <p className="text-xs text-slate-700 bg-slate-50 rounded-lg p-3">
                      {req.specifications}
                    </p>
                    {req.assignedNotes && (
                      <p className="text-xs text-[#0B192C] font-medium">
                        Advisor Update: {req.assignedNotes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'studio' && <AiImageStudio />}

        {tab === 'profile' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-2xl">
            <div className="flex items-center gap-2 mb-5">
              <User className="w-5 h-5 text-[#EA580C]" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Company &amp; Account Profile
              </h2>
            </div>
            {profileSaved && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-50 text-xs text-emerald-800">
                Profile updated successfully.
              </div>
            )}
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.displayName}
                  onChange={(e) => setProfileForm({ ...profileForm, displayName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={profileForm.company}
                  onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={profileForm.country}
                    onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 bg-[#0B192C] text-white text-sm font-semibold rounded-xl"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
