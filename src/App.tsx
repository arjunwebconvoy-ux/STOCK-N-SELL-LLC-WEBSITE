import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { PackageCheckoutModal } from './components/PackageCheckoutModal.tsx';
import { CALENDLY_BOOKING_URL } from './data/content.ts';
import {
  STATIC_CONTACT_INFO,
  STATIC_CREDENTIALS,
  STATIC_OPPORTUNITIES,
  STATIC_PACKAGES,
  STATIC_POSTS,
  STATIC_SOCIAL_LINKS,
  STATIC_SOLUTIONS,
} from './data/staticFallback.ts';
import { isLocalFileProtocol, isStaticHostResponse } from './lib/apiSubmit.ts';
import { auth, authFetch } from './lib/firebase.ts';
import {
  AboutPage,
  LegalPolicyPage,
  ServiceDetailPage,
  ServicesOverviewPage,
} from './pages/AboutAndServicesPages.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { BlogDetailPage, BlogPage, ContactPage } from './pages/BlogAndContactPages.tsx';
import {
  BookConsultationPage,
  LoginPage,
} from './pages/BookingAndAuthPages.tsx';
import { ClientDashboardPage } from './pages/ClientDashboardPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { PackagesPage } from './pages/PackagesPage.tsx';
import {
  ChinaSourcingPage,
  ManufacturingDetailPage,
  ManufacturingPage,
} from './pages/SourcingAndManufacturingPages.tsx';
import {
  OpportunitiesPage,
  TranslationPage,
} from './pages/TranslationAndOpportunitiesPages.tsx';
import type {
  AppLanguage,
  AppPage,
  BlogPost,
  BusinessOpportunity,
  ConsultingPackage,
  ContactInfo,
  LegalPolicyType,
  ManufacturingSolution,
  SiteCredentials,
  SocialLinks,
  UserProfile,
} from './types.ts';

interface BootstrapData {
  packages: ConsultingPackage[];
  solutions: ManufacturingSolution[];
  opportunities: BusinessOpportunity[];
  posts: BlogPost[];
  credentials: SiteCredentials;
  contactInfo: ContactInfo;
  socialLinks: SocialLinks;
}

const STATIC_BOOTSTRAP_DATA: BootstrapData = {
  packages: STATIC_PACKAGES,
  solutions: STATIC_SOLUTIONS,
  opportunities: STATIC_OPPORTUNITIES,
  posts: STATIC_POSTS,
  credentials: STATIC_CREDENTIALS,
  contactInfo: STATIC_CONTACT_INFO,
  socialLinks: STATIC_SOCIAL_LINKS,
};

