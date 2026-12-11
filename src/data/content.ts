import type { AppLanguage, LegalPolicyType } from '../types.ts';

export const CALENDLY_BOOKING_URL = 'https://calendly.com/stockandsell-consultation/30min';

export interface ServiceDefinition {
  slug: string;
  index: string;
  title: string;
  shortDesc: string;
  longDesc: string;
  highlights: string[];
  deliverables: string[];
  idealFor: string;
  turnaround: string;
}

export const CORE_SERVICES: ServiceDefinition[] = [
  {
    slug: 'business-consulting',
    index: '01',
    title: 'Business Consulting',
    shortDesc: 'Business identification, planning and development.',
    longDesc:
      'Structured market validation, capital planning, and operational roadmaps tailored for entrepreneurs launching or expanding cross-border ventures between the United States, China, and Africa.',
    highlights: [
      'Opportunity feasibility & startup capital modeling',
      'Comprehensive go-to-market business plans',
      'Unit economics & pricing margin structures',
      'Follow-up execution advisory & milestone reviews',
    ],
    deliverables: [
      'Executive Business Roadmap & Feasibility Memo',
      'Market Sizing & Competitor Benchmark Summary',
      'Capital Allocation & Risk Mitigation Checklist',
    ],
    idealFor: 'Founders, investors, and expanding SMEs validating new trade or manufacturing ventures.',
    turnaround: '7–21 business days depending on package tier',
  },
  {
    slug: 'china-product-sourcing',
    index: '02',
    title: 'China Product Sourcing',
    shortDesc: 'Manufacturer identification and procurement.',
    longDesc:
      'Direct manufacturer discovery across major Chinese industrial clusters (Guangzhou, Shenzhen, Yiwu, Ningbo, Qingdao, Zhengzhou) eliminating middleman markups while protecting product specs.',
    highlights: [
      'Direct OEM/ODM factory shortlisting across target categories',
      'Detailed RFQ comparison & landed-cost estimation',
      'Sample consolidation & physical specification validation',
      'Private-label & industrial packaging coordination',
    ],
    deliverables: [
      'Verified Factory Shortlist with Direct Contacts & Quotes',
      'EXW / FOB / CIF Unit Price & MOQ Comparison Sheet',
      'Consolidated Sample Dispatch & Technical Evaluation',
    ],
    idealFor: 'Importers, wholesalers, brands, and industrial buyers scaling direct factory procurement.',
    turnaround: '5–14 business days per product category',
  },
  {
    slug: 'supplier-verification',
    index: '03',
    title: 'Supplier Verification',
    shortDesc: 'Supplier research and factory verification coordination.',
    longDesc:
      'Protect your capital before wiring deposits. We verify corporate registrations, export licenses, production floor reality, and beneficiary banking credentials before contracts are signed.',
    highlights: [
      'Chinese Unified Social Credit Code & business license audit',
      'Factory vs. trading company physical verification',
      'On-site or live-video production line inspection',
      'Bank account & commercial invoice authenticity checks',
    ],
    deliverables: [
      'Supplier Verification & Risk Assessment Report',
      'Factory Floor Photo/Video Evidence Archive',
      'Recommended Contract & Milestone Payment Terms',
    ],
    idealFor: 'Buyers engaging new Chinese factories or committing to high-value machinery deposits.',
    turnaround: '3–7 business days per supplier',
  },
  {
    slug: 'chinese-translation',
    index: '04',
    title: 'Chinese Translation',
    shortDesc: 'Online and physical business interpretation.',
    longDesc:
      'Bilingual Mandarin-English commercial, technical, and negotiation interpretation—delivered live over Zoom, on-site in Chinese factories, or as precision translated contracts and manuals.',
    highlights: [
      'Real-time Zoom & WeChat supplier negotiation calls',
      'On-the-ground physical interpretation in China',
      'Commercial contracts, technical specs & user manuals',
      'Rapid emergency troubleshooting interpretation',
    ],
    deliverables: [
      'Dedicated Bilingual Trade Interpreter Session',
      'Post-Call Bilingual Action & Specification Summary',
      'Certified Commercial Document Translation Files',
    ],
    idealFor: 'Executives negotiating pricing, inspecting factories, or resolving technical specs in China.',
    turnaround: 'Same-day online booking; 48h for on-site China dispatch',
  },
  {
    slug: 'international-procurement',
    index: '05',
    title: 'International Procurement',
    shortDesc: 'Purchasing and shipping coordination.',
    longDesc:
      'End-to-end execution from purchase order issuance and pre-shipment quality control to container consolidation, ocean/air freight booking, and export documentation compliance.',
    highlights: [
      'Purchase order structuring & milestone payment tracking',
      'Pre-shipment quality control & container loading supervision',
      'FCL, LCL, Ro-Ro & air freight lane coordination',
      'Commercial invoice, packing list, CO & customs prep',
    ],
    deliverables: [
      'Pre-Shipment Quality Inspection & Loading Report',
      'Bill of Lading & Export Compliance Documentation Pack',
      'End-to-End Transit Milestone Tracking',
    ],
    idealFor: 'Organizations requiring coordinated factory release, inspection, and cross-border freight.',
    turnaround: 'Continuous coordination through port delivery',
  },
  {
    slug: 'business-development',
    index: '06',
    title: 'Business Development',
    shortDesc: 'Market research, growth and expansion strategies.',
    longDesc:
      'Strategic expansion planning across US, African, and global distribution channels—covering wholesale partnerships, federal/private contracting readiness, and multi-market scaling.',
    highlights: [
      'Cross-border market entry & distribution channel mapping',
      'Wholesale & B2B buyer acquisition frameworks',
      'Federal & private-sector contracting readiness advisory',
      'Supply chain cost optimization for margin expansion',
    ],
    deliverables: [
      'Market Expansion Strategy & Channel Playbook',
      'Partner & Distribution Outreach Architecture',
      '90-Day Execution KPIs & Revenue Milestones',
    ],
    idealFor: 'Established businesses entering international corridors or scaling wholesale product lines.',
    turnaround: '14–30 business days',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'CONSULT',
    subtitle: 'Discovery & Alignment',
    description:
      'Meet with our international trade advisors to evaluate your business model, target market, capital range, and regulatory requirements.',
  },
  {
    step: '02',
    title: 'PLAN',
    subtitle: 'Research & Roadmap',
    description:
      'We build a concrete sourcing, market-entry, or manufacturing plan complete with supplier criteria, cost structures, and risk controls.',
  },
  {
    step: '03',
    title: 'SOURCE',
    subtitle: 'Verify & Negotiate',
    description:
      'Our bilingual specialists identify vetted manufacturers in China, verify factory credentials, coordinate samples, and negotiate pricing.',
  },
  {
    step: '04',
    title: 'LAUNCH',
    subtitle: 'Inspect & Scale',
    description:
      'Oversee quality control, coordinate international freight to your destination port, and execute your commercial launch with ongoing advisory.',
  },
];

