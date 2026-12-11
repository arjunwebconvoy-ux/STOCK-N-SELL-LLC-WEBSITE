import 'dotenv/config';
import express from 'express';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'node:util';
import { GoogleGenAI } from '@google/genai';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from './src/db/index.ts';
import {
  blogPosts,
  businessOpportunities,
  consultations,
  consultingPackages,
  inquiries,
  manufacturingSolutions,
  newsletterSubscribers,
  packageOrders,
  siteSettings,
  sourcingRequests,
  translationBookings,
  users,
} from './src/db/schema.ts';
import {
  DEFAULT_CONTACT_INFO,
  DEFAULT_CREDENTIALS,
  DEFAULT_SOCIAL_LINKS,
  ensureSeeded,
  getOrCreateUser,
} from './src/db/seed.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const execFileAsync = promisify(execFile);

const STATIC_ZIP_SCRIPT = [
  'import os, sys, zipfile',
  'dist_dir = os.path.abspath(sys.argv[1])',
  'out_zip = sys.argv[2]',
  "with zipfile.ZipFile(out_zip, 'w', zipfile.ZIP_DEFLATED) as zf:",
  '    for root, dirs, files in os.walk(dist_dir):',
  "        dirs[:] = [d for d in dirs if not d.startswith('.')]",
  '        for fname in files:',
  "            if fname.startswith('.env') or fname == '.DS_Store':",
  '                continue',
  '            full_path = os.path.join(root, fname)',
  '            rel_path = os.path.relpath(full_path, dist_dir)',
  '            zf.write(full_path, rel_path)',
].join('\n');

const app = express();
app.use(express.json({ limit: '4mb' }));

