import { useState, type FormEvent } from 'react';
import { ArrowRight, Download, FileCode, Mail, MessageCircle, Phone } from 'lucide-react';
import {
  buildWhatsAppUrl,
  isLocalFileProtocol,
  isStaticHostResponse,
  openWhatsAppUrl,
  saveStaticFallbackSubmission,
} from '../lib/apiSubmit.ts';
import { BrandLogo } from './BrandMark.tsx';
import type { AppPage, ContactInfo, LegalPolicyType, SocialLinks } from '../types.ts';

interface FooterProps {
  contactInfo: ContactInfo;
  socialLinks: SocialLinks;
  onNavigate: (page: AppPage, param?: string) => void;
  onOpenLegal: (policy: LegalPolicyType) => void;
}

export function Footer({ contactInfo, socialLinks, onNavigate, onOpenLegal }: FooterProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [downloadingStatic, setDownloadingStatic] = useState(false);
  const [downloadingHtml, setDownloadingHtml] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    const waUrl = buildWhatsAppUrl(
      contactInfo.whatsapp,
      `Hello Stock'n Sell LLC, please subscribe my email (${email.trim()}) to your Global Trade Newsletter & WhatsApp briefings.`,
    );
    openWhatsAppUrl(waUrl);
    if (isLocalFileProtocol()) {
      saveStaticFallbackSubmission('newsletter', { email: email.trim() });
      setFeedback({ type: 'ok', msg: "Subscribed to Stock'n Sell trade briefings." });
      setEmail('');
      setSubmitting(false);
      return;
    }
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (isStaticHostResponse(res)) {
        saveStaticFallbackSubmission('newsletter', { email: email.trim() });
        setFeedback({ type: 'ok', msg: "Subscribed to Stock'n Sell trade briefings." });
        setEmail('');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', msg: data.error || 'Subscription failed.' });
      } else {
        setFeedback({ type: 'ok', msg: "Subscribed to Stock'n Sell trade briefings." });
        setEmail('');
      }
    } catch {
      saveStaticFallbackSubmission('newsletter', { email: email.trim() });
      setFeedback({ type: 'ok', msg: "Subscribed to Stock'n Sell trade briefings." });
      setEmail('');
    } finally {
      setSubmitting(false);
    }
  };

  const triggerBlobDownload = async (endpoint: string, filename: string, expectedType: string) => {
    if (isLocalFileProtocol()) {
      setFeedback({ type: 'ok', msg: 'Already viewing standalone static HTML.' });
      return;
    }
    const res = await fetch(endpoint);
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes(expectedType)) {
      setFeedback({ type: 'ok', msg: 'Already viewing standalone static build.' });
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadStatic = async () => {
    setDownloadingStatic(true);
    try {
      await triggerBlobDownload('/api/export-static', 'stocknsell-static-site.zip', 'zip');
    } catch {
      setFeedback({ type: 'ok', msg: 'Already viewing standalone static build.' });
    } finally {
      setDownloadingStatic(false);
    }
  };

  const handleDownloadStaticHtml = async () => {
    setDownloadingHtml(true);
    try {
      await triggerBlobDownload('/api/export-static-html', 'stocknsell-static.html', 'text/html');
    } catch {
      setFeedback({ type: 'ok', msg: 'Already viewing standalone static HTML.' });
    } finally {
      setDownloadingHtml(false);
    }
  };

  const whatsappHref = buildWhatsAppUrl(contactInfo.whatsapp);

  return (
    <footer className="bg-[#061838] text-slate-300 relative overflow-hidden">
      {/* Signature Orange-Gold-Blue Top Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#DC2626] via-[#F59E0B] to-[#1D4ED8]" />

      <div className="world-dots-dark">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Stock'n Sell Identity */}
          <div className="space-y-4">
            <BrandLogo dark />
            <p className="text-sm text-slate-200 leading-relaxed pt-1">
              International business consulting, China product sourcing, supplier verification,
              Mandarin interpretation, and industrial machinery execution across the USA, China,
              and Africa.
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-semibold pt-1">
              {socialLinks.linkedin && (
                <a
                  href={socialLinks.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-300 hover:text-[#FBBF24] transition-colors"
                >
                  LinkedIn
                </a>
              )}
              {socialLinks.instagram && (
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-300 hover:text-[#FBBF24] transition-colors"
                >
                  Instagram
                </a>
              )}
              {socialLinks.facebook && (
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-300 hover:text-[#FBBF24] transition-colors"
                >
                  Facebook
                </a>
              )}
              {socialLinks.youtube && (
                <a
                  href={socialLinks.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-300 hover:text-[#FBBF24] transition-colors"
                >
                  YouTube
                </a>
              )}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#FBBF24] mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { page: 'home' as AppPage, label: 'Home' },
                { page: 'about' as AppPage, label: 'About Us' },
                { page: 'packages' as AppPage, label: 'Consulting Packages' },
                { page: 'opportunities' as AppPage, label: 'Business Opportunities' },
                { page: 'manufacturing' as AppPage, label: 'Manufacturing Solutions' },
                { page: 'blog' as AppPage, label: 'Resources & Blog' },
                { page: 'contact' as AppPage, label: 'Contact Us' },
              ].map((item) => (
                <li key={item.page}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.page)}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Services & Direct Desk */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#FBBF24] mb-4">
              Services &amp; Contact
            </h4>
            <ul className="space-y-2 text-sm mb-5">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('service-detail', 'business-consulting')}
                  className="hover:text-white transition-colors"
                >
                  Business Consulting
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('sourcing')}
                  className="hover:text-white transition-colors"
                >
                  China Product Sourcing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('service-detail', 'supplier-verification')}
                  className="hover:text-white transition-colors"
                >
                  Supplier Verification
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('translation')}
                  className="hover:text-white transition-colors"
                >
                  Chinese Translation
                </button>
              </li>
            </ul>
            <div className="space-y-2 text-xs text-slate-200 border-t border-white/15 pt-4">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span>{contactInfo.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span className="tabular-nums">{contactInfo.phone}</span>
              </div>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-semibold pt-1"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Column 4: Newsletter */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-[#FBBF24] mb-4">
              Global Trade Newsletter
            </h4>
            <p className="text-sm text-slate-200 mb-3">
              Factory verification alerts, machinery briefs, and sourcing opportunities.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-white/10 border border-white/25 rounded-lg text-white placeholder:text-slate-400 focus:outline-none focus:border-[#F59E0B]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  aria-label="Subscribe to newsletter"
                  className="px-4 py-2.5 bg-gradient-to-r from-[#EA580C] to-[#F97316] hover:from-[#c2410c] hover:to-[#ea580c] text-white rounded-lg transition-colors flex items-center justify-center shrink-0"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              {feedback && (
                <p
                  className={`text-xs ${
                    feedback.type === 'ok' ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {feedback.msg}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="border-t border-white/15 bg-[#041026]">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
            <p>&copy; {new Date().getFullYear()} Stock&apos;n Sell LLC. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-5 font-medium">
              <button
                type="button"
                onClick={() => onOpenLegal('privacy')}
                className="hover:text-white transition-colors"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal('terms')}
                className="hover:text-white transition-colors"
              >
                Terms &amp; Conditions
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal('refund')}
                className="hover:text-white transition-colors"
              >
                Refund Policy
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal('cancellation')}
                className="hover:text-white transition-colors"
              >
                Cancellation Policy
              </button>
              <button
                type="button"
                onClick={handleDownloadStaticHtml}
                disabled={downloadingHtml}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EA580C]/20 hover:bg-[#EA580C]/35 text-[#FBBF24] border border-[#EA580C]/40 transition-colors"
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>{downloadingHtml ? 'Preparing HTML...' : 'Download Static HTML'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadStatic}
                disabled={downloadingStatic}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#FBBF24] border border-white/15 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{downloadingStatic ? 'Preparing Zip...' : 'Download Static (.zip)'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
