import { count, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  blogPosts,
  businessOpportunities,
  consultingPackages,
  manufacturingSolutions,
  siteSettings,
  users,
  type ContactInfo,
  type SiteCredentials,
  type SocialLinks,
} from './schema.ts';

const ADMIN_EMAIL = (process.env['ADMIN_EMAIL'] || 'arjun9676kumar@gmail.com').toLowerCase();

let seedPromise: Promise<void> | null = null;

export async function getOrCreateUser(uid: string, email: string, displayName = '') {
  try {
    const normalizedEmail = email.toLowerCase();
    const isInitialAdmin = normalizedEmail === ADMIN_EMAIL;

    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing[0]) {
      const updates: Partial<typeof users.$inferInsert> = { email: normalizedEmail };
      if (displayName && !existing[0].displayName) {
        updates.displayName = displayName;
      }
      if (isInitialAdmin && existing[0].role !== 'admin') {
        updates.role = 'admin';
      }
      const [updated] = await db
        .update(users)
        .set(updates)
        .where(eq(users.uid, uid))
        .returning();
      return updated;
    }

    const [created] = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        displayName: displayName || normalizedEmail.split('@')[0],
        role: isInitialAdmin ? 'admin' : 'client',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: normalizedEmail },
      })
      .returning();
    return created;
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}

export const DEFAULT_CREDENTIALS: SiteCredentials = {
  heading: 'Registered Federal & Private Sector Contracting Company',
  cage: '271Q1',
  uei: 'DVCXVSUF76G7',
  usdot: '7774284',
  scac: 'BRDS',
  csb: 'SB26-103781',
  duns: '144981146',
  verificationNote: 'Credentials maintained and verified by Stock\'n Sell LLC corporate compliance.',
};

export const DEFAULT_CONTACT_INFO: ContactInfo = {
  email: 'consulting@stocknsell.com',
  phone: '+1 (800) 555-0194',
  whatsapp: '+18005550194',
  headquarters: 'United States · China · Africa Trade Operations',
  operatingHours: 'Mon – Fri · 08:30 – 18:00 EST / CST Coordination',
  calendlyUrl: 'https://calendly.com/stockandsell-consultation/30min',
};

export const DEFAULT_SOCIAL_LINKS: SocialLinks = {
  linkedin: 'https://linkedin.com',
  instagram: 'https://instagram.com',
  facebook: 'https://facebook.com',
  youtube: 'https://youtube.com',
  x: 'https://x.com',
};

