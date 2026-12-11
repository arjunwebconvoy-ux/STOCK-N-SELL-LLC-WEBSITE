import { useState, type FormEvent } from 'react';
import { Calendar, CheckCircle2, MessageCircle, ShieldCheck, Video } from 'lucide-react';
import { CALENDLY_BOOKING_URL, CORE_SERVICES } from '../data/content.ts';
import {
  buildWhatsAppUrl,
  isStaticHostResponse,
  openWhatsAppUrl,
  saveStaticFallbackSubmission,
} from '../lib/apiSubmit.ts';
import { optionalAuthFetch, signInWithGoogle } from '../lib/firebase.ts';
import type { ContactInfo, UserProfile } from '../types.ts';

export function BookConsultationPage({
  initialServiceSlug,
  initialTopic,
  userProfile,
  contactInfo,
}: {
  initialServiceSlug?: string;
  initialTopic?: string;
  userProfile: UserProfile | null;
  contactInfo: ContactInfo;
}) {
  const [form, setForm] = useState({
    clientName: userProfile?.displayName || '',
    clientEmail: userProfile?.email || '',
    phone: userProfile?.phone || '',
    company: userProfile?.company || '',
    country: userProfile?.country || 'United States',
    serviceSlug: initialServiceSlug || 'business-consulting',
    topic: initialTopic || '',
    preferredDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
    preferredTime: '10:00 AM EST',
    channel: 'zoom' as 'zoom' | 'calendly' | 'whatsapp',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState<{ id: number; meetingLink: string } | null>(null);
  const [bookedWaUrl, setBookedWaUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const buildStaticBooking = () => {
    const id = saveStaticFallbackSubmission('consultations', form);
    const meetingLink =
      form.channel === 'zoom'
        ? `https://zoom.us/j/SNS${id}`
        : form.channel === 'calendly'
          ? contactInfo.calendlyUrl || CALENDLY_BOOKING_URL
          : buildWhatsAppUrl(contactInfo.whatsapp);
    return { id, meetingLink };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const waUrl = buildWhatsAppUrl(
      contactInfo.whatsapp,
      [
        `Hello Stock'n Sell LLC — Consultation Booking Inquiry`,
        `Name: ${form.clientName}`,
        `Email: ${form.clientEmail}`,
        form.phone ? `Phone: ${form.phone}` : '',
        form.company ? `Company: ${form.company}` : '',
        `Country: ${form.country}`,
        `Focus Area: ${form.serviceSlug}`,
        `Channel: ${form.channel.toUpperCase()}`,
        `Topic: ${form.topic}`,
        `Preferred Slot: ${form.preferredDate} at ${form.preferredTime}`,
        form.notes ? `Notes: ${form.notes}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    );
    setBookedWaUrl(waUrl);
    openWhatsAppUrl(waUrl);
    try {
      const res = await optionalAuthFetch('/api/consultations', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      if (isStaticHostResponse(res)) {
        setBooked(buildStaticBooking());
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to book consultation.');
      } else {
        setBooked(data.consultation);
      }
    } catch {
      setBooked(buildStaticBooking());
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#EA580C] mb-2">Book a Consultation</p>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 mb-3">
              Schedule Your Advisory Session
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Connect via Zoom, Calendly, or WhatsApp with our international consulting and China
              sourcing team.
            </p>
          </div>

          <div className="bg-[#0B192C] text-white rounded-2xl p-6 space-y-4 text-sm">
            <h2 className="font-display text-lg font-bold">Direct Scheduling Channels</h2>
            <div className="space-y-3 text-xs text-slate-200">
              <div className="flex items-start gap-2.5">
                <Video className="w-4 h-4 text-[#C89B3C] mt-0.5 shrink-0" />
                <span>Zoom Video Briefing — auto-generated meeting room upon booking</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-[#C89B3C] mt-0.5 shrink-0" />
                <span>Calendly Sync — instant calendar invite coordination</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span>WhatsApp Direct — rapid cross-border voice/chat onboarding</span>
              </div>
            </div>
            <a
              href={contactInfo.calendlyUrl || CALENDLY_BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center py-2.5 bg-[#EA580C] hover:bg-[#c2410c] text-white rounded-xl text-xs font-bold transition-colors"
            >
              Book 30-Min Session on Calendly &rarr;
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          {booked ? (
            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-3">
              <div className="flex items-center gap-2 font-display text-lg font-bold">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Consultation #{booked.id} Scheduled</span>
              </div>
              <p className="text-sm">
                Date: <strong>{form.preferredDate}</strong> at <strong>{form.preferredTime}</strong>{' '}
                via <strong className="uppercase">{form.channel}</strong>
              </p>
              <p className="text-xs">
                Session Link:{' '}
                <a
                  href={booked.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono underline text-emerald-800"
                >
                  {booked.meetingLink}
                </a>
              </p>
              {bookedWaUrl && (
                <a
                  href={bookedWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg"
                >
                  Continue Consultation on WhatsApp &rarr;
                </a>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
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
                    Email *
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
                    Company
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
                    Focus Area
                  </label>
                  <select
                    value={form.serviceSlug}
                    onChange={(e) => setForm({ ...form, serviceSlug: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                  >
                    {CORE_SERVICES.map((svc) => (
                      <option key={svc.slug} value={svc.slug}>
                        {svc.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Meeting Channel
                  </label>
                  <select
                    value={form.channel}
                    onChange={(e) =>
                      setForm({ ...form, channel: e.target.value as 'zoom' | 'calendly' | 'whatsapp' })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                  >
                    <option value="zoom">Zoom Video Meeting</option>
                    <option value="calendly">Calendly Calendar Slot</option>
                    <option value="whatsapp">WhatsApp Call</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Consultation Topic *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Launching cassava flour plant or sourcing packaging OEM"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Preferred Time Slot *
                  </label>
                  <select
                    value={form.preferredTime}
                    onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                  >
                    <option>09:00 AM EST</option>
                    <option>10:00 AM EST</option>
                    <option>11:30 AM EST</option>
                    <option>02:00 PM EST</option>
                    <option>04:00 PM EST</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Additional Background
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#EA580C] hover:bg-[#c2410c] text-white text-sm font-semibold rounded-xl"
              >
                {submitting ? 'Scheduling Session...' : 'Confirm Consultation Booking'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function LoginPage({ onSuccess }: { onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
      onSuccess();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled or failed.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[76vh] flex items-center justify-center px-4 py-16">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#0B192C] text-[#C89B3C] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Stock&apos;n Sell Client &amp; Admin Portal
          </h1>
          <p className="text-sm text-slate-600">
            Sign in securely with your Google account to track consulting packages, product sourcing
            milestones, and scheduled sessions.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full py-3.5 px-5 bg-[#0B192C] hover:bg-[#13294B] text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-3"
        >
          <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
        </button>

        <p className="text-xs text-slate-500 text-center leading-relaxed">
          Authentication and password recovery are managed securely through your Google identity
          session.
        </p>
      </div>
    </div>
  );
}