// Lazy Gemini client initialized with required telemetry header
function getGeminiClient() {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function requireAdmin(req: AuthRequest, res: express.Response, next: express.NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  try {
    await ensureSeeded();
    const userRow = await getOrCreateUser(
      req.user.uid,
      req.user.email ?? '',
      req.user.name ?? '',
    );
    if (!userRow || userRow.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Administrator access required' });
      return;
    }
    next();
  } catch (error) {
    console.error('Admin verification failed:', error);
    res.status(500).json({ error: 'Unable to verify administrator permissions' });
  }
}

// ---------- PUBLIC CONTENT ROUTES ----------

app.get('/api/bootstrap', async (_req, res) => {
  try {
    await ensureSeeded();
    const [packages, solutions, opportunities, posts, settings] = await Promise.all([
      db.select().from(consultingPackages).orderBy(consultingPackages.sortOrder),
      db.select().from(manufacturingSolutions).orderBy(manufacturingSolutions.sortOrder),
      db.select().from(businessOpportunities),
      db.select().from(blogPosts).where(eq(blogPosts.isPublished, true)).orderBy(desc(blogPosts.publishedAt)),
      db.select().from(siteSettings),
    ]);

    const settingsMap = new Map(settings.map((s) => [s.key, s.value]));

    res.json({
      packages,
      solutions,
      opportunities,
      posts,
      credentials: settingsMap.get('credentials') ?? DEFAULT_CREDENTIALS,
      contactInfo: settingsMap.get('contact_info') ?? DEFAULT_CONTACT_INFO,
      socialLinks: settingsMap.get('social_links') ?? DEFAULT_SOCIAL_LINKS,
    });
  } catch (error) {
    console.error('Bootstrap fetch failed:', error);
    res.status(500).json({ error: 'Unable to load platform data. Please try again.' });
  }
});

app.get('/api/export-static', async (_req, res) => {
  try {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    const zipPath = '/tmp/stocknsell-static-site.zip';

    if (!fs.existsSync(indexHtmlPath)) {
      await execFileAsync('npx', ['vite', 'build'], { cwd: __dirname });
    }

    await execFileAsync('python3', ['-c', STATIC_ZIP_SCRIPT, distDir, zipPath], {
      cwd: __dirname,
    });

    if (!fs.existsSync(zipPath)) {
      res.status(500).json({ error: 'Static bundle could not be created.' });
      return;
    }

    res.setHeader('Content-Type', 'application/zip');
    res.download(zipPath, 'stocknsell-static-site.zip');
  } catch (error) {
    console.error('Static export failed:', error);
    res.status(500).json({ error: 'Unable to export static website archive.' });
  }
});

app.get('/api/export-static-html', async (_req, res) => {
  try {
    const distDir = path.resolve(__dirname, 'dist');
    const staticHtmlPath = path.join(distDir, 'stocknsell-static.html');

    if (!fs.existsSync(staticHtmlPath)) {
      await execFileAsync('npx', ['vite', 'build'], { cwd: __dirname });
    }

    if (!fs.existsSync(staticHtmlPath)) {
      res.status(500).json({ error: 'Static HTML export could not be generated.' });
      return;
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.download(staticHtmlPath, 'stocknsell-static.html');
  } catch (error) {
    console.error('Static HTML export failed:', error);
    res.status(500).json({ error: 'Unable to export standalone static HTML.' });
  }
});

// ---------- PUBLIC SUBMISSION ROUTES (Optional Auth links to Client Account) ----------

const consultationSchema = z.object({
  clientName: z.string().min(2).max(120),
  clientEmail: z.string().email().max(180),
  phone: z.string().max(40).optional().default(''),
  company: z.string().max(120).optional().default(''),
  country: z.string().min(2).max(80),
  serviceSlug: z.string().min(2).max(80).default('business-consulting'),
  topic: z.string().min(3).max(200),
  preferredDate: z.string().min(4).max(30),
  preferredTime: z.string().min(2).max(30),
  channel: z.enum(['zoom', 'calendly', 'whatsapp']).default('zoom'),
  notes: z.string().max(2000).optional().default(''),
});

app.post('/api/consultations', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = consultationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required consultation fields.', details: parsed.error.flatten() });
    return;
  }
  try {
    await ensureSeeded();
    let userId: number | null = null;
    if (req.user) {
      const user = await getOrCreateUser(req.user.uid, req.user.email ?? '', req.user.name ?? '');
      userId = user.id;
    }
    const meetingCode = Math.random().toString(36).slice(2, 10).toUpperCase();
    const meetingLink =
      parsed.data.channel === 'zoom'
        ? `https://zoom.us/j/${meetingCode}`
        : parsed.data.channel === 'calendly'
          ? 'https://calendly.com/stockandsell-consultation/30min'
          : 'https://wa.me/18005550194';

    const [created] = await db
      .insert(consultations)
      .values({
        ...parsed.data,
        userId,
        status: 'scheduled',
        meetingLink,
      })
      .returning();

    res.status(201).json({ consultation: created });
  } catch (error) {
    console.error('Failed to book consultation:', error);
    res.status(500).json({ error: 'Failed to schedule consultation. Please try again.' });
  }
});

const sourcingSchema = z.object({
  clientName: z.string().min(2).max(120),
  clientEmail: z.string().email().max(180),
  company: z.string().max(120).optional().default(''),
  country: z.string().min(2).max(80),
  productCategory: z.string().min(2).max(120),
  productName: z.string().min(2).max(160),
  targetQuantity: z.string().min(1).max(80),
  targetBudgetUsd: z.string().max(80).optional().default(''),
  specifications: z.string().min(5).max(3000),
  shippingDestination: z.string().min(2).max(160),
});

app.post('/api/sourcing-requests', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = sourcingSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required sourcing request fields.', details: parsed.error.flatten() });
    return;
  }
  try {
    await ensureSeeded();
    let userId: number | null = null;
    if (req.user) {
      const user = await getOrCreateUser(req.user.uid, req.user.email ?? '', req.user.name ?? '');
      userId = user.id;
    }
    const [created] = await db
      .insert(sourcingRequests)
      .values({
        ...parsed.data,
        userId,
        status: 'submitted',
      })
      .returning();
    res.status(201).json({ request: created });
  } catch (error) {
    console.error('Failed to create sourcing request:', error);
    res.status(500).json({ error: 'Failed to submit sourcing request. Please try again.' });
  }
});