async function runSeed(): Promise<void> {
  try {
    const [{ value: pkgCount }] = await db.select({ value: count() }).from(consultingPackages);
    if (pkgCount === 0) {
      await db.insert(consultingPackages).values([
        {
          slug: 'silver',
          name: 'Silver Package',
          tagline: 'Focused Discovery & Market Roadmap',
          priceUsd: 500,
          initialPaymentUsd: 500,
          remainingBalanceUsd: 0,
          billingType: 'one-time',
          consultationHours: 2,
          interpretationHours: 0,
          productCategories: 1,
          supplierIdentifications: 0,
          followUpDays: 7,
          followUpSupportHours: 1,
          featured: false,
          sortOrder: 1,
          benefits: [
            '2 hours consultation',
            'Business discovery and roadmap',
            'Preliminary market research and projections',
            '7 days follow-up',
            '1 hour follow-up support',
          ],
        },
        {
          slug: 'gold',
          name: 'Gold Package',
          tagline: 'Structured China Sourcing & Interpretation',
          priceUsd: 1500,
          initialPaymentUsd: 750,
          remainingBalanceUsd: 750,
          billingType: 'one-time',
          consultationHours: 5,
          interpretationHours: 3,
          productCategories: 3,
          supplierIdentifications: 5,
          followUpDays: 15,
          followUpSupportHours: 2,
          featured: true,
          sortOrder: 2,
          benefits: [
            'Everything included in Silver',
            '5 hours total consultation',
            'Detailed market research and projections',
            '3 product categories',
            '5 supplier identifications',
            '3 hours Chinese interpretation',
            '15 days follow-up',
            '2 hours follow-up support',
          ],
        },
        {
          slug: 'platinum',
          name: 'Platinum Package',
          tagline: 'End-to-End Execution & Factory Verification',
          priceUsd: 2500,
          initialPaymentUsd: 1250,
          remainingBalanceUsd: 1250,
          billingType: 'one-time',
          consultationHours: 10,
          interpretationHours: 10,
          productCategories: 5,
          supplierIdentifications: 10,
          followUpDays: 30,
          followUpSupportHours: 10,
          featured: false,
          sortOrder: 3,
          benefits: [
            'Everything included in Gold and Silver',
            '10 hours total consultation',
            'Detailed market research and projections',
            '5 product categories',
            '10 supplier identifications',
            '10 hours Chinese interpretation',
            'Business plan',
            'Factory visit coordination',
            'Sample coordination',
            'Quality control coordination',
            '30 days follow-up',
            '10 hours follow-up support',
          ],
        },
      ]);
    }

    const [{ value: mfgCount }] = await db.select({ value: count() }).from(manufacturingSolutions);
    if (mfgCount === 0) {
      await db.insert(manufacturingSolutions).values([
        {
          slug: 'cassava-processing-lines',
          title: 'Cassava Processing Production Lines',
          category: 'Agro-Industrial Processing',
          summary: 'Turnkey automated washing, peeling, grating, dewatering, and starch/flour drying systems sourced directly from audited manufacturers.',
          description:
            'Designed for commercial agro-processors across Africa, Asia, and the Americas. Stock\'n Sell coordinates OEM engineering scoping, factory verification, electrical compatibility checks, and port-to-site logistics.',
          imageUrl: '/src/assets/images/mfg_cassava_line_1796883422237.jpg',
          sortOrder: 1,
          specifications: [
            { label: 'Line Configuration', value: 'Garri, High-Quality Cassava Flour (HQCF), or Native Starch' },
            { label: 'Throughput Scope', value: 'Configured to client daily raw-tuber target (Editable by Admin)' },
            { label: 'Contact Material', value: 'Food-grade 304 stainless steel processing contact surfaces' },
            { label: 'Control Architecture', value: 'Centralized industrial motor control & optional PLC automation' },
          ],
          features: [
            'Factory-verified agro-machinery manufacturers in China',
            'Pre-shipment operational run inspection and video verification',
            'Spare parts provisioning and operator manual translation',
            'Export crating and containerized ocean freight coordination',
          ],
        },
        {
          slug: 'brick-and-block-lines',
          title: 'Brick and Block Production Lines',
          category: 'Construction Materials',
          summary: 'Hydraulic concrete block, hollow brick, and interlocking paver production plants built for commercial infrastructure scale.',
          description:
            'We source complete batching, mixing, vibration-molding, and palletizing lines matched to local aggregate availability and regional building codes.',
          imageUrl: '/src/assets/images/mfg_brick_block_1796883422779.jpg',
          sortOrder: 2,
          specifications: [
            { label: 'Molding System', value: 'High-pressure hydraulic vibration press with interchangeable molds' },
            { label: 'Output Formats', value: 'Hollow blocks, solid bricks, curbstones, interlocking pavers' },
            { label: 'Batching & Mixing', value: 'Twin-shaft concrete mixer with aggregate hopper integration' },
            { label: 'Configuration Status', value: 'Project-scoped engineering specs (Editable by Admin)' },
          ],
          features: [
            'Custom mold fabrication for regional brick dimensions',
            'Manufacturer audit and hydraulic component verification',
            'Container load optimization for reduced ocean freight cost',
            'Remote or on-site Chinese technical interpreter support',
          ],
        },
        {
          slug: 'soybean-oil-lines',
          title: 'Soybean Oil Manufacturing Lines',
          category: 'Edible Oil Refining',
          summary: 'Complete seed cleaning, crushing, solvent or mechanical extraction, and multi-stage edible oil refining systems.',
          description:
            'Built for commercial food-grade edible oil production. Our team manages factory due diligence, pressure-vessel certification checks, and bilingual technical negotiation.',
          imageUrl: '/src/assets/images/mfg_soybean_oil_1796883421837.jpg',
          sortOrder: 3,
          specifications: [
            { label: 'Extraction Method', value: 'Mechanical expeller pressing or solvent extraction line' },
            { label: 'Refining Stages', value: 'Degumming, neutralization, bleaching, and deodorization' },
            { label: 'Plant Scope', value: 'Small commercial to industrial refinery scale (Editable by Admin)' },
            { label: 'Compliance Docs', value: 'Factory material certificates and export inspection pack' },
          ],
          features: [
            'Direct sourcing from specialized oil-refinery equipment OEMs',
            'Bilingual technical specification review prior to deposit',
            'Bottling & packaging line add-on coordination',
            'Quality control checkpoints prior to factory release',
          ],
        },
        {
          slug: 'dump-trucks-heavy-machinery',
          title: 'Dump Trucks and Heavy Machinery',
          category: 'Fleet & Earthmoving',
          summary: 'Commercial tipper dump trucks, wheel loaders, excavators, and road-grading equipment for mining, hauling, and civil works.',
          description:
            'Stock\'n Sell facilitates verified fleet procurement for logistics contractors, mining operations, and municipal development firms with transparent VIN/chassis verification.',
          imageUrl: '/src/assets/images/mfg_dump_trucks_1796883423793.jpg',
          sortOrder: 4,
          specifications: [
            { label: 'Equipment Classes', value: '6x4 / 8x4 Dump Trucks, Excavators, Wheel Loaders, Graders' },
            { label: 'Drive & Compliance', value: 'LHD/RHD and regional emissions matched to destination port' },
            { label: 'Condition Options', value: 'Factory-new or certified inspected commercial units' },
            { label: 'Shipping Mode', value: 'Ro-Ro vessel, flat-rack, or bulk carrier coordination' },
          ],
          features: [
            'Independent physical inspection and chassis serial verification',
            'USDOT / SCAC-experienced freight and export documentation support',
            'Maintenance filter & wear-part kits bundled per shipment',
            'Direct supplier price negotiation with transparent milestones',
          ],
        },
        {
          slug: 'industrial-manufacturing-equipment',
          title: 'Other Industrial Manufacturing Equipment',
          category: 'Custom Turnkey Plants',
          summary: 'Water bottling lines, plastic recycling plants, packaging automation, solar assembly, and custom industrial machinery.',
          description:
            'Need a specialized production line outside our core four showcases? Our China sourcing specialists identify qualified OEMs, verify export track records, and manage end-to-end procurement.',
          imageUrl: '/src/assets/images/hero_global_trade_1796883422171.jpg',
          sortOrder: 5,
          specifications: [
            { label: 'Supported Sectors', value: 'Bottling, Packaging, Plastics, Textiles, Metal Fabrication' },
            { label: 'Verification Standard', value: 'Business license check, factory floor audit, sample validation' },
            { label: 'Specification Control', value: 'Tailored to buyer engineering brief (Editable by Admin)' },
            { label: 'Trade Terms', value: 'EXW, FOB, CIF, or door-to-port coordinated delivery' },
          ],
          features: [
            'Shortlist of verified manufacturers with export credentials',
            'Bilingual engineering calls and live factory video walk-throughs',
            'Milestone-protected contract and inspection coordination',
            'Seamless transition from consulting roadmap to procurement',
          ],
        },
      ]);
    }

    const [{ value: oppCount }] = await db.select({ value: count() }).from(businessOpportunities);
    if (oppCount === 0) {
      await db.insert(businessOpportunities).values([
        {
          slug: 'commercial-retail-wholesale-hub',
          title: 'Private-Label Retail & Wholesale Distribution',
          industry: 'Retail and Wholesale',
          country: 'USA & West Africa',
          category: 'Consumer Goods',
          estimatedCapitalMinUsd: 15000,
          estimatedCapitalMaxUsd: 65000,
          marketPotential: 'Strong recurring wholesale velocity across household consumables, packaging supplies, and hardware staples when backed by direct factory margins.',
          sourcingNotes: 'Consolidate 3–5 complementary SKUs in Yiwu or Guangzhou into mixed 20ft/40ft containers with custom private-label packaging.',
          riskNotes: 'Inventory holding costs, seasonal demand swings, and port customs clearance delays require conservative working-capital buffers.',
          disclaimer: 'Research-based estimate only; not a guarantee of revenue or profit.',
        },
        {
          slug: 'heavy-equipment-fleet-leasing',
          title: 'Construction & Mining Heavy Equipment Leasing',
          industry: 'Heavy Equipment',
          country: 'Ghana, Nigeria & Kenya',
          category: 'Fleet Operations',
          estimatedCapitalMinUsd: 95000,
          estimatedCapitalMaxUsd: 350000,
          marketPotential: 'Sustained civil infrastructure, quarry haulage, and road-grading contracts create consistent day-rate demand for reliable dump trucks and loaders.',
          sourcingNotes: 'Source factory-direct tipper trucks and excavators with bundled 12-month wear-part kits to minimize field downtime.',
          riskNotes: 'Preventative maintenance discipline, operator training, and import duty structures materially impact payback periods.',
          disclaimer: 'Research-based estimate only; actual contract yields vary by region.',
        },
        {
          slug: 'agro-industrial-cassava-processing',
          title: 'Automated Cassava Flour & Starch Processing Plant',
          industry: 'Manufacturing',
          country: 'Nigeria, Ivory Coast & Brazil',
          category: 'Agro-Processing',
          estimatedCapitalMinUsd: 60000,
          estimatedCapitalMaxUsd: 240000,
          marketPotential: 'Value-added food processing reduces post-harvest spoilage and supplies bakeries, breweries, and industrial adhesive buyers.',
          sourcingNotes: 'Turnkey stainless steel washing, grating, flash-drying, and bagging lines sourced from audited Chinese food-machinery plants.',
          riskNotes: 'Raw tuber supply-chain consistency, three-phase power/generator sizing, and food safety licensing must be secured pre-launch.',
          disclaimer: 'Research-based estimate only; depends on feedstock pricing and plant utilization.',
        },
        {
          slug: 'commercial-solar-electronics-distribution',
          title: 'Solar Inverters, Lithium Storage & Smart Electronics',
          industry: 'Electronics',
          country: 'USA, South Africa & East Africa',
          category: 'Clean Energy & Tech',
          estimatedCapitalMinUsd: 25000,
          estimatedCapitalMaxUsd: 110000,
          marketPotential: 'High commercial and residential adoption of hybrid solar inverters, LiFePO4 battery packs, and energy-efficient LED lighting.',
          sourcingNotes: 'Direct factory qualification in Shenzhen and Ningbo with UL/CE/IEC test report verification and warranty spares.',
          riskNotes: 'Rapid technology cycles, battery air/sea hazmat compliance, and warranty servicing require vetted Tier-1 OEMs.',
          disclaimer: 'Research-based estimate only; certification requirements vary by destination.',
        },
        {
          slug: 'concrete-brick-paver-plant',
          title: 'Interlocking Brick, Block & Paver Manufacturing',
          industry: 'Construction Materials',
          country: 'Tanzania, Senegal & USA',
          category: 'Building Materials',
          estimatedCapitalMinUsd: 45000,
          estimatedCapitalMaxUsd: 180000,
          marketPotential: 'Urban housing expansion and municipal paving projects sustain local demand for uniform, high-compression concrete masonry.',
          sourcingNotes: 'Hydraulic brick molding lines with multiple interchangeable steel molds shipped via 40ft High-Cube containers.',
          riskNotes: 'Local cement pricing, aggregate haulage distance, and curing yard space determine unit cost competitiveness.',
          disclaimer: 'Research-based estimate only; site feasibility study recommended.',
        },
        {
          slug: 'cross-border-freight-fulfillment',
          title: 'Cross-Border Consolidation & Last-Mile Logistics',
          industry: 'Logistics and Distribution',
          country: 'USA, China & Global',
          category: 'Supply Chain Services',
          estimatedCapitalMinUsd: 30000,
          estimatedCapitalMaxUsd: 140000,
          marketPotential: 'Growing SME import volumes require reliable LCL/FCL consolidation, customs brokerage coordination, and regional warehousing.',
          sourcingNotes: 'Procurement of warehouse racking, pallet jacks, scanning hardware, and commercial delivery vans.',
          riskNotes: 'Ocean freight rate volatility, carrier compliance, and bonded warehouse licensing require structured SOPs.',
          disclaimer: 'Research-based estimate only; licensing and carrier rates fluctuate.',
        },
      ]);
    }

    const [{ value: blogCount }] = await db.select({ value: count() }).from(blogPosts);
    if (blogCount === 0) {
      await db.insert(blogPosts).values([
        {
          slug: 'how-to-verify-chinese-manufacturers-before-paying-deposit',
          title: 'How to Verify Chinese Manufacturers Before Paying a Deposit',
          category: 'Supplier Verification',
          excerpt: 'A practical five-point due diligence checklist covering business license checks, factory floor audits, and bank account verification.',
          content:
            'Before wiring an initial deposit to an overseas supplier, entrepreneurs must distinguish between direct OEM factories and unregistered trading intermediaries. Start by verifying the Chinese Unified Social Credit Code, cross-checking export customs history, and conducting a live video factory walkthrough during active production hours.\n\nAt Stock\'n Sell LLC, our bilingual verification specialists confirm company registration, inspect production capacity firsthand, and ensure the beneficiary bank account matches the verified corporate entity—protecting your capital before manufacturing begins.',
          authorName: 'Stock\'n Sell Advisory Team',
          readTime: '6 min read',
          publishedAt: '2026-11-18',
          isPublished: true,
        },
        {
          slug: 'planning-turnkey-industrial-production-lines-for-africa',
          title: 'Planning Turnkey Industrial Production Lines for Emerging Markets',
          category: 'Manufacturing',
          excerpt: 'Key engineering, power-grid, spare-parts, and port-clearance considerations when importing cassava, brick, or edible oil plants.',
          content:
            'Importing industrial manufacturing equipment involves far more than comparing FOB machinery prices. Plant owners must align voltage and phase specifications with local grid or diesel-generator capacity, confirm foundation civil-works drawings early, and bundle 12 to 24 months of critical wear parts inside the initial container.\n\nOur turnkey consulting framework bridges technical translation with manufacturer engineers so your installation team receives clear commissioning documentation.',
          authorName: 'Stock\'n Sell Industrial Desk',
          readTime: '7 min read',
          publishedAt: '2026-11-04',
          isPublished: true,
        },
        {
          slug: 'overcoming-language-barriers-in-china-price-negotiations',
          title: 'Overcoming Language Barriers in China Price & Quality Negotiations',
          category: 'Translation & Negotiation',
          excerpt: 'Why dedicated Mandarin business interpretation prevents costly specification misunderstandings and protects product tolerances.',
          content:
            'Automated chat translations frequently miss nuanced manufacturing tolerances, material grades, and Incoterms responsibilities. Having an experienced Mandarin-English business interpreter on factory calls ensures packaging dimensions, steel thickness, warranty terms, and inspection penalties are documented unambiguously in both languages.',
          authorName: 'Stock\'n Sell Language Services',
          readTime: '5 min read',
          publishedAt: '2026-10-22',
          isPublished: true,
        },
      ]);
    }

    // Seed site settings idempotently
    const settingsEntries: Array<{ key: string; value: Record<string, unknown> }> = [
      { key: 'credentials', value: DEFAULT_CREDENTIALS as unknown as Record<string, unknown> },
      { key: 'contact_info', value: DEFAULT_CONTACT_INFO as unknown as Record<string, unknown> },
      { key: 'social_links', value: DEFAULT_SOCIAL_LINKS as unknown as Record<string, unknown> },
    ];
    for (const entry of settingsEntries) {
      await db
        .insert(siteSettings)
        .values(entry)
        .onConflictDoNothing({ target: siteSettings.key });
    }

    // Upgrade placeholder or previous Calendly URL to current consultation URL
    const [existingContact] = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, 'contact_info'))
      .limit(1);
    const existingCalendly = existingContact?.value
      ? (existingContact.value as Record<string, unknown>)['calendlyUrl']
      : undefined;
    if (
      existingContact?.value &&
      (existingCalendly === 'https://calendly.com' ||
        existingCalendly === 'https://calendly.com/stockandsell-/30min')
    ) {
      await db
        .update(siteSettings)
        .set({
          value: {
            ...(existingContact.value as Record<string, unknown>),
            calendlyUrl: DEFAULT_CONTACT_INFO.calendlyUrl,
          },
          updatedAt: new Date(),
        })
        .where(eq(siteSettings.key, 'contact_info'));
    }
  } catch (error) {
    console.error('Database seed error:', error);
    throw error;
  }
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}
