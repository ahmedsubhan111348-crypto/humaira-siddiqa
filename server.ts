import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const FIREBASE_PROJECT_ID = 'gen-lang-client-0872815399';
const ADMIN_EMAIL = 'pinksaltfasttargetco@gmail.com';

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// --- In-memory sliding-window rate limiter ---
const rateBuckets = new Map<string, number[]>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function isValidEmail(email: unknown): email is string {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 200;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

// --- Firebase ID Token Verification (no IAM required, uses Google JWK public keys) ---
interface JwkCache {
  keys: Array<{ kid: string; n: string; e: string; kty: string; alg: string }>;
  expiresAt: number;
}
let jwkCache: JwkCache | null = null;

async function fetchGoogleJwks() {
  if (jwkCache && Date.now() < jwkCache.expiresAt) {
    return jwkCache.keys;
  }
  const resp = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');
  if (!resp.ok) {
    throw new Error('Failed to fetch Firebase public keys');
  }
  const data = (await resp.json()) as { keys: Array<{ kid: string; n: string; e: string; kty: string; alg: string }> };
  jwkCache = {
    keys: data.keys,
    expiresAt: Date.now() + 3600 * 1000,
  };
  return jwkCache.keys;
}

async function verifyFirebaseAdminToken(authHeader: string | undefined): Promise<{ uid: string; email: string } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')) as { kid?: string; alg?: string };
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as {
      aud?: string;
      iss?: string;
      exp?: number;
      sub?: string;
      email?: string;
      email_verified?: boolean;
    };

    if (
      payload.aud !== FIREBASE_PROJECT_ID ||
      payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}` ||
      !payload.exp ||
      payload.exp * 1000 < Date.now() ||
      !payload.sub ||
      !payload.email ||
      payload.email_verified !== true
    ) {
      return null;
    }

    const keys = await fetchGoogleJwks();
    const matchingKey = keys.find((k) => k.kid === header.kid);
    if (!matchingKey) return null;

    const publicKey = crypto.createPublicKey({ key: matchingKey as unknown as crypto.JsonWebKey, format: 'jwk' });
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    const isValidSig = verifier.verify(publicKey, Buffer.from(parts[2], 'base64url'));
    if (!isValidSig) return null;

    if (payload.email !== ADMIN_EMAIL) {
      return null;
    }

    return { uid: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

// --- Transactional Email Dispatch (Resend API when configured) ---
async function sendNotificationEmail(options: {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return false;
  }
  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Nation Group – Fast Target Co. <onboarding@resend.dev>',
        to: [options.to],
        subject: options.subject,
        text: options.text,
        reply_to: options.replyTo,
      }),
    });
    return resp.ok;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'nation-group-fast-target-export' });
  });

  // --- SEO Sitemap & Robots ---
  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const routes = [
      '/',
      '/about',
      '/products',
      '/products/himalayan-pink-salt',
      '/products/edible-salt',
      '/products/industrial-salt',
      '/products/animal-livestock-salt',
      '/products/decorative-salt',
      '/products/bath-spa-salt',
      '/products/custom-salt-products',
      '/export-solutions',
      '/quality-assurance',
      '/global-markets',
      '/book-appointment',
      '/request-quotation',
      '/contact',
      '/privacy-policy',
      '/terms-and-conditions',
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
      .map((route) => `  <url><loc>${baseUrl}${route}</loc><changefreq>weekly</changefreq></url>`)
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // --- RFQ Server Verification & Email Dispatch ---
  app.post('/api/notify/inquiry', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`inquiry:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please try again in a few minutes.' });
      return;
    }

    const body = req.body || {};
    if (body.websiteTrap) {
      res.status(400).json({ error: 'Invalid submission.' });
      return;
    }

    const inquiryRef = sanitizeText(body.inquiryRef, 40);
    const fullName = sanitizeText(body.fullName, 140);
    const companyName = sanitizeText(body.companyName, 180);
    const businessEmail = body.businessEmail;
    const country = sanitizeText(body.country, 100);
    const destinationPort = sanitizeText(body.destinationPort, 140);
    const containerType = sanitizeText(body.containerType, 60);
    const estimatedQuantity = sanitizeText(body.estimatedQuantity, 140);

    if (!inquiryRef || !fullName || !companyName || !isValidEmail(businessEmail) || !country || !destinationPort) {
      res.status(400).json({ error: 'Missing required quotation details.' });
      return;
    }

    const companyEmail = process.env.COMPANY_NOTIFY_EMAIL || ADMIN_EMAIL;
    const summaryText = [
      `New Export Quotation Request (${inquiryRef})`,
      `Buyer: ${fullName} — ${companyName}`,
      `Email: ${businessEmail}`,
      `Destination: ${destinationPort}, ${country}`,
      `Container: ${containerType} | Quantity: ${estimatedQuantity}`,
    ].join('\n');

    const companyDispatched = await sendNotificationEmail({
      to: companyEmail,
      subject: `[RFQ ${inquiryRef}] Export Inquiry from ${companyName} (${country})`,
      text: summaryText,
      replyTo: businessEmail,
    });

    const buyerDispatched = await sendNotificationEmail({
      to: businessEmail,
      subject: `Quotation Request Received — ${inquiryRef} | Nation Group – Fast Target Co.`,
      text: `Dear ${fullName},\n\nThank you for submitting your export quotation request (${inquiryRef}) to Nation Group – Fast Target Co.\n\nOur export desk has logged your inquiry for ${containerType} (${estimatedQuantity}) to ${destinationPort}, ${country}, and will review your specifications shortly.\n\nBest regards,\nNation Group – Fast Target Co.`,
    });

    res.json({
      ok: true,
      inquiryRef,
      emailConfigured: Boolean(process.env.RESEND_API_KEY),
      companyDispatched,
      buyerDispatched,
    });
  });

  // --- Appointment Server Verification & Email Dispatch ---
  app.post('/api/notify/appointment', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`appointment:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please try again in a few minutes.' });
      return;
    }

    const body = req.body || {};
    if (body.websiteTrap) {
      res.status(400).json({ error: 'Invalid submission.' });
      return;
    }

    const bookingRef = sanitizeText(body.bookingRef, 40);
    const fullName = sanitizeText(body.fullName, 140);
    const companyName = sanitizeText(body.companyName, 180);
    const businessEmail = body.businessEmail;
    const country = sanitizeText(body.country, 100);
    const preferredDate = sanitizeText(body.preferredDate, 20);
    const preferredTime = sanitizeText(body.preferredTime, 40);
    const meetingType = sanitizeText(body.meetingType, 60);

    if (!bookingRef || !fullName || !companyName || !isValidEmail(businessEmail) || !preferredDate || !preferredTime) {
      res.status(400).json({ error: 'Missing required appointment fields.' });
      return;
    }

    const companyEmail = process.env.COMPANY_NOTIFY_EMAIL || ADMIN_EMAIL;
    const companyDispatched = await sendNotificationEmail({
      to: companyEmail,
      subject: `[Booking ${bookingRef}] ${meetingType} — ${companyName}`,
      text: `Reference: ${bookingRef}\nName: ${fullName} (${companyName})\nEmail: ${businessEmail}\nCountry: ${country}\nSlot: ${preferredDate} at ${preferredTime}\nFormat: ${meetingType}`,
      replyTo: businessEmail,
    });

    const buyerDispatched = await sendNotificationEmail({
      to: businessEmail,
      subject: `Appointment Request Logged — ${bookingRef} | Nation Group – Fast Target Co.`,
      text: `Dear ${fullName},\n\nYour import consultation request (${bookingRef}) for ${preferredDate} at ${preferredTime} (${meetingType}) has been received by Nation Group – Fast Target Co.\n\nOur export team will confirm or propose an updated slot shortly.\n\nBest regards,\nNation Group – Fast Target Co.`,
    });

    res.json({
      ok: true,
      bookingRef,
      emailConfigured: Boolean(process.env.RESEND_API_KEY),
      companyDispatched,
      buyerDispatched,
    });
  });

  // --- Safe Reference / Certificate File Upload (PDF / Image up to 4MB) ---
  app.post('/api/files/upload', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`upload:${ip}`, 15, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Upload rate limit exceeded.' });
      return;
    }

    const body = req.body || {};
    const purpose = body.purpose === 'certificate' ? 'certificate' : 'rfq';

    if (purpose === 'certificate') {
      const adminUser = await verifyFirebaseAdminToken(req.headers.authorization);
      if (!adminUser) {
        res.status(403).json({ error: 'Administrator authentication required to upload verified certificates.' });
        return;
      }
    }

    const mimeType = typeof body.mimeType === 'string' ? body.mimeType : '';
    const base64Data = typeof body.dataBase64 === 'string' ? body.dataBase64 : '';

    const allowedExts: Record<string, string> = {
      'application/pdf': 'pdf',
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/webp': 'webp',
    };
    const ext = allowedExts[mimeType];
    if (!ext || !base64Data) {
      res.status(400).json({ error: 'Only PDF, PNG, JPG, or WEBP files are accepted.' });
      return;
    }

    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.byteLength === 0 || buffer.byteLength > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'File must be between 1 byte and 4 MB.' });
      return;
    }

    const fileId = `${purpose}_${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, fileId);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid target path.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.json({ ok: true, fileId, url: `/api/files/${fileId}` });
  });

  app.get('/api/files/:fileId', (req, res) => {
    const fileId = req.params.fileId;
    if (!/^[a-zA-Z0-9_\-]+\.(pdf|png|jpg|jpeg|webp)$/.test(fileId)) {
      res.status(400).json({ error: 'Invalid file identifier.' });
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, fileId);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(targetPath)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `attachment; filename="${fileId}"`);
    res.sendFile(targetPath);
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nation Group – Fast Target Co. server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