const translationSchema = z.object({
  clientName: z.string().min(2).max(120),
  clientEmail: z.string().email().max(180),
  phone: z.string().max(40).optional().default(''),
  serviceType: z.enum([
    'online_interpretation',
    'physical_china',
    'negotiation',
    'written_translation',
    'emergency',
    'full_day',
  ]),
  languagePair: z.string().min(3).max(80),
  units: z.number().int().min(1).max(100000),
  locationCity: z.string().max(120).optional().default(''),
  preferredDate: z.string().min(4).max(30),
  notes: z.string().max(2000).optional().default(''),
});

const TRANSLATION_RATES_USD: Record<string, number> = {
  online_interpretation: 85, // per hour
  physical_china: 380, // per day
  negotiation: 120, // per hour
  written_translation: 45, // per 500-word unit
  emergency: 165, // per hour
  full_day: 490, // per full day
};

app.post('/api/translation-bookings', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = translationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please verify your translation booking details.', details: parsed.error.flatten() });
    return;
  }
  try {
    await ensureSeeded();
    let userId: number | null = null;
    if (req.user) {
      const user = await getOrCreateUser(req.user.uid, req.user.email ?? '', req.user.name ?? '');
      userId = user.id;
    }
    const unitRate = TRANSLATION_RATES_USD[parsed.data.serviceType] ?? 85;
    const estimatedCostUsd = unitRate * parsed.data.units;
    const [created] = await db
      .insert(translationBookings)
      .values({
        ...parsed.data,
        userId,
        estimatedCostUsd,
        status: 'pending',
      })
      .returning();
    res.status(201).json({ booking: created });
  } catch (error) {
    console.error('Failed to book translation service:', error);
    res.status(500).json({ error: 'Failed to submit translation booking.' });
  }
});

const packageOrderSchema = z.object({
  packageSlug: z.enum(['silver', 'gold', 'platinum']),
  clientName: z.string().min(2).max(120),
  clientEmail: z.string().email().max(180),
  company: z.string().max(120).optional().default(''),
  country: z.string().min(2).max(80),
  paymentMethod: z.enum(['stripe', 'paypal']),
  paymentOption: z.enum(['initial', 'full']),
});

