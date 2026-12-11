import { useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Mail, MapPin, MessageCircle, Phone, Search } from 'lucide-react';
import {
  buildWhatsAppUrl,
  isStaticHostResponse,
  openWhatsAppUrl,
  saveStaticFallbackSubmission,
} from '../lib/apiSubmit.ts';
import type { AppPage, BlogPost, ContactInfo } from '../types.ts';

export function BlogPage({
  posts,
  onSelectPost,
}: {
  posts: BlogPost[];
  onSelectPost: (slug: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(posts.map((p) => p.category)))],
    [posts],
  );

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const matchSearch =
        !search.trim() ||
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.excerpt.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [posts, search, category]);

  return (
    <div className="bg-slate-50 min-h-screen py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#EA580C] mb-2">Resources &amp; Blog</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
            International Trade Guides &amp; Sourcing Insights
          </h1>
          <p className="text-sm text-slate-600">
            Field playbooks on Chinese factory verification, industrial equipment planning, and
            cross-border trade operations.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between bg-white border border-slate-200 rounded-2xl p-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  category === cat
                    ? 'bg-[#0B192C] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <article
              key={post.slug}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-slate-500 mb-2">
                  <span>{post.category}</span>
                  <span className="mx-1.5">·</span>
                  <span>{post.publishedAt}</span>
                  <span className="mx-1.5">·</span>
                  <span>{post.readTime}</span>
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900 mb-2">
                  {post.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">{post.excerpt}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelectPost(post.slug)}
                className="text-xs font-semibold text-[#EA580C] hover:underline text-left"
              >
                Read Full Article →
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BlogDetailPage({
  post,
  relatedPosts,
  onNavigate,
  onSelectPost,
}: {
  post: BlogPost;
  relatedPosts: BlogPost[];
  onNavigate: (page: AppPage) => void;
  onSelectPost: (slug: string) => void;
}) {
  return (
    <div className="bg-slate-50 min-h-screen py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
        <button
          type="button"
          onClick={() => onNavigate('blog')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Resources &amp; Blog</span>
        </button>

        <article className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 space-y-6">
          <div className="text-xs text-slate-500">
            <span>{post.category}</span>
            <span className="mx-1.5">·</span>
            <span>{post.publishedAt}</span>
            <span className="mx-1.5">·</span>
            <span>{post.readTime}</span>
            <span className="mx-1.5">·</span>
            <span>{post.authorName}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 [text-wrap:balance]">
            {post.title}
          </h1>
          <div className="space-y-4 text-base text-slate-700 leading-relaxed whitespace-pre-line">
            {post.content}
          </div>
        </article>

        {relatedPosts.length > 0 && (
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 mb-4">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {relatedPosts.map((rel) => (
                <button
                  key={rel.slug}
                  type="button"
                  onClick={() => onSelectPost(rel.slug)}
                  className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300"
                >
                  <span className="text-xs text-slate-500 block mb-1">{rel.category}</span>
                  <h3 className="font-display text-base font-bold text-slate-900">{rel.title}</h3>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ContactPage({ contactInfo }: { contactInfo: ContactInfo }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    country: 'United States',
    category: 'Business Consulting',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const whatsappHref = buildWhatsAppUrl(contactInfo.whatsapp);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const waUrl = buildWhatsAppUrl(
      contactInfo.whatsapp,
      [
        `Hello Stock'n Sell LLC — Business Inquiry`,
        `Name: ${form.name}`,
        `Email: ${form.email}`,
        form.phone ? `Phone: ${form.phone}` : '',
        `Country: ${form.country}`,
        `Category: ${form.category}`,
        `Subject: ${form.subject}`,
        `Message: ${form.message}`,
      ]
        .filter(Boolean)
        .join('\n'),
    );
    setSubmittedWaUrl(waUrl);
    openWhatsAppUrl(waUrl);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (isStaticHostResponse(res)) {
        saveStaticFallbackSubmission('inquiries', form);
        setSent(true);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to send message.');
      } else {
        setSent(true);
      }
    } catch {
      saveStaticFallbackSubmission('inquiries', form);
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold text-[#EA580C] mb-2">Contact Us</p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
              Connect With Our Global Trade Desk
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Reach our advisors directly for consulting inquiries, supplier verification,
              equipment quotes, or corporate contracting.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
              <div>
                <span className="text-xs text-slate-500 block">Email</span>
                <span className="font-semibold text-slate-900">{contactInfo.email}</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
              <div>
                <span className="text-xs text-slate-500 block">Phone</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {contactInfo.phone}
                </span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
              <div>
                <span className="text-xs text-slate-500 block">Operations</span>
                <span className="font-semibold text-slate-900">{contactInfo.headquarters}</span>
                <span className="text-xs text-slate-500 block mt-0.5">
                  {contactInfo.operatingHours}
                </span>
              </div>
            </div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Message on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-slate-900 mb-5">
            Send a Business Inquiry
          </h2>
          {sent ? (
            <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 space-y-3">
              <p>
                <strong>Inquiry Received.</strong> Thank you for contacting Stock&apos;n Sell LLC.
                An international trade specialist will respond shortly.
              </p>
              <a
                href={submittedWaUrl || whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg"
              >
                Continue Inquiry on WhatsApp &rarr;
              </a>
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
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Inquiry Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                  >
                    <option>Business Consulting</option>
                    <option>China Product Sourcing</option>
                    <option>Supplier Verification</option>
                    <option>Chinese Translation</option>
                    <option>Manufacturing Equipment</option>
                    <option>Federal / Private Contracting</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#EA580C] hover:bg-[#c2410c] text-white text-sm font-semibold rounded-xl"
              >
                {submitting ? 'Sending...' : 'Send Inquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