export default function App() {
  const [page, setPage] = useState<AppPage>('home');
  const [routeParam, setRouteParam] = useState<string>('');
  const [bookingTopic, setBookingTopic] = useState<string>('');
  const [legalPolicy, setLegalPolicy] = useState<LegalPolicyType>('privacy');
  const [language, setLanguage] = useState<AppLanguage>('en');

  const [data, setData] = useState<BootstrapData>(STATIC_BOOTSTRAP_DATA);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [checkoutPackage, setCheckoutPackage] = useState<ConsultingPackage | null>(null);

  const fetchBootstrap = useCallback(async () => {
    if (isLocalFileProtocol()) {
      setData(STATIC_BOOTSTRAP_DATA);
      setLoadError(null);
      setLoading(false);
      return;
    }
    try {
      const res = await fetch('/api/bootstrap');
      if (isStaticHostResponse(res)) {
        // Static-only hosting mode: keep bundled static data silently without error banner
        setData(STATIC_BOOTSTRAP_DATA);
        setLoadError(null);
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setLoadError(json.error || 'Unable to load platform data.');
      } else {
        setData(json);
        setLoadError(null);
      }
    } catch {
      // Offline / static file fallback
      setData(STATIC_BOOTSTRAP_DATA);
      setLoadError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  useEffect(() => {
    if (isLocalFileProtocol()) return;
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUserProfile(null);
        return;
      }
      try {
        const res = await authFetch('/api/me');
        if (res.ok && !isStaticHostResponse(res)) {
          const json = await res.json();
          setUserProfile(json.user);
        }
      } catch {
        // Keep unauthenticated profile state if token sync fails
      }
    });
    return () => unsubscribe();
  }, []);

  const navigate = (nextPage: AppPage, param = '') => {
    setPage(nextPage);
    setRouteParam(param);
    if (nextPage !== 'book') {
      setBookingTopic('');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLegal = (policy: LegalPolicyType) => {
    setLegalPolicy(policy);
    navigate('legal');
  };

  const handleQuoteSolution = (solution: ManufacturingSolution) => {
    navigate('manufacturing-detail', solution.slug);
  };

  const packages = data.packages;
  const solutions = data.solutions;
  const opportunities = data.opportunities;
  const posts = data.posts;
  const credentials = data.credentials;
  const contactInfo = data.contactInfo;
  const socialLinks = data.socialLinks;

  const activeSolution =
    solutions.find((s) => s.slug === routeParam) ?? solutions[0];
  const activePost = posts.find((p) => p.slug === routeParam) ?? posts[0];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentPage={page}
        onNavigate={navigate}
        language={language}
        onLanguageChange={setLanguage}
        userProfile={userProfile}
        calendlyUrl={contactInfo.calendlyUrl || CALENDLY_BOOKING_URL}
      />

      {loadError && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-xs text-amber-900">
          {loadError}
        </div>
      )}

      <main className="flex-1">
        {loading && !data ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 space-y-6">
            <div className="h-12 w-2/3 bg-slate-200 rounded-xl animate-pulse" />
            <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
          </div>
        ) : (
          <>
            {page === 'home' && (
              <HomePage
                language={language}
                packages={packages}
                solutions={solutions}
                opportunities={opportunities}
                credentials={credentials}
                calendlyUrl={contactInfo.calendlyUrl || CALENDLY_BOOKING_URL}
                whatsappNumber={contactInfo.whatsapp}
                onNavigate={navigate}
                onSelectPackage={(pkg) => setCheckoutPackage(pkg)}
                onQuoteSolution={handleQuoteSolution}
              />
            )}

            {page === 'about' && (
              <AboutPage
                onNavigate={navigate}
                calendlyUrl={contactInfo.calendlyUrl || CALENDLY_BOOKING_URL}
              />
            )}

            {page === 'services' && (
              <ServicesOverviewPage
                onNavigate={navigate}
                calendlyUrl={contactInfo.calendlyUrl || CALENDLY_BOOKING_URL}
              />
            )}

            {page === 'service-detail' && (
              <ServiceDetailPage
                serviceSlug={routeParam}
                onNavigate={navigate}
                calendlyUrl={contactInfo.calendlyUrl || CALENDLY_BOOKING_URL}
              />
            )}

            {page === 'sourcing' && (
              <ChinaSourcingPage
                userProfile={userProfile}
                whatsappNumber={contactInfo.whatsapp}
                onNavigate={navigate}
              />
            )}

            {page === 'manufacturing' && (
              <ManufacturingPage
                solutions={solutions}
                whatsappNumber={contactInfo.whatsapp}
                onNavigate={navigate}
                onQuoteSolution={handleQuoteSolution}
              />
            )}

            {page === 'manufacturing-detail' && activeSolution && (
              <ManufacturingDetailPage
                solution={activeSolution}
                whatsappNumber={contactInfo.whatsapp}
                onNavigate={navigate}
              />
            )}

            {page === 'translation' && (
              <TranslationPage
                userProfile={userProfile}
                whatsappNumber={contactInfo.whatsapp}
              />
            )}

            {page === 'opportunities' && (
              <OpportunitiesPage
                opportunities={opportunities}
                whatsappNumber={contactInfo.whatsapp}
                onBookForOpportunity={(title) => {
                  setBookingTopic(`Opportunity Evaluation: ${title}`);
                  navigate('book', 'business-consulting');
                }}
              />
            )}

            {page === 'packages' && (
              <PackagesPage
                packages={packages}
                calendlyUrl={contactInfo.calendlyUrl || CALENDLY_BOOKING_URL}
                whatsappNumber={contactInfo.whatsapp}
                onSelectPackage={(pkg) => setCheckoutPackage(pkg)}
                onNavigate={navigate}
              />
            )}

            {page === 'blog' && (
              <BlogPage
                posts={posts}
                onSelectPost={(slug) => navigate('blog-detail', slug)}
              />
            )}

            {page === 'blog-detail' && activePost && (
              <BlogDetailPage
                post={activePost}
                relatedPosts={posts.filter((p) => p.slug !== activePost.slug).slice(0, 2)}
                onNavigate={navigate}
                onSelectPost={(slug) => navigate('blog-detail', slug)}
              />
            )}

            {page === 'contact' && <ContactPage contactInfo={contactInfo} />}

            {page === 'book' && (
              <BookConsultationPage
                initialServiceSlug={routeParam || undefined}
                initialTopic={bookingTopic || undefined}
                userProfile={userProfile}
                contactInfo={contactInfo}
              />
            )}

            {page === 'login' && (
              <LoginPage
                onSuccess={() => {
                  navigate('client-dashboard');
                }}
              />
            )}

            {page === 'client-dashboard' && (
              <ClientDashboardPage
                onNavigate={navigate}
                calendlyUrl={contactInfo.calendlyUrl || CALENDLY_BOOKING_URL}
                onProfileUpdated={(u) => setUserProfile(u)}
                onSignedOut={() => {
                  setUserProfile(null);
                  navigate('home');
                }}
              />
            )}

            {page === 'admin-dashboard' && (
              <AdminDashboardPage
                packages={packages}
                solutions={solutions}
                credentials={credentials}
                contactInfo={contactInfo}
                socialLinks={socialLinks}
                onDataUpdated={fetchBootstrap}
              />
            )}

            {page === 'legal' && (
              <LegalPolicyPage policy={legalPolicy} onNavigate={navigate} />
            )}
          </>
        )}
      </main>

      <Footer
        contactInfo={contactInfo}
        socialLinks={socialLinks}
        onNavigate={navigate}
        onOpenLegal={handleOpenLegal}
      />

      <PackageCheckoutModal
        pkg={checkoutPackage}
        userProfile={userProfile}
        whatsappNumber={contactInfo.whatsapp}
        onClose={() => setCheckoutPackage(null)}
        onOrderCreated={() => {
          // Order saved to Cloud SQL PostgreSQL
        }}
      />
    </div>
  );
}