app.post('/api/package-orders', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = packageOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required checkout fields.', details: parsed.error.flatten() });
    return;
  }
  try {
    await ensureSeeded();
    const [pkg] = await db
      .select()
      .from(consultingPackages)
      .where(eq(consultingPackages.slug, parsed.data.packageSlug))
      .limit(1);
    if (!pkg) {
      res.status(404).json({ error: 'Selected consulting package not found.' });
      return;
    }

    let userId: number | null = null;
    if (req.user) {
      const user = await getOrCreateUser(req.user.uid, req.user.email ?? '', req.user.name ?? '');
      userId = user.id;
    }

    const amountPaidUsd =
      parsed.data.paymentOption === 'full' ? pkg.priceUsd : pkg.initialPaymentUsd;
    const remainingBalanceUsd = Math.max(0, pkg.priceUsd - amountPaidUsd);
    const status = remainingBalanceUsd === 0 ? 'paid_in_full' : 'deposit_paid';
    const prefix = parsed.data.paymentMethod === 'stripe' ? 'STR' : 'PP';
    const transactionRef = `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    const [order] = await db
      .insert(packageOrders)
      .values({
        userId,
        packageSlug: pkg.slug,
        packageName: pkg.name,
        clientName: parsed.data.clientName,
        clientEmail: parsed.data.clientEmail,
        company: parsed.data.company,
        country: parsed.data.country,
        paymentMethod: parsed.data.paymentMethod,
        paymentOption: parsed.data.paymentOption,
        amountPaidUsd,
        remainingBalanceUsd,
        status,
        transactionRef,
      })
      .returning();

    res.status(201).json({ order });
  } catch (error) {
    console.error('Failed to process package order:', error);
    res.status(500).json({ error: 'Unable to record package order. Please try again.' });
  }
});

const inquirySchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(180),
  phone: z.string().max(40).optional().default(''),
  country: z.string().max(80).optional().default(''),
  category: z.string().min(2).max(80),
  subject: z.string().min(2).max(180),
  message: z.string().min(5).max(3000),
  solutionSlug: z.string().max(100).optional().default(''),
});

app.post('/api/inquiries', async (req, res) => {
  const parsed = inquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required inquiry fields.', details: parsed.error.flatten() });
    return;
  }
  try {
    await ensureSeeded();
    const [created] = await db
      .insert(inquiries)
      .values({
        ...parsed.data,
        status: 'new',
      })
      .returning();
    res.status(201).json({ inquiry: created });
  } catch (error) {
    console.error('Failed to save inquiry:', error);
    res.status(500).json({ error: 'Failed to submit inquiry. Please try again.' });
  }
});

const newsletterSchema = z.object({
  email: z.string().email().max(180),
});

app.post('/api/newsletter', async (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  try {
    await ensureSeeded();
    await db
      .insert(newsletterSubscribers)
      .values({ email: parsed.data.email.toLowerCase() })
      .onConflictDoNothing({ target: newsletterSubscribers.email });
    res.status(201).json({ subscribed: true, email: parsed.data.email.toLowerCase() });
  } catch (error) {
    console.error('Newsletter subscription failed:', error);
    res.status(500).json({ error: 'Unable to subscribe at this time.' });
  }
});

// ---------- GEMINI NANO BANANA 3 IMAGE GENERATION ROUTE ----------

const aiImageSchema = z.object({
  prompt: z.string().min(5).max(1200),
  imageSize: z.enum(['1K', '2K', '4K']).default('1K'),
  aspectRatio: z.enum(['1:1', '4:3', '16:9', '3:4']).default('16:9'),
});

app.post('/api/ai/generate-image', async (req, res) => {
  const parsed = aiImageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a descriptive prompt and valid image size (1K, 2K, or 4K).' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(400).json({
      error:
        'A billing-enabled Gemini API key is required for high-resolution image generation. Please configure GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-nano-banana-3',
      contents: {
        parts: [{ text: parsed.data.prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: parsed.data.aspectRatio,
          imageSize: parsed.data.imageSize,
        },
      },
    });

    let imageUrl: string | null = null;
    let caption = '';

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.thought) continue;
      if (part.inlineData?.data) {
        const mime = part.inlineData.mimeType ?? 'image/png';
        imageUrl = `data:${mime};base64,${part.inlineData.data}`;
      } else if (part.text) {
        caption += part.text;
      }
    }

    if (!imageUrl) {
      res.status(502).json({ error: 'The image model returned no image output. Try refining your prompt.' });
      return;
    }

    res.json({
      imageUrl,
      caption: caption.trim(),
      imageSize: parsed.data.imageSize,
      aspectRatio: parsed.data.aspectRatio,
      model: 'gemini-nano-banana-3',
    });
  } catch (error: unknown) {
    console.error('Gemini image generation error:', error);
    const msg = error instanceof Error ? error.message : 'Image generation failed';
    if (msg.includes('PERMISSION_DENIED') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('403') || msg.includes('429')) {
      res.status(403).json({
        error:
          'High-resolution image generation requires a billing-enabled API key in Settings > Secrets.',
      });
      return;
    }
    res.status(500).json({ error: 'Unable to generate image right now. Please try again.' });
  }
});

// ---------- AUTHENTICATED CLIENT DASHBOARD ROUTES ----------

app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );

    const [orders, myConsultations, mySourcing, myTranslations] = await Promise.all([
      db.select().from(packageOrders).where(eq(packageOrders.userId, user.id)).orderBy(desc(packageOrders.createdAt)),
      db.select().from(consultations).where(eq(consultations.userId, user.id)).orderBy(desc(consultations.createdAt)),
      db.select().from(sourcingRequests).where(eq(sourcingRequests.userId, user.id)).orderBy(desc(sourcingRequests.createdAt)),
      db.select().from(translationBookings).where(eq(translationBookings.userId, user.id)).orderBy(desc(translationBookings.createdAt)),
    ]);

    res.json({
      user,
      orders,
      consultations: myConsultations,
      sourcingRequests: mySourcing,
      translationBookings: myTranslations,
    });
  } catch (error) {
    console.error('Failed to load client portal:', error);
    res.status(500).json({ error: 'Failed to load account profile.' });
  }
});

const profileUpdateSchema = z.object({
  displayName: z.string().min(1).max(120),
  company: z.string().max(120),
  country: z.string().max(80),
  phone: z.string().max(40),
});

app.patch('/api/me', requireAuth, async (req: AuthRequest, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile details.' });
    return;
  }
  try {
    await ensureSeeded();
    const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name ?? '');
    const [updated] = await db
      .update(users)
      .set(parsed.data)
      .where(eq(users.id, user.id))
      .returning();
    res.json({ user: updated });
  } catch (error) {
    console.error('Profile update failed:', error);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// ---------- ADMIN PORTAL ROUTES ----------

app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [
      allOrders,
      allConsultations,
      allSourcing,
      allTranslations,
      allInquiries,
      allSubscribers,
      allUsers,
    ] = await Promise.all([
      db.select().from(packageOrders).orderBy(desc(packageOrders.createdAt)),
      db.select().from(consultations).orderBy(desc(consultations.createdAt)),
      db.select().from(sourcingRequests).orderBy(desc(sourcingRequests.createdAt)),
      db.select().from(translationBookings).orderBy(desc(translationBookings.createdAt)),
      db.select().from(inquiries).orderBy(desc(inquiries.createdAt)),
      db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt)),
      db.select().from(users).orderBy(desc(users.createdAt)),
    ]);

    res.json({
      orders: allOrders,
      consultations: allConsultations,
      sourcingRequests: allSourcing,
      translationBookings: allTranslations,
      inquiries: allInquiries,
      subscribers: allSubscribers,
      users: allUsers,
    });
  } catch (error) {
    console.error('Admin overview failed:', error);
    res.status(500).json({ error: 'Failed to load administrative records.' });
  }
});

app.patch('/api/admin/sourcing-requests/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const schema = z.object({
    status: z.enum([
      'submitted',
      'researching',
      'suppliers_shortlisted',
      'negotiating',
      'qc_inspection',
      'shipped',
    ]),
    assignedNotes: z.string().max(2000).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!Number.isInteger(id) || !parsed.success) {
    res.status(400).json({ error: 'Invalid sourcing update payload.' });
    return;
  }
  try {
    const [updated] = await db
      .update(sourcingRequests)
      .set({
        status: parsed.data.status,
        ...(parsed.data.assignedNotes !== undefined ? { assignedNotes: parsed.data.assignedNotes } : {}),
      })
      .where(eq(sourcingRequests.id, id))
      .returning();
    res.json({ request: updated });
  } catch (error) {
    console.error('Update sourcing failed:', error);
    res.status(500).json({ error: 'Failed to update sourcing project.' });
  }
});

app.patch('/api/admin/inquiries/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const schema = z.object({ status: z.enum(['new', 'in_review', 'resolved']) });
  const parsed = schema.safeParse(req.body);
  if (!Number.isInteger(id) || !parsed.success) {
    res.status(400).json({ error: 'Invalid inquiry status.' });
    return;
  }
  try {
    const [updated] = await db
      .update(inquiries)
      .set({ status: parsed.data.status })
      .where(eq(inquiries.id, id))
      .returning();
    res.json({ inquiry: updated });
  } catch (error) {
    console.error('Update inquiry failed:', error);
    res.status(500).json({ error: 'Failed to update inquiry.' });
  }
});

app.patch('/api/admin/consultations/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const schema = z.object({ status: z.enum(['scheduled', 'completed', 'cancelled']) });
  const parsed = schema.safeParse(req.body);
  if (!Number.isInteger(id) || !parsed.success) {
    res.status(400).json({ error: 'Invalid consultation status.' });
    return;
  }
  try {
    const [updated] = await db
      .update(consultations)
      .set({ status: parsed.data.status })
      .where(eq(consultations.id, id))
      .returning();
    res.json({ consultation: updated });
  } catch (error) {
    console.error('Update consultation failed:', error);
    res.status(500).json({ error: 'Failed to update consultation.' });
  }
});

app.put('/api/admin/settings/:key', requireAuth, requireAdmin, async (req, res) => {
  const key = req.params.key;
  if (!['credentials', 'contact_info', 'social_links'].includes(key)) {
    res.status(400).json({ error: 'Unsupported settings key.' });
    return;
  }
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    res.status(400).json({ error: 'Settings payload must be an object.' });
    return;
  }
  try {
    const [updated] = await db
      .insert(siteSettings)
      .values({ key, value: req.body as Record<string, unknown>, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value: req.body as Record<string, unknown>, updatedAt: new Date() },
      })
      .returning();
    res.json({ setting: updated });
  } catch (error) {
    console.error('Settings update failed:', error);
    res.status(500).json({ error: 'Failed to save settings.' });
  }
});

const manufacturingSchema = z.object({
  slug: z.string().min(2).max(120),
  title: z.string().min(2).max(160),
  category: z.string().min(2).max(100),
  summary: z.string().min(5).max(500),
  description: z.string().min(5).max(3000),
  imageUrl: z.string().min(1).max(500),
  specifications: z.array(z.object({ label: z.string().min(1), value: z.string().min(1) })),
  features: z.array(z.string().min(1)),
  sortOrder: z.number().int().optional().default(10),
});

app.post('/api/admin/manufacturing', requireAuth, requireAdmin, async (req, res) => {
  const parsed = manufacturingSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid manufacturing solution payload.' });
    return;
  }
  try {
    const [created] = await db
      .insert(manufacturingSolutions)
      .values(parsed.data)
      .onConflictDoUpdate({
        target: manufacturingSolutions.slug,
        set: { ...parsed.data, updatedAt: new Date() },
      })
      .returning();
    res.status(201).json({ solution: created });
  } catch (error) {
    console.error('Manufacturing save failed:', error);
    res.status(500).json({ error: 'Failed to save manufacturing solution.' });
  }
});

app.patch('/api/admin/packages/:slug', requireAuth, requireAdmin, async (req, res) => {
  const slug = req.params.slug;
  const schema = z.object({
    priceUsd: z.number().int().min(50).max(100000),
    initialPaymentUsd: z.number().int().min(0).max(100000),
    billingType: z.enum(['one-time', 'monthly']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid package pricing payload.' });
    return;
  }
  try {
    const remainingBalanceUsd = Math.max(0, parsed.data.priceUsd - parsed.data.initialPaymentUsd);
    const [updated] = await db
      .update(consultingPackages)
      .set({
        priceUsd: parsed.data.priceUsd,
        initialPaymentUsd: parsed.data.initialPaymentUsd,
        remainingBalanceUsd,
        billingType: parsed.data.billingType,
      })
      .where(eq(consultingPackages.slug, slug))
      .returning();
    res.json({ package: updated });
  } catch (error) {
    console.error('Package update failed:', error);
    res.status(500).json({ error: 'Failed to update package configuration.' });
  }
});

const blogPostSchema = z.object({
  slug: z.string().min(3).max(160),
  title: z.string().min(3).max(200),
  category: z.string().min(2).max(80),
  excerpt: z.string().min(10).max(500),
  content: z.string().min(20).max(12000),
  authorName: z.string().min(2).max(100),
  readTime: z.string().min(2).max(40),
  publishedAt: z.string().min(4).max(30),
});

app.post('/api/admin/blog', requireAuth, requireAdmin, async (req, res) => {
  const parsed = blogPostSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all article fields.' });
    return;
  }
  try {
    const [post] = await db
      .insert(blogPosts)
      .values({ ...parsed.data, isPublished: true })
      .onConflictDoUpdate({
        target: blogPosts.slug,
        set: { ...parsed.data, isPublished: true },
      })
      .returning();
    res.status(201).json({ post });
  } catch (error) {
    console.error('Blog publish failed:', error);
    res.status(500).json({ error: 'Failed to publish blog article.' });
  }
});

// ---------- VITE DEV / PRODUCTION STATIC HOSTING ----------

async function startServer() {
  const port = Number(process.env['PORT'] || 3000);
  if (process.env['NODE_ENV'] !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Stock'n Sell LLC platform listening on http://0.0.0.0:${port}`);
  });
}

startServer();