export const TRANSLATION_TIERS = [
  {
    id: 'online_interpretation',
    title: 'Online Chinese Interpretation',
    unitLabel: 'Hours',
    rateUsd: 85,
    unitName: 'hour',
    summary: 'Live Mandarin-English interpretation via Zoom, Teams, or WeChat for factory calls and product briefings.',
  },
  {
    id: 'physical_china',
    title: 'Physical Interpretation in China',
    unitLabel: 'Days',
    rateUsd: 380,
    unitName: 'day',
    summary: 'On-site bilingual trade interpreter accompanying you to factories, Canton Fair, Yiwu market, and industrial parks.',
  },
  {
    id: 'negotiation',
    title: 'Business Negotiation Interpretation',
    unitLabel: 'Hours',
    rateUsd: 120,
    unitName: 'hour',
    summary: 'Senior commercial interpreter trained in MOQ, Incoterms, tooling deposits, and warranty contract negotiation.',
  },
  {
    id: 'written_translation',
    title: 'Written Translation',
    unitLabel: '500-Word Units',
    rateUsd: 45,
    unitName: '500-word unit',
    summary: 'Precision translation of supplier contracts, technical spec sheets, equipment manuals, and compliance labels.',
  },
  {
    id: 'emergency',
    title: 'Emergency Interpretation',
    unitLabel: 'Hours',
    rateUsd: 165,
    unitName: 'hour',
    summary: 'Priority rapid-response Mandarin interpreter for urgent shipment holds, port issues, or time-critical calls.',
  },
  {
    id: 'full_day',
    title: 'Full-Day Interpretation',
    unitLabel: 'Full Days (8h)',
    rateUsd: 490,
    unitName: 'full day',
    summary: 'Dedicated 8-hour remote or local trade interpretation coverage for intensive multi-factory audit days.',
  },
] as const;

export const LEGAL_POLICIES: Record<
  LegalPolicyType,
  { title: string; updated: string; sections: Array<{ heading: string; body: string }> }
> = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'Stock\'n Sell LLC collects contact information, company details, product sourcing specifications, and consultation notes submitted voluntarily through our website forms, client portal, and booking workflows.',
      },
      {
        heading: '2. How We Use Your Data',
        body: 'Information is used solely to deliver international business consulting, supplier verification, product sourcing coordination, interpretation services, and client account administration. We never sell client sourcing briefs or contact data to third parties.',
      },
      {
        heading: '3. Data Security & Retention',
        body: 'Account authentication is secured via Google/Firebase identity tokens and encrypted transport. Sourcing briefs and client documents remain confidential under standard non-disclosure principles.',
      },
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Scope of Consulting Services',
        body: 'Stock\'n Sell LLC provides international business consulting, supplier research, interpretation, and procurement coordination. Market research figures and startup capital estimates represent analytical projections and are not guaranteed financial returns.',
      },
      {
        heading: '2. Client Responsibilities',
        body: 'Clients are responsible for providing accurate product specifications, destination compliance requirements, and timely feedback during sourcing and quality control windows.',
      },
      {
        heading: '3. Governing Jurisdiction',
        body: 'All consulting engagements are governed by applicable United States commercial statutes and the written service agreement executed upon package selection.',
      },
    ],
  },
  refund: {
    title: 'Refund Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Initial Deposits & Milestone Work',
        body: 'Initial package deposits (e.g., $750 for Gold, $1,250 for Platinum, or $500 for Silver) allocate dedicated advisor time and China research resources immediately upon booking.',
      },
      {
        heading: '2. Eligibility for Partial Refunds',
        body: 'If a client cancels in writing before discovery consultation or supplier identification has commenced, unused consulting hours may be refunded minus an administrative onboarding fee within 10 business days.',
      },
      {
        heading: '3. Non-Refundable Completed Deliverables',
        body: 'Once consultation hours, market research deliverables, supplier shortlists, or on-site interpretation days have been delivered, associated fees are non-refundable.',
      },
    ],
  },
  cancellation: {
    title: 'Cancellation Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Consultation Rescheduling',
        body: 'Scheduled Zoom or Calendly consultations may be rescheduled at no charge with at least 24 hours advance notice through your Client Dashboard or by contacting our desk.',
      },
      {
        heading: '2. Physical China Interpretation',
        body: 'On-site physical interpretation bookings in China require at least 72 hours notice for cancellation or date changes to avoid travel commitment charges.',
      },
      {
        heading: '3. Recurring / Ongoing Retainers',
        body: 'Where recurring billing is configured for an active engagement, clients may pause or cancel upcoming cycles in writing at least 7 days prior to the next billing date.',
      },
    ],
  },
};

export const UI_TRANSLATIONS: Record<
  AppLanguage,
  {
    tagline: string;
    heroHeadline: string;
    heroSubhead: string;
    bookCta: string;
    explorePackagesCta: string;
    requestSourcingCta: string;
    navHome: string;
    navServices: string;
    navPackages: string;
    navSourcing: string;
    navOpportunities: string;
    navMore: string;
    navLogin: string;
    navDashboard: string;
  }
> = {
  en: {
    tagline: 'Discover. Plan. Source. Launch. Grow.',
    heroHeadline: 'From Business Ideas to Global Business Execution.',
    heroSubhead:
      'We help entrepreneurs and businesses identify profitable opportunities, source quality products from China, overcome language barriers and successfully navigate international trade.',
    bookCta: 'Book a Consultation',
    explorePackagesCta: 'Explore Our Packages',
    requestSourcingCta: 'Request Product Sourcing',
    navHome: 'Home',
    navServices: 'Services',
    navPackages: 'Packages',
    navSourcing: 'China Sourcing',
    navOpportunities: 'Opportunities',
    navMore: 'More',
    navLogin: 'Client Login',
    navDashboard: 'Dashboard',
  },
  zh: {
    tagline: '探索 · 规划 · 采购 · 启动 · 增长',
    heroHeadline: '从商业构想到全球商业落地执行。',
    heroSubhead:
      '我们助力企业家与企业发掘高潜力商机、对接中国优质工厂资源、消除语言沟通障碍，并高效开展国际贸易与跨境采购。',
    bookCta: '预约咨询',
    explorePackagesCta: '查看咨询套餐',
    requestSourcingCta: '提交采购需求',
    navHome: '首页',
    navServices: '核心服务',
    navPackages: '咨询套餐',
    navSourcing: '中国采购',
    navOpportunities: '商业机会',
    navMore: '更多',
    navLogin: '客户登录',
    navDashboard: '控制台',
  },
  fr: {
    tagline: 'Découvrir. Planifier. Sourcer. Lancer. Croître.',
    heroHeadline: 'De l\'idée d\'entreprise à l\'exécution commerciale mondiale.',
    heroSubhead:
      'Nous aidons les entrepreneurs et les entreprises à identifier des opportunités rentables, s\'approvisionner en Chine, lever les barrières linguistiques et réussir le commerce international.',
    bookCta: 'Réserver une consultation',
    explorePackagesCta: 'Découvrir nos forfaits',
    requestSourcingCta: 'Demander un sourcing',
    navHome: 'Accueil',
    navServices: 'Services',
    navPackages: 'Forfaits',
    navSourcing: 'Sourcing Chine',
    navOpportunities: 'Opportunités',
    navMore: 'Plus',
    navLogin: 'Espace Client',
    navDashboard: 'Tableau de bord',
  },
  es: {
    tagline: 'Descubrir. Planificar. Abastecer. Lanzar. Crecer.',
    heroHeadline: 'De ideas de negocio a ejecución comercial global.',
    heroSubhead:
      'Ayudamos a emprendedores y empresas a identificar oportunidades rentables, abastecerse en China, superar barreras idiomáticas y operar en el comercio internacional.',
    bookCta: 'Reservar Consulta',
    explorePackagesCta: 'Explorar Paquetes',
    requestSourcingCta: 'Solicitar Sourcing',
    navHome: 'Inicio',
    navServices: 'Servicios',
    navPackages: 'Paquetes',
    navSourcing: 'Sourcing China',
    navOpportunities: 'Oportunidades',
    navMore: 'Más',
    navLogin: 'Acceso Clientes',
    navDashboard: 'Panel',
  },
};
