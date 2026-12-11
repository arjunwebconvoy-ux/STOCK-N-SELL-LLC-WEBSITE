import { useState } from 'react';
import { Calendar, ChevronDown, Globe, Menu, UserCircle2, X } from 'lucide-react';
import { BrandLogo } from './BrandMark.tsx';
import { CALENDLY_BOOKING_URL, UI_TRANSLATIONS } from '../data/content.ts';
import type { AppLanguage, AppPage, UserProfile } from '../types.ts';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage, param?: string) => void;
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  userProfile: UserProfile | null;
  calendlyUrl?: string;
}

export function Navbar({
  currentPage,
  onNavigate,
  language,
  onLanguageChange,
  userProfile,
  calendlyUrl = CALENDLY_BOOKING_URL,
}: NavbarProps) {
  const bookingHref = calendlyUrl || CALENDLY_BOOKING_URL;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const t = UI_TRANSLATIONS[language];

  const handleNav = (page: AppPage, param?: string) => {
    setMobileOpen(false);
    setServicesOpen(false);
    setResourcesOpen(false);
    onNavigate(page, param);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-4">
        {/* Left Brand Lockup matching reference header */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-left focus-visible:outline-2 focus-visible:outline-[#EA580C] rounded-md"
        >
          <BrandLogo />
        </button>

        {/* Center Navigation matching reference: Home, Services v, Packages, About Us, Resources v, Contact */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13.5px] font-semibold text-[#0A2540]">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              currentPage === 'home'
                ? 'border-[#EA580C] text-[#061838]'
                : 'border-transparent hover:text-[#EA580C]'
            }`}
          >
            {t.navHome}
          </button>

          {/* Services Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setServicesOpen((v) => !v);
                setResourcesOpen(false);
              }}
              className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                ['services', 'service-detail', 'sourcing', 'translation', 'manufacturing', 'manufacturing-detail'].includes(
                  currentPage,
                )
                  ? 'border-[#EA580C] text-[#061838]'
                  : 'border-transparent hover:text-[#EA580C]'
              }`}
            >
              <span>{t.navServices}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {servicesOpen && (
              <div
                onMouseLeave={() => setServicesOpen(false)}
                className="absolute left-0 mt-3 w-64 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50"
              >
                {[
                  { page: 'services' as AppPage, label: 'All Consulting Services' },
                  { page: 'sourcing' as AppPage, label: 'China Product Sourcing' },
                  { page: 'translation' as AppPage, label: 'Chinese Translation & Calculator' },
                  { page: 'manufacturing' as AppPage, label: 'Manufacturing Solutions' },
                  { page: 'service-detail' as AppPage, param: 'supplier-verification', label: 'Supplier Verification' },
                  { page: 'service-detail' as AppPage, param: 'international-procurement', label: 'International Procurement' },
                  { page: 'service-detail' as AppPage, param: 'business-development', label: 'Business Development' },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleNav(item.page, item.param)}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#EA580C] transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleNav('packages')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              currentPage === 'packages'
                ? 'border-[#EA580C] text-[#061838]'
                : 'border-transparent hover:text-[#EA580C]'
            }`}
          >
            {t.navPackages}
          </button>

          <button
            type="button"
            onClick={() => handleNav('about')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              currentPage === 'about'
                ? 'border-[#EA580C] text-[#061838]'
                : 'border-transparent hover:text-[#EA580C]'
            }`}
          >
            About Us
          </button>

          {/* Resources Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setResourcesOpen((v) => !v);
                setServicesOpen(false);
              }}
              className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                ['blog', 'blog-detail', 'opportunities'].includes(currentPage)
                  ? 'border-[#EA580C] text-[#061838]'
                  : 'border-transparent hover:text-[#EA580C]'
              }`}
            >
              <span>Resources</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {resourcesOpen && (
              <div
                onMouseLeave={() => setResourcesOpen(false)}
                className="absolute left-0 mt-3 w-56 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50"
              >
                <button
                  type="button"
                  onClick={() => handleNav('opportunities')}
                  className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#EA580C]"
                >
                  Business Opportunities
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('blog')}
                  className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#EA580C]"
                >
                  Resources &amp; Blog
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleNav('contact')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              currentPage === 'contact'
                ? 'border-[#EA580C] text-[#061838]'
                : 'border-transparent hover:text-[#EA580C]'
            }`}
          >
            Contact
          </button>
        </nav>

        {/* Right Utility & Primary CTA matching reference */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 text-slate-500">
            <Globe className="w-3.5 h-3.5" />
            <label htmlFor="lang-select" className="sr-only">
              Language
            </label>
            <select
              id="lang-select"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as AppLanguage)}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="zh">中文</option>
              <option value="fr">FR</option>
              <option value="es">ES</option>
            </select>
          </div>

          {userProfile ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNav('client-dashboard')}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0A2540] hover:text-[#EA580C] whitespace-nowrap shrink-0"
              >
                <UserCircle2 className="w-4 h-4" />
                <span>{t.navDashboard}</span>
              </button>
              {userProfile.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => handleNav('admin-dashboard')}
                  className="px-2.5 py-1 text-xs font-bold text-[#061838] bg-[#FDE68A] border border-[#F59E0B] rounded-md whitespace-nowrap shrink-0"
                >
                  Admin
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('login')}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0A2540] hover:text-[#EA580C] transition-colors whitespace-nowrap shrink-0"
            >
              <UserCircle2 className="w-4 h-4 text-[#0A2540]" />
              <span>{t.navLogin}</span>
            </button>
          )}

          <a
            href={bookingHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-bold text-white bg-gradient-to-r from-[#EA580C] to-[#F97316] hover:from-[#c2410c] hover:to-[#ea580c] rounded-lg shadow-sm transition-all whitespace-nowrap shrink-0"
          >
            <Calendar className="w-4 h-4" />
            <span>{t.bookCta}</span>
          </a>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="lg:hidden p-2 rounded-lg text-[#0A2540] hover:bg-slate-100"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2 max-h-[82vh] overflow-y-auto">
          {[
            { page: 'home' as AppPage, label: 'Home' },
            { page: 'about' as AppPage, label: 'About Us' },
            { page: 'services' as AppPage, label: 'Our Services' },
            { page: 'packages' as AppPage, label: 'Consulting Packages' },
            { page: 'opportunities' as AppPage, label: 'Business Opportunities' },
            { page: 'sourcing' as AppPage, label: 'China Product Sourcing' },
            { page: 'manufacturing' as AppPage, label: 'Manufacturing Solutions' },
            { page: 'translation' as AppPage, label: 'Translation Services' },
            { page: 'blog' as AppPage, label: 'Resources & Blog' },
            { page: 'contact' as AppPage, label: 'Contact Us' },
          ].map((item) => (
            <button
              key={item.page}
              type="button"
              onClick={() => handleNav(item.page)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold ${
                currentPage === item.page
                  ? 'bg-[#061838] text-white'
                  : 'text-slate-800 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-semibold text-slate-500">Language</span>
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as AppLanguage)}
                className="border border-slate-200 rounded-md px-2 py-1 text-xs"
              >
                <option value="en">English</option>
                <option value="zh">中文</option>
                <option value="fr">Français</option>
                <option value="es">Español</option>
              </select>
            </div>
            {userProfile ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('client-dashboard')}
                  className="w-full py-2.5 px-4 text-sm font-semibold border border-slate-300 rounded-lg text-slate-900"
                >
                  Client Dashboard
                </button>
                {userProfile.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => handleNav('admin-dashboard')}
                    className="w-full py-2.5 px-4 text-sm font-semibold bg-[#FDE68A] border border-[#F59E0B] rounded-lg text-slate-900"
                  >
                    Admin Dashboard
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('login')}
                className="w-full py-2.5 px-4 text-sm font-semibold border border-slate-300 rounded-lg text-slate-900"
              >
                Client Login
              </button>
            )}
            <a
              href={bookingHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="block text-center w-full py-2.5 px-4 text-sm font-bold bg-gradient-to-r from-[#EA580C] to-[#F97316] text-white rounded-lg"
            >
              {t.bookCta}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
