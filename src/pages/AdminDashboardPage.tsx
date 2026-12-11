import { useEffect, useState, type FormEvent } from 'react';
import { Download, FileCode } from 'lucide-react';
import { authFetch } from '../lib/firebase.ts';
import type {
  BlogPost,
  Consultation,
  ConsultingPackage,
  ContactInfo,
  Inquiry,
  ManufacturingSolution,
  PackageOrder,
  SiteCredentials,
  SocialLinks,
  SourcingRequest,
  TranslationBooking,
} from '../types.ts';

interface AdminOverview {
  orders: PackageOrder[];
  consultations: Consultation[];
  sourcingRequests: SourcingRequest[];
  translationBookings: TranslationBooking[];
  inquiries: Inquiry[];
  subscribers: Array<{ id: number; email: string; createdAt: string }>;
}

export function AdminDashboardPage({
  packages,
  solutions,
  credentials,
  contactInfo,
  socialLinks,
  onDataUpdated,
}: {
  packages: ConsultingPackage[];
  solutions: ManufacturingSolution[];
  credentials: SiteCredentials;
  contactInfo: ContactInfo;
  socialLinks: SocialLinks;
  onDataUpdated: () => void;
}) {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    'operations' | 'manufacturing' | 'packages' | 'settings' | 'blog'
  >('operations');
  const [notice, setNotice] = useState<string | null>(null);
  const [downloadingStatic, setDownloadingStatic] = useState(false);
  const [downloadingHtml, setDownloadingHtml] = useState(false);

  // Editable states
  const [credForm, setCredForm] = useState<SiteCredentials>(credentials);
  const [contactForm, setContactForm] = useState<ContactInfo>(contactInfo);
  const [socialForm, setSocialForm] = useState<SocialLinks>(socialLinks);

  const [mfgForm, setMfgForm] = useState({
    slug: '',
    title: '',
    category: 'Industrial Machinery',
    summary: '',
    description: '',
    imageUrl: '/src/assets/images/mfg_cassava_line_1796883422237.jpg',
    specLabel1: 'Configuration',
    specValue1: 'Configurable per client requirements',
    specLabel2: 'Inspection',
    specValue2: 'Pre-shipment OEM verification',
    feature1: 'Factory audit and quality inspection coordination',
    feature2: 'Export packaging and freight logistics',
  });

  const [blogForm, setBlogForm] = useState({
    slug: '',
    title: '',
    category: 'International Trade',
    excerpt: '',
    content: '',
    authorName: 'Stock\'n Sell Advisory Team',
    readTime: '5 min read',
    publishedAt: new Date().toISOString().slice(0, 10),
  });

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/overview');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Administrator permission required.');
      } else {
        setOverview(data);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  useEffect(() => {
    setCredForm(credentials);
    setContactForm(contactInfo);
    setSocialForm(socialLinks);
  }, [credentials, contactInfo, socialLinks]);

  const updateSourcingStatus = async (id: number, status: string, assignedNotes: string) => {
    const res = await authFetch(`/api/admin/sourcing-requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, assignedNotes }),
    });
    if (res.ok) {
      setNotice(`Updated Sourcing Request #${id}`);
      loadOverview();
    }
  };

  const updateInquiryStatus = async (id: number, status: string) => {
    const res = await authFetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setNotice(`Updated Inquiry #${id}`);
      loadOverview();
    }
  };

  const handleSaveSettings = async (key: string, payload: unknown) => {
    const res = await authFetch(`/api/admin/settings/${key}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setNotice(`Saved ${key.replace('_', ' ')} settings.`);
      onDataUpdated();
    }
  };

  const handleSaveManufacturing = async (e: FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/manufacturing', {
      method: 'POST',
      body: JSON.stringify({
        slug: mfgForm.slug || mfgForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        title: mfgForm.title,
        category: mfgForm.category,
        summary: mfgForm.summary,
        description: mfgForm.description,
        imageUrl: mfgForm.imageUrl,
        specifications: [
          { label: mfgForm.specLabel1, value: mfgForm.specValue1 },
          { label: mfgForm.specLabel2, value: mfgForm.specValue2 },
        ],
        features: [mfgForm.feature1, mfgForm.feature2].filter(Boolean),
      }),
    });
    if (res.ok) {
      setNotice('Saved manufacturing solution.');
      onDataUpdated();
    }
  };

  const handleEditSolutionLoad = (sol: ManufacturingSolution) => {
    setMfgForm({
      slug: sol.slug,
      title: sol.title,
      category: sol.category,
      summary: sol.summary,
      description: sol.description,
      imageUrl: sol.imageUrl,
      specLabel1: sol.specifications[0]?.label || 'Configuration',
      specValue1: sol.specifications[0]?.value || '',
      specLabel2: sol.specifications[1]?.label || 'Inspection',
      specValue2: sol.specifications[1]?.value || '',
      feature1: sol.features[0] || '',
      feature2: sol.features[1] || '',
    });
  };

  const handleUpdatePackage = async (
    slug: string,
    priceUsd: number,
    initialPaymentUsd: number,
    billingType: 'one-time' | 'monthly',
  ) => {
    const res = await authFetch(`/api/admin/packages/${slug}`, {
      method: 'PATCH',
      body: JSON.stringify({ priceUsd, initialPaymentUsd, billingType }),
    });
    if (res.ok) {
      setNotice(`Updated ${slug} package configuration.`);
      onDataUpdated();
    }
  };

  const handlePublishBlog = async (e: FormEvent) => {
    e.preventDefault();
    const slug = blogForm.slug || blogForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const res = await authFetch('/api/admin/blog', {
      method: 'POST',
      body: JSON.stringify({ ...blogForm, slug }),
    });
    if (res.ok) {
      setNotice('Published blog article.');
      setBlogForm((prev) => ({ ...prev, slug: '', title: '', excerpt: '', content: '' }));
      onDataUpdated();
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-4">
        <div className="h-10 w-72 bg-slate-200 rounded-lg animate-pulse" />
        <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-800">
          {error || 'Administrator access is restricted.'}
        </div>
      </div>
    );
  }

  const totalRevenue = overview.orders.reduce((sum, o) => sum + o.amountPaidUsd, 0);

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="bg-[#0B192C] text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#C89B3C]">
              Stock&apos;n Sell LLC Administration
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Operations, Sourcing &amp; Site Management Console
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {notice && (
              <span className="px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-xs text-emerald-200">
                {notice}
              </span>
            )}
            <button
              type="button"
              disabled={downloadingHtml}
              onClick={async () => {
                setDownloadingHtml(true);
                try {
                  const res = await fetch('/api/export-static-html');
                  const ct = res.headers.get('content-type') || '';
                  if (!res.ok || !ct.includes('text/html')) {
                    setNotice('Static HTML export is available when running on the server.');
                    return;
                  }
                  const blob = await res.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'stocknsell-static.html';
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  URL.revokeObjectURL(url);
                  setNotice('Standalone static HTML file downloaded.');
                } catch {
                  setNotice('Unable to download static HTML right now.');
                } finally {
                  setDownloadingHtml(false);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-[#FBBF24] text-xs font-semibold transition-colors"
            >
              <FileCode className="w-4 h-4" />
              <span>{downloadingHtml ? 'Building HTML...' : 'Download Static HTML'}</span>
            </button>
            <button
              type="button"
              disabled={downloadingStatic}
              onClick={async () => {
                setDownloadingStatic(true);
                try {
                  const res = await fetch('/api/export-static');
                  const ct = res.headers.get('content-type') || '';
                  if (!res.ok || !ct.includes('zip')) {
                    setNotice('Static export is available when running on the server.');
                    return;
                  }
                  const blob = await res.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'stocknsell-static-site.zip';
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  URL.revokeObjectURL(url);
                  setNotice('Static website bundle (.zip) downloaded.');
                } catch {
                  setNotice('Unable to download static bundle right now.');
                } finally {
                  setDownloadingStatic(false);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#c2410c] text-white text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{downloadingStatic ? 'Building Zip...' : 'Download Static (.zip)'}</span>
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <span className="text-xs text-slate-500 block">Recorded Payments</span>
            <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              ${totalRevenue.toLocaleString()}
            </span>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <span className="text-xs text-slate-500 block">Sourcing Projects</span>
            <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {overview.sourcingRequests.length}
            </span>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <span className="text-xs text-slate-500 block">Inquiries &amp; Quotes</span>
            <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {overview.inquiries.length}
            </span>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <span className="text-xs text-slate-500 block">Newsletter Subscribers</span>
            <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {overview.subscribers.length}
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-xl p-1.5 w-fit">
          {[
            { id: 'operations' as const, label: 'Client Operations & Inquiries' },
            { id: 'manufacturing' as const, label: 'Manufacturing Equipment' },
            { id: 'packages' as const, label: 'Packages Config' },
            { id: 'settings' as const, label: 'Credentials & Contact' },
            { id: 'blog' as const, label: 'Publish Blog' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === t.id
                  ? 'bg-[#0B192C] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'operations' && (
          <div className="space-y-6">
            {/* Sourcing Requests */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                China Sourcing Requests
              </h2>
              {overview.sourcingRequests.length === 0 ? (
                <p className="text-sm text-slate-500">No sourcing requests submitted yet.</p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {overview.sourcingRequests.map((req) => (
                    <div key={req.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-sm text-slate-900">
                          #{req.id} · {req.productName} ({req.clientName} — {req.clientEmail})
                        </p>
                        <p className="text-xs text-slate-600">
                          {req.productCategory} · Qty: {req.targetQuantity} · {req.shippingDestination}
                        </p>
                      </div>
                      <select
                        value={req.status}
                        onChange={(e) =>
                          updateSourcingStatus(req.id, e.target.value, req.assignedNotes)
                        }
                        className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="submitted">Submitted</option>
                        <option value="researching">Researching Factories</option>
                        <option value="suppliers_shortlisted">Suppliers Shortlisted</option>
                        <option value="negotiating">Negotiating Terms</option>
                        <option value="qc_inspection">QC Inspection</option>
                        <option value="shipped">Shipped</option>
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Contact & Quote Inquiries */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Inquiries &amp; Equipment Quote Requests
              </h2>
              {overview.inquiries.length === 0 ? (
                <p className="text-sm text-slate-500">No inquiries yet.</p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {overview.inquiries.map((inq) => (
                    <div key={inq.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-sm text-slate-900">
                          {inq.subject} · {inq.name} ({inq.email})
                        </p>
                        <p className="text-xs text-slate-600">
                          {inq.category} · {inq.country}
                        </p>
                        <p className="text-xs text-slate-700 mt-1">{inq.message}</p>
                      </div>
                      <select
                        value={inq.status}
                        onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                        className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white shrink-0"
                      >
                        <option value="new">New</option>
                        <option value="in_review">In Review</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Consultations & Package Orders */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Recent Package Orders ({overview.orders.length})
                </h2>
                {overview.orders.map((ord) => (
                  <div key={ord.id} className="py-2 border-b border-slate-100 text-xs flex justify-between">
                    <span>
                      <strong>{ord.packageName}</strong> · {ord.clientName} ({ord.clientEmail})
                    </span>
                    <span className="font-mono font-semibold tabular-nums">
                      ${ord.amountPaidUsd} ({ord.paymentMethod})
                    </span>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Consultations ({overview.consultations.length})
                </h2>
                {overview.consultations.map((c) => (
                  <div key={c.id} className="py-2 border-b border-slate-100 text-xs flex justify-between">
                    <span>
                      <strong>{c.topic}</strong> · {c.clientName}
                    </span>
                    <span className="font-mono text-slate-500">
                      {c.preferredDate} ({c.channel})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'manufacturing' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Existing Equipment Categories
              </h2>
              <p className="text-xs text-slate-500">Click any line to load into editor.</p>
              <div className="divide-y divide-slate-200">
                {solutions.map((sol) => (
                  <button
                    key={sol.slug}
                    type="button"
                    onClick={() => handleEditSolutionLoad(sol)}
                    className="w-full text-left py-3 hover:bg-slate-50 px-2 rounded-lg"
                  >
                    <span className="text-xs text-[#EA580C] font-semibold block">
                      {sol.category}
                    </span>
                    <span className="text-sm font-bold text-slate-900">{sol.title}</span>
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSaveManufacturing}
              className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">
                Add or Update Manufacturing Solution
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Title *"
                  value={mfgForm.title}
                  onChange={(e) => setMfgForm({ ...mfgForm, title: e.target.value })}
                  className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                />
                <input
                  type="text"
                  required
                  placeholder="Category *"
                  value={mfgForm.category}
                  onChange={(e) => setMfgForm({ ...mfgForm, category: e.target.value })}
                  className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <input
                type="text"
                placeholder="URL Slug (leave blank to auto-generate)"
                value={mfgForm.slug}
                onChange={(e) => setMfgForm({ ...mfgForm, slug: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <textarea
                rows={2}
                required
                placeholder="Short Summary *"
                value={mfgForm.summary}
                onChange={(e) => setMfgForm({ ...mfgForm, summary: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <textarea
                rows={3}
                required
                placeholder="Full Description *"
                value={mfgForm.description}
                onChange={(e) => setMfgForm({ ...mfgForm, description: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Spec 1 Label"
                  value={mfgForm.specLabel1}
                  onChange={(e) => setMfgForm({ ...mfgForm, specLabel1: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-xl"
                />
                <input
                  type="text"
                  placeholder="Spec 1 Value"
                  value={mfgForm.specValue1}
                  onChange={(e) => setMfgForm({ ...mfgForm, specValue1: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#EA580C] text-white text-sm font-semibold rounded-xl"
              >
                Save Manufacturing Solution
              </button>
            </form>
          </div>
        )}

        {activeTab === 'packages' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Configure Consulting Packages Pricing &amp; Cadence
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {packages.map((pkg) => (
                <PackageAdminCard key={pkg.slug} pkg={pkg} onSave={handleUpdatePackage} />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Credentials */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Corporate &amp; Federal Contracting Credentials
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    ['cage', 'CAGE'],
                    ['uei', 'UEI'],
                    ['usdot', 'USDOT'],
                    ['scac', 'SCAC'],
                    ['csb', 'CSB'],
                    ['duns', 'DUNS'],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {label}
                    </label>
                    <input
                      type="text"
                      value={credForm[field]}
                      onChange={(e) => setCredForm({ ...credForm, [field]: e.target.value })}
                      className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-xl"
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleSaveSettings('credentials', credForm)}
                className="px-5 py-2.5 bg-[#0B192C] text-white text-xs font-semibold rounded-xl"
              >
                Save Credentials
              </button>
            </div>

            {/* Contact & Social */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Contact Information &amp; Social Media
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  placeholder="Email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
                <input
                  type="text"
                  placeholder="Phone"
                  value={contactForm.phone}
                  onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
                <input
                  type="text"
                  placeholder="WhatsApp Number"
                  value={contactForm.whatsapp}
                  onChange={(e) => setContactForm({ ...contactForm, whatsapp: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
                <input
                  type="text"
                  placeholder="LinkedIn URL"
                  value={socialForm.linkedin}
                  onChange={(e) => setSocialForm({ ...socialForm, linkedin: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => handleSaveSettings('contact_info', contactForm)}
                  className="px-5 py-2.5 bg-[#0B192C] text-white text-xs font-semibold rounded-xl"
                >
                  Save Contact Info
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveSettings('social_links', socialForm)}
                  className="px-5 py-2.5 border border-slate-300 text-slate-800 text-xs font-semibold rounded-xl"
                >
                  Save Social Links
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'blog' && (
          <form
            onSubmit={handlePublishBlog}
            className="bg-white border border-slate-200 rounded-2xl p-6 max-w-3xl space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-slate-900">
              Publish Article to Resources &amp; Blog
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Article Title *"
                value={blogForm.title}
                onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
              />
              <input
                type="text"
                required
                placeholder="Category (e.g., Sourcing) *"
                value={blogForm.category}
                onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                className="px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
              />
            </div>
            <textarea
              rows={2}
              required
              placeholder="Short Excerpt *"
              value={blogForm.excerpt}
              onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
            />
            <textarea
              rows={6}
              required
              placeholder="Full Article Content *"
              value={blogForm.content}
              onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
            />
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#EA580C] text-white text-sm font-semibold rounded-xl"
            >
              Publish Article
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function PackageAdminCard({
  pkg,
  onSave,
}: {
  pkg: ConsultingPackage;
  onSave: (
    slug: string,
    priceUsd: number,
    initialPaymentUsd: number,
    billingType: 'one-time' | 'monthly',
  ) => void;
}) {
  const [priceUsd, setPriceUsd] = useState(pkg.priceUsd);
  const [initialPaymentUsd, setInitialPaymentUsd] = useState(pkg.initialPaymentUsd);
  const [billingType, setBillingType] = useState<'one-time' | 'monthly'>(pkg.billingType);

  return (
    <div className="border border-slate-200 rounded-xl p-4 space-y-3">
      <h3 className="font-display text-base font-bold text-slate-900">{pkg.name}</h3>
      <div>
        <label className="block text-xs text-slate-600 mb-1">Total Price (USD)</label>
        <input
          type="number"
          value={priceUsd}
          onChange={(e) => setPriceUsd(Number(e.target.value))}
          className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-lg"
        />
      </div>
      <div>
        <label className="block text-xs text-slate-600 mb-1">Initial Payment (USD)</label>
        <input
          type="number"
          value={initialPaymentUsd}
          onChange={(e) => setInitialPaymentUsd(Number(e.target.value))}
          className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-lg"
        />
      </div>
      <div>
        <label className="block text-xs text-slate-600 mb-1">Billing Type</label>
        <select
          value={billingType}
          onChange={(e) => setBillingType(e.target.value as 'one-time' | 'monthly')}
          className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white"
        >
          <option value="one-time">One-Time</option>
          <option value="monthly">Monthly</option>
        </select>
      </div>
      <button
        type="button"
        onClick={() => onSave(pkg.slug, priceUsd, initialPaymentUsd, billingType)}
        className="w-full py-2 bg-[#0B192C] text-white text-xs font-semibold rounded-lg"
      >
        Save {pkg.name}
      </button>
    </div>
  );
}
