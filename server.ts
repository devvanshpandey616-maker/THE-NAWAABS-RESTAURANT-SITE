import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { FULL_MENU, SIGNATURE_DISHES } from './src/data/restaurantData.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'store.json');

// Server-side secrets (never hardcoded, never exposed to client except public keyId)
const RAZORPAY_KEY_ID = (process.env.RAZORPAY_KEY_ID || '').trim();
const RAZORPAY_KEY_SECRET = (process.env.RAZORPAY_KEY_SECRET || '').trim();
const RAZORPAY_WEBHOOK_SECRET = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
const ENV_ADMIN_PASSCODE = (process.env.ADMIN_PASSCODE || '').trim();
const HAS_VALID_RAZORPAY_FORMAT =
  /^rzp_(test|live)_[A-Za-z0-9]{10,}$/.test(RAZORPAY_KEY_ID) &&
  RAZORPAY_KEY_SECRET.length >= 12;
const IS_RAZORPAY_LIVE = HAS_VALID_RAZORPAY_FORMAT;

// Ephemeral in-memory secrets when running without persistent env secrets
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const SANDBOX_HMAC_SECRET = crypto.randomBytes(32).toString('hex');
const SANDBOX_KEY_ID = 'rzp_test_nawaabs_sandbox';

const revokedTokenIds = new Map<string, number>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const paymentAttempts = new Map<string, { count: number; resetAt: number }>();

interface StoredReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  dateLabel: string;
  dishTried?: string;
  comment: string;
  source?: string;
  createdAt: string;
}

interface StoredReservation {
  code: string;
  name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  guests: number;
  seating: string;
  occasion: string;
  notes: string;
  status: 'Confirmed' | 'Seated' | 'Completed' | 'Cancelled';
  createdAt: string;
}

interface StoredOrderItem {
  key: string;
  id: string;
  name: string;
  variant: string;
  price: number;
  diet: string;
  quantity: number;
}

interface StoredOrder {
  orderCode: string;
  customerName: string;
  phone: string;
  orderType: 'Dine-in Pre-order' | 'Takeaway';
  notes: string;
  items: StoredOrderItem[];
  subtotal: number;
  serviceCharge: number;
  gst: number;
  total: number;
  createdAt: string;
  orderStatus: 'Pending Payment' | 'Confirmed' | 'Preparing' | 'Ready' | 'Completed' | 'Cancelled';
  paymentStatus: 'Paid' | 'Pending' | 'Failed' | 'Pay at Restaurant';
  paymentMethod: string;
  paymentDetail?: string;
  paymentMode: 'live' | 'sandbox' | 'offline';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  signatureVerified?: boolean;
  paidAt?: string;
  failureReason?: string;
}

interface MenuOverride {
  available?: boolean;
  options?: Array<{ label: string; price: number }>;
  priceText?: string;
}

interface AdminAuthRecord {
  salt: string;
  hash: string;
  tokenVersion?: number;
  createdAt: string;
  updatedAt?: string;
}

interface DatabaseSchema {
  reviews: StoredReview[];
  reservations: StoredReservation[];
  orders: StoredOrder[];
  menuOverrides: Record<string, MenuOverride>;
  adminAuth: AdminAuthRecord | null;
}

const DEFAULT_REVIEWS: StoredReview[] = [
  {
    id: 'rev-1',
    author: 'Nishi Mansuri',
    role: 'Local Guide · 31 reviews',
    rating: 5,
    dateLabel: '3 weeks ago',
    dishTried: 'Shami Kebabs & Prawns Biryani',
    comment:
      'Had a wonderful dining experience at The Nawaabs, Agra! We tried the Shami Kebabs, Prawns Biryani, along with chicken and mutton dishes. The food was flavourful and beautifully presented, with a lovely royal-inspired ambience.',
    source: 'Google Review',
    createdAt: '2026-11-27T18:00:00.000Z',
  },
  {
    id: 'rev-2',
    author: 'Abhishek Singh',
    role: 'Local Guide · 133 reviews',
    rating: 5,
    dateLabel: '1 month ago',
    dishTried: 'Kali Mirch Chicken & Murgh Changezi',
    comment:
      'Excellent service, the staff is very professional and made excellent recommendations. The pepper chicken and chicken changezi are a must must try. Afghani chicken is too good. Everything goes great with the tandoori roti.',
    source: 'Google Review',
    createdAt: '2026-11-18T19:00:00.000Z',
  },
  {
    id: 'rev-3',
    author: 'Jasmine Singh',
    role: 'Local Guide · 34 reviews',
    rating: 5,
    dateLabel: '2 months ago',
    dishTried: 'Tundey Kebab & Mutton Tawa',
    comment:
      'We tried the tundey kebab, dynamite prawns, Tawa mutton, and tawa parantha and all the dishes were excellent. The mutton was extremely soft, fell off the bone, and richly seasoned without being overpowering.',
    source: 'Google Review',
    createdAt: '2026-10-18T20:00:00.000Z',
  },
  {
    id: 'rev-4',
    author: 'Chirag',
    role: 'Local Guide · 418 reviews',
    rating: 5,
    dateLabel: '9 months ago',
    dishTried: 'Mutton Seekh Kebab & Mutton Biryani',
    comment:
      'The Mutton Seekh Kebabs here are a revelation—perfectly seasoned, smoky, and melt-in-your-mouth tender. But the real star was the Mutton Biryani; the meat was succulent, rice incredibly fragrant, and spice balance spot on.',
    source: 'Google Review',
    createdAt: '2026-03-18T20:30:00.000Z',
  },
  {
    id: 'rev-5',
    author: 'Hannah Lewandowski',
    role: 'Local Guide · 50 reviews',
    rating: 5,
    dateLabel: '1 month ago',
    dishTried: 'Chef Recommended Spread',
    comment:
      'Exceptional service provided by the staff. The waiters helped us with food selection and which breads would complement our choice. Delicious, served attentively, and very reasonably priced.',
    source: 'Google Review',
    createdAt: '2026-11-15T19:15:00.000Z',
  },
  {
    id: 'rev-6',
    author: 'Khushbu Kumari',
    role: 'Local Guide · 108 reviews',
    rating: 5,
    dateLabel: '5 months ago',
    dishTried: 'Biryani & Galouti Kebabs',
    comment:
      'Nawaabs in Agra is a total gem, especially if you are craving seriously good biryani. Their biryani is on point—flavorful, aromatic, hits all the right notes. And the galouti kebabs are unbelievably smooth.',
    source: 'Google Review',
    createdAt: '2026-07-18T21:00:00.000Z',
  },
  {
    id: 'rev-7',
    author: 'Tereza Grebenarova',
    role: 'Local Guide · 169 reviews',
    rating: 5,
    dateLabel: '5 months ago',
    dishTried: 'Indian & Mocktail Selection',
    comment:
      'The place is very beautiful and stylish, staff is very nice and professional. Huge variety of Indian veg and non-veg options, plus Asian dishes and great mocktails. Everything was awesome!',
    source: 'Google Review',
    createdAt: '2026-07-12T18:30:00.000Z',
  },
  {
    id: 'rev-8',
    author: 'Shayna Ward',
    role: 'Local Guide · 24 reviews',
    rating: 5,
    dateLabel: '1 month ago',
    dishTried: 'Paneer Pasanda & Garlic Naan',
    comment:
      'Beautiful food! We had the Paneer Pasanda, rice, and a couple of different naan breads. Very friendly, efficient service and generous portion sizes.',
    source: 'Google Review',
    createdAt: '2026-11-12T13:30:00.000Z',
  },
];

function normalizeOrder(raw: Partial<StoredOrder>): StoredOrder {
  const orderType = raw.orderType === 'Takeaway' ? 'Takeaway' : 'Dine-in Pre-order';
  return {
    orderCode: String(raw.orderCode || generateCode('ORD')),
    customerName: String(raw.customerName || 'Guest'),
    phone: String(raw.phone || ''),
    orderType,
    notes: String(raw.notes || ''),
    items: Array.isArray(raw.items) ? raw.items : [],
    subtotal: Number(raw.subtotal) || 0,
    serviceCharge: Number(raw.serviceCharge) || 0,
    gst: Number(raw.gst) || 0,
    total: Number(raw.total) || 0,
    createdAt: raw.createdAt || new Date().toISOString(),
    orderStatus: raw.orderStatus || 'Confirmed',
    paymentStatus: raw.paymentStatus || 'Pay at Restaurant',
    paymentMethod: raw.paymentMethod || 'Pay at Restaurant',
    paymentDetail: raw.paymentDetail,
    paymentMode: raw.paymentMode || 'offline',
    razorpayOrderId: raw.razorpayOrderId,
    razorpayPaymentId: raw.razorpayPaymentId,
    signatureVerified: raw.signatureVerified,
    paidAt: raw.paidAt,
    failureReason: raw.failureReason,
  };
}

function ensureDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial: DatabaseSchema = {
      reviews: DEFAULT_REVIEWS,
      reservations: [],
      orders: [],
      menuOverrides: {},
      adminAuth: null,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : DEFAULT_REVIEWS,
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders.map(normalizeOrder) : [],
      menuOverrides:
        parsed.menuOverrides && typeof parsed.menuOverrides === 'object' ? parsed.menuOverrides : {},
      adminAuth:
        parsed.adminAuth &&
        typeof parsed.adminAuth.salt === 'string' &&
        typeof parsed.adminAuth.hash === 'string'
          ? parsed.adminAuth
          : null,
    };
  } catch {
    const fallback: DatabaseSchema = {
      reviews: DEFAULT_REVIEWS,
      reservations: [],
      orders: [],
      menuOverrides: {},
      adminAuth: null,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

function saveDb(data: DatabaseSchema) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_FILE);
}

function generateCode(prefix: string): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function safeEqualHex(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    if (bufA.length !== bufB.length || bufA.length === 0) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

function safeEqualText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password: string, record: AdminAuthRecord): boolean {
  const derived = crypto.scryptSync(password, record.salt, 64).toString('hex');
  return safeEqualHex(derived, record.hash);
}

function getActiveTokenVersion(db?: DatabaseSchema): number {
  const store = db ?? ensureDb();
  return store.adminAuth?.tokenVersion ?? 1;
}

function pruneRevokedTokens() {
  const now = Date.now();
  for (const [jti, exp] of revokedTokenIds.entries()) {
    if (now > exp) revokedTokenIds.delete(jti);
  }
}

function signPaymentSessionToken(orderCode: string, razorpayOrderId: string): string {
  const msg = `${orderCode.toUpperCase()}|${razorpayOrderId}`;
  return crypto.createHmac('sha256', SESSION_SECRET).update(msg).digest('hex');
}

function verifyPaymentSessionToken(
  orderCode: string,
  razorpayOrderId: string,
  token: string
): boolean {
  if (!token) return false;
  const expected = signPaymentSessionToken(orderCode, razorpayOrderId);
  return safeEqualHex(token, expected);
}

function signSessionToken(tokenVersion: number): string {
  const exp = Date.now() + 2 * 60 * 60 * 1000; // 2-hour max session lifetime
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      jti: crypto.randomBytes(12).toString('hex'),
      ver: tokenVersion,
      iat: Date.now(),
      exp,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(
  token: string,
  db?: DatabaseSchema
): { valid: boolean; jti?: string; exp?: number } {
  pruneRevokedTokens();
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!safeEqualText(sig, expected)) return { valid: false };
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      role?: string;
      jti?: string;
      ver?: number;
      exp?: number;
    };
    if (data.role !== 'admin' || !data.jti || !data.exp || Date.now() > data.exp) {
      return { valid: false };
    }
    if (revokedTokenIds.has(data.jti)) return { valid: false };
    const expectedVer = getActiveTokenVersion(db);
    if ((data.ver ?? 1) !== expectedVer) return { valid: false };
    return { valid: true, jti: data.jti, exp: data.exp };
  } catch {
    return { valid: false };
  }
}

function extractBearerToken(req: express.Request): string {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = extractBearerToken(req);
  if (!token || !verifySessionToken(token).valid) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

function checkPaymentRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = paymentAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    paymentAttempts.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 25) return false;
  entry.count += 1;
  return true;
}

function getEffectiveMenu(db: DatabaseSchema) {
  return FULL_MENU.map((item) => {
    const ov = db.menuOverrides[item.id];
    if (!ov) return { ...item, available: true };
    const options =
      Array.isArray(ov.options) && ov.options.length > 0 ? ov.options : item.options;
    const priceText =
      ov.priceText ||
      (item.isMrp
        ? 'MRP'
        : options.length > 0
        ? options.map((o) => `₹${o.price}`).join(' / ')
        : item.priceText);
    return {
      ...item,
      options,
      priceText,
      available: ov.available !== false,
    };
  });
}

function computeAuthoritativeOrder(
  rawItems: unknown,
  orderType: 'Dine-in Pre-order' | 'Takeaway',
  db: DatabaseSchema
): { items: StoredOrderItem[]; subtotal: number; serviceCharge: number; gst: number; total: number } | { error: string } {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { error: 'Your order bag is empty.' };
  }

  const effectiveMenu = getEffectiveMenu(db);
  const menuById = new Map(effectiveMenu.map((m) => [m.id, m]));
  const sigById = new Map(SIGNATURE_DISHES.map((s) => [s.id, s]));

  const verifiedItems: StoredOrderItem[] = [];

  for (const raw of rawItems.slice(0, 40)) {
    if (!raw || typeof raw !== 'object') continue;
    const entry = raw as Record<string, unknown>;
    const id = cleanText(entry.id, 40);
    const variant = cleanText(entry.variant, 40);
    const quantity = Math.min(30, Math.max(1, Math.round(Number(entry.quantity) || 1)));

    const menuItem = menuById.get(id);
    if (menuItem) {
      if (menuItem.available === false) {
        return { error: `${menuItem.name} is currently sold out.` };
      }
      if (menuItem.isMrp || menuItem.options.length === 0) {
        return { error: `${menuItem.name} is billed at MRP at the restaurant.` };
      }
      const matchedOpt =
        menuItem.options.find((o) => o.label === variant) || menuItem.options[0];
      verifiedItems.push({
        key: `${menuItem.id}::${matchedOpt.label}`,
        id: menuItem.id,
        name: menuItem.name,
        variant: matchedOpt.label,
        price: matchedOpt.price,
        diet: menuItem.diet,
        quantity,
      });
      continue;
    }

    const sigItem = sigById.get(id);
    if (sigItem) {
      verifiedItems.push({
        key: `${sigItem.id}::${sigItem.portion}`,
        id: sigItem.id,
        name: sigItem.name,
        variant: variant || sigItem.portion,
        price: sigItem.price,
        diet: sigItem.diet,
        quantity,
      });
      continue;
    }

    return { error: `Unknown menu item (${id || 'item'}). Please refresh and try again.` };
  }

  if (verifiedItems.length === 0) {
    return { error: 'No valid dishes found in your order bag.' };
  }

  const subtotal = verifiedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const serviceCharge = orderType === 'Dine-in Pre-order' ? Math.round(subtotal * 0.05) : 0;
  const gst = Math.round((subtotal + serviceCharge) * 0.05);
  const total = subtotal + serviceCharge + gst;

  return { items: verifiedItems, subtotal, serviceCharge, gst, total };
}

function hmacRazorpaySignature(orderId: string, paymentId: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

function computeStats(db: DatabaseSchema) {
  const paidOrders = db.orders.filter((o) => o.paymentStatus === 'Paid');
  const pendingOrders = db.orders.filter((o) => o.paymentStatus === 'Pending');
  const activeKitchen = db.orders.filter((o) =>
    ['Confirmed', 'Preparing', 'Ready'].includes(o.orderStatus)
  );
  const userSubmittedCount = db.reviews.filter((r) => r.source === 'Website Guest').length;
  const upiCount = paidOrders.filter((o) =>
    o.paymentMethod.toLowerCase().includes('upi')
  ).length;
  const cardCount = paidOrders.filter((o) =>
    o.paymentMethod.toLowerCase().includes('card')
  ).length;

  return {
    totalRevenuePaid: paidOrders.reduce((s, o) => s + o.total, 0),
    pendingPaymentAmount: pendingOrders.reduce((s, o) => s + o.total, 0),
    totalOrders: db.orders.length,
    paidOrdersCount: paidOrders.length,
    activeKitchenOrders: activeKitchen.length,
    totalReservations: db.reservations.length,
    confirmedReservations: db.reservations.filter(
      (r) => r.status === 'Confirmed' || r.status === 'Seated'
    ).length,
    averageRating: 4.6,
    totalReviews: 3731 + userSubmittedCount,
    upiOrdersCount: upiCount,
    cardOrdersCount: cardCount,
    paymentMode: IS_RAZORPAY_LIVE ? ('live' as const) : ('sandbox' as const),
  };
}

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 0, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  return entry.count < 5;
}

function recordFailedLogin(ip: string) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return;
  }
  entry.count += 1;
}

async function startServer() {
  const app = express();

  // Razorpay Webhook must receive raw body for exact HMAC-SHA256 verification
  app.post(
    '/api/payments/razorpay/webhook',
    express.raw({ type: 'application/json' }),
    (req, res) => {
      if (!RAZORPAY_WEBHOOK_SECRET) {
        res.status(503).json({ error: 'Webhook secret not configured.' });
        return;
      }
      const signature = String(req.headers['x-razorpay-signature'] || '');
      const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');
      const expected = crypto
        .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
        .update(rawBody)
        .digest('hex');

      if (!signature || !safeEqualHex(signature, expected)) {
        res.status(400).json({ error: 'Invalid webhook signature.' });
        return;
      }

      try {
        const event = JSON.parse(rawBody.toString('utf-8')) as {
          event?: string;
          payload?: {
            payment?: {
              entity?: {
                id?: string;
                order_id?: string;
                method?: string;
                vpa?: string;
                card?: { last4?: string; network?: string };
                error_description?: string;
              };
            };
          };
        };
        const entity = event.payload?.payment?.entity;
        if (entity?.order_id) {
          const db = ensureDb();
          const target = db.orders.find((o) => o.razorpayOrderId === entity.order_id);
          if (target) {
            if (event.event === 'payment.captured' || event.event === 'order.paid') {
              target.paymentStatus = 'Paid';
              target.orderStatus =
                target.orderStatus === 'Pending Payment' ? 'Confirmed' : target.orderStatus;
              target.razorpayPaymentId = entity.id || target.razorpayPaymentId;
              target.signatureVerified = true;
              target.paidAt = target.paidAt || new Date().toISOString();
              if (entity.method === 'upi') {
                target.paymentMethod = 'UPI';
                target.paymentDetail = entity.vpa || target.paymentDetail;
              } else if (entity.method === 'card') {
                target.paymentMethod = 'Card';
                target.paymentDetail = entity.card?.last4
                  ? `${entity.card.network || 'Card'} •••• ${entity.card.last4}`
                  : target.paymentDetail;
              }
              saveDb(db);
            } else if (event.event === 'payment.failed' && target.paymentStatus !== 'Paid') {
              target.paymentStatus = 'Failed';
              target.failureReason = entity.error_description || 'Payment declined by bank.';
              saveDb(db);
            }
          }
        }
        res.json({ received: true });
      } catch {
        res.status(400).json({ error: 'Malformed webhook payload.' });
      }
    }
  );

  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.set('X-XSS-Protection', '0');
    if (isProduction) {
      res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  app.use(express.json({ limit: '1mb' }));

  // Ensure dynamic API responses are never cached by browsers or proxies
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    next();
  });

  // Ensure store file exists at boot
  ensureDb();

  // ========================
  // PUBLIC MENU & CONFIG
  // ========================
  app.get('/api/menu', (_req, res) => {
    const db = ensureDb();
    res.json({ menu: getEffectiveMenu(db) });
  });

  app.get('/api/payments/config', (_req, res) => {
    res.json({
      mode: IS_RAZORPAY_LIVE ? 'live' : 'sandbox',
      keyId: IS_RAZORPAY_LIVE ? RAZORPAY_KEY_ID : SANDBOX_KEY_ID,
      currency: 'INR',
      businessName: 'The Nawaabs',
    });
  });

  // ========================
  // RAZORPAY PAYMENT GATEWAY (Hardened: Rate Limit, Binding Token, Replay Guard, Server-to-Server Live Check)
  // ========================
  app.post('/api/payments/razorpay/order', async (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkPaymentRateLimit(ip)) {
      res.status(429).json({ error: 'Too many payment attempts. Please wait a minute and try again.' });
      return;
    }

    const customerName = cleanText(req.body?.customerName, 80);
    const phone = cleanText(req.body?.phone, 24);
    const orderType = req.body?.orderType === 'Takeaway' ? 'Takeaway' : 'Dine-in Pre-order';
    const notes = cleanText(req.body?.notes, 250);

    if (!customerName || customerName.length < 2) {
      res.status(400).json({ error: 'Please enter your name for the order.' });
      return;
    }
    if (!phone || phone.replace(/\D/g, '').length < 8) {
      res.status(400).json({ error: 'Please enter a valid 10-digit phone number.' });
      return;
    }

    const db = ensureDb();
    const priced = computeAuthoritativeOrder(req.body?.items, orderType, db);
    if ('error' in priced) {
      res.status(400).json({ error: priced.error });
      return;
    }

    let orderCode = generateCode('ORD');
    while (db.orders.some((o) => o.orderCode === orderCode)) {
      orderCode = generateCode('ORD');
    }

    const amountPaise = Math.round(priced.total * 100);
    let razorpayOrderId = '';
    const mode: 'live' | 'sandbox' = IS_RAZORPAY_LIVE ? 'live' : 'sandbox';

    if (IS_RAZORPAY_LIVE) {
      try {
        const auth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');
        const rpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: amountPaise,
            currency: 'INR',
            receipt: orderCode,
            notes: { customerName, phone, orderType },
          }),
        });
        const rpData = (await rpRes.json()) as { id?: string; error?: { description?: string } };
        if (!rpRes.ok || !rpData.id) {
          res.status(502).json({
            error: rpData.error?.description || 'Unable to initiate Razorpay payment order.',
          });
          return;
        }
        razorpayOrderId = rpData.id;
      } catch {
        res.status(502).json({ error: 'Could not reach Razorpay gateway. Please retry.' });
        return;
      }
    } else {
      razorpayOrderId = `order_test_${crypto.randomBytes(7).toString('hex')}`;
    }

    const order: StoredOrder = {
      orderCode,
      customerName,
      phone,
      orderType,
      notes,
      items: priced.items,
      subtotal: priced.subtotal,
      serviceCharge: priced.serviceCharge,
      gst: priced.gst,
      total: priced.total,
      createdAt: new Date().toISOString(),
      orderStatus: 'Pending Payment',
      paymentStatus: 'Pending',
      paymentMethod: 'Razorpay (Pending)',
      paymentMode: mode,
      razorpayOrderId,
      signatureVerified: false,
    };

    db.orders.unshift(order);
    saveDb(db);

    const paymentToken = signPaymentSessionToken(orderCode, razorpayOrderId);

    res.status(201).json({
      mode,
      keyId: IS_RAZORPAY_LIVE ? RAZORPAY_KEY_ID : SANDBOX_KEY_ID,
      razorpayOrderId,
      paymentToken,
      amount: amountPaise,
      currency: 'INR',
      order,
    });
  });

  // Sandbox Checkout endpoint: requires matching server-issued paymentToken and stays disabled in live mode
  app.post('/api/payments/razorpay/sandbox-complete', (req, res) => {
    if (IS_RAZORPAY_LIVE) {
      res.status(403).json({ error: 'Sandbox completion is disabled in live payment mode.' });
      return;
    }

    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkPaymentRateLimit(ip)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
      return;
    }

    const orderCode = cleanText(req.body?.orderCode, 24).toUpperCase();
    const razorpayOrderId = cleanText(req.body?.razorpayOrderId, 80);
    const paymentToken = cleanText(req.body?.paymentToken, 128);
    const outcome = req.body?.outcome === 'failed' ? 'failed' : 'success';
    const methodRaw = cleanText(req.body?.method, 24);
    const detail = cleanText(req.body?.detail, 80);

    if (!verifyPaymentSessionToken(orderCode, razorpayOrderId, paymentToken)) {
      res.status(403).json({ error: 'Invalid or expired payment session token.' });
      return;
    }

    const db = ensureDb();
    const order = db.orders.find(
      (o) => o.orderCode.toUpperCase() === orderCode && o.razorpayOrderId === razorpayOrderId
    );
    if (!order) {
      res.status(404).json({ error: 'Payment session not found.' });
      return;
    }
    if (order.paymentStatus === 'Paid') {
      res.status(409).json({ error: 'Order is already paid and verified.' });
      return;
    }

    if (outcome === 'failed') {
      const reason =
        cleanText(req.body?.reason, 140) ||
        'Transaction declined by issuing bank (test simulation).';
      order.paymentStatus = 'Failed';
      order.failureReason = reason;
      order.paymentMethod = methodRaw === 'Card' ? 'Card (Failed)' : 'UPI (Failed)';
      saveDb(db);
      res.json({ status: 'failed', reason, order });
      return;
    }

    const paymentId = `pay_test_${crypto.randomBytes(7).toString('hex')}`;
    const signature = hmacRazorpaySignature(razorpayOrderId, paymentId, SANDBOX_HMAC_SECRET);

    res.json({
      status: 'authorized',
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
      method: methodRaw === 'Card' ? 'Card' : 'UPI',
      detail,
    });
  });

  // Authoritative HMAC-SHA256 + Payment Token + Replay Check + Live Razorpay Server-to-Server Verification
  app.post('/api/payments/razorpay/verify', async (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkPaymentRateLimit(ip)) {
      res.status(429).json({ error: 'Too many verification attempts. Please wait a moment.' });
      return;
    }

    const orderCode = cleanText(req.body?.orderCode, 24).toUpperCase();
    const razorpayOrderId = cleanText(req.body?.razorpay_order_id, 80);
    const razorpayPaymentId = cleanText(req.body?.razorpay_payment_id, 80);
    const razorpaySignature = cleanText(req.body?.razorpay_signature, 160);
    const paymentToken = cleanText(req.body?.paymentToken, 128);
    let method = cleanText(req.body?.method, 40) || 'Online (Razorpay)';
    let detail = cleanText(req.body?.detail, 80);

    if (!orderCode || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      res.status(400).json({ error: 'Missing required payment verification fields.' });
      return;
    }

    if (!verifyPaymentSessionToken(orderCode, razorpayOrderId, paymentToken)) {
      res.status(403).json({ error: 'Payment session token mismatch or expired.' });
      return;
    }

    const db = ensureDb();
    const order = db.orders.find((o) => o.orderCode.toUpperCase() === orderCode);
    if (!order) {
      res.status(404).json({ error: 'Order record not found.' });
      return;
    }
    if (order.razorpayOrderId !== razorpayOrderId) {
      res.status(400).json({ error: 'Order ID mismatch detected during verification.' });
      return;
    }
    if (order.paymentStatus === 'Paid') {
      if (order.razorpayPaymentId === razorpayPaymentId) {
        res.json({ verified: true, order });
      } else {
        res.status(409).json({ verified: false, error: 'Order is already paid with a different transaction.' });
      }
      return;
    }

    // Prevent replaying an already-used payment ID across different orders
    const replayed = db.orders.some(
      (o) =>
        o.orderCode !== order.orderCode &&
        o.paymentStatus === 'Paid' &&
        o.razorpayPaymentId === razorpayPaymentId
    );
    if (replayed) {
      res.status(409).json({ verified: false, error: 'Duplicate payment reference rejected.' });
      return;
    }

    const secret = order.paymentMode === 'live' ? RAZORPAY_KEY_SECRET : SANDBOX_HMAC_SECRET;
    if (!secret) {
      res.status(500).json({ error: 'Payment verification secret unavailable.' });
      return;
    }

    const expectedSig = hmacRazorpaySignature(razorpayOrderId, razorpayPaymentId, secret);
    const isValid = safeEqualHex(razorpaySignature, expectedSig);

    if (!isValid) {
      order.paymentStatus = 'Failed';
      order.signatureVerified = false;
      order.failureReason = 'Cryptographic signature verification failed.';
      saveDb(db);
      res.status(400).json({ verified: false, error: 'Payment signature could not be verified.' });
      return;
    }

    // In LIVE mode, perform authoritative server-to-server payment amount/currency/status verification with Razorpay
    if (order.paymentMode === 'live') {
      try {
        const auth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');
        const payRes = await fetch(
          `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}`,
          {
            headers: { Authorization: `Basic ${auth}` },
          }
        );
        const payData = (await payRes.json()) as {
          order_id?: string;
          amount?: number;
          currency?: string;
          status?: string;
          method?: string;
          vpa?: string;
          card?: { last4?: string; network?: string };
        };
        const expectedAmountPaise = Math.round(order.total * 100);
        if (
          !payRes.ok ||
          payData.order_id !== razorpayOrderId ||
          payData.amount !== expectedAmountPaise ||
          payData.currency !== 'INR' ||
          !['captured', 'authorized'].includes(String(payData.status || ''))
        ) {
          order.paymentStatus = 'Failed';
          order.signatureVerified = false;
          order.failureReason = 'Gateway payment amount or status mismatch.';
          saveDb(db);
          res.status(400).json({
            verified: false,
            error: 'Gateway amount or status did not match your order.',
          });
          return;
        }
        if (payData.method === 'upi') {
          method = 'UPI';
          detail = payData.vpa || detail;
        } else if (payData.method === 'card') {
          method = 'Card';
          detail = payData.card?.last4
            ? `${payData.card.network || 'Card'} •••• ${payData.card.last4}`
            : detail;
        } else if (payData.method) {
          method = payData.method.toUpperCase();
        }
      } catch {
        res.status(502).json({
          verified: false,
          error: 'Could not confirm payment status with Razorpay. Please contact support with your payment ID.',
        });
        return;
      }
    }

    order.paymentStatus = 'Paid';
    order.orderStatus = 'Confirmed';
    order.razorpayPaymentId = razorpayPaymentId;
    order.signatureVerified = true;
    order.paymentMethod = method;
    if (detail) order.paymentDetail = detail;
    order.failureReason = undefined;
    order.paidAt = new Date().toISOString();
    saveDb(db);

    res.json({ verified: true, order });
  });

  // Record a payment failure/cancellation on an open Razorpay order (requires paymentToken)
  app.post('/api/payments/razorpay/fail', (req, res) => {
    const orderCode = cleanText(req.body?.orderCode, 24).toUpperCase();
    const razorpayOrderId = cleanText(req.body?.razorpayOrderId, 80);
    const paymentToken = cleanText(req.body?.paymentToken, 128);
    const reason = cleanText(req.body?.reason, 160) || 'Payment cancelled or declined.';

    if (!verifyPaymentSessionToken(orderCode, razorpayOrderId, paymentToken)) {
      res.status(403).json({ ok: false, error: 'Invalid payment session.' });
      return;
    }

    const db = ensureDb();
    const order = db.orders.find(
      (o) => o.orderCode.toUpperCase() === orderCode && o.razorpayOrderId === razorpayOrderId
    );
    if (!order || order.paymentStatus === 'Paid') {
      res.status(200).json({ ok: false });
      return;
    }
    order.paymentStatus = 'Failed';
    order.failureReason = reason;
    saveDb(db);
    res.json({ ok: true, order });
  });

  // Offline Fallback: Pay at Restaurant / Counter
  app.post('/api/orders', (req, res) => {
    const customerName = cleanText(req.body?.customerName, 80);
    const phone = cleanText(req.body?.phone, 24);
    const orderType = req.body?.orderType === 'Takeaway' ? 'Takeaway' : 'Dine-in Pre-order';
    const notes = cleanText(req.body?.notes, 250);

    if (!customerName || customerName.length < 2) {
      res.status(400).json({ error: 'Please enter your name for the order.' });
      return;
    }
    if (!phone || phone.replace(/\D/g, '').length < 8) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }

    const db = ensureDb();
    const priced = computeAuthoritativeOrder(req.body?.items, orderType, db);
    if ('error' in priced) {
      res.status(400).json({ error: priced.error });
      return;
    }

    let orderCode = generateCode('ORD');
    while (db.orders.some((o) => o.orderCode === orderCode)) {
      orderCode = generateCode('ORD');
    }

    const order: StoredOrder = {
      orderCode,
      customerName,
      phone,
      orderType,
      notes,
      items: priced.items,
      subtotal: priced.subtotal,
      serviceCharge: priced.serviceCharge,
      gst: priced.gst,
      total: priced.total,
      createdAt: new Date().toISOString(),
      orderStatus: 'Confirmed',
      paymentStatus: 'Pay at Restaurant',
      paymentMethod: 'Pay at Counter',
      paymentMode: 'offline',
    };
    db.orders.unshift(order);
    saveDb(db);

    res.status(201).json({ order });
  });

  // ========================
  // PUBLIC REVIEWS & RESERVATIONS
  // ========================
  app.get('/api/reviews', (_req, res) => {
    const db = ensureDb();
    const sorted = [...db.reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const userSubmittedCount = db.reviews.filter((r) => r.source === 'Website Guest').length;
    res.json({
      reviews: sorted,
      stats: {
        averageRating: 4.6,
        totalReviews: 3731 + userSubmittedCount,
      },
    });
  });

  app.post('/api/reviews', (req, res) => {
    const author = cleanText(req.body?.author, 60);
    const dishTried = cleanText(req.body?.dishTried, 80);
    const comment = cleanText(req.body?.comment, 500);
    const ratingNum = Number(req.body?.rating);

    if (!author || author.length < 2) {
      res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!comment || comment.length < 10) {
      res.status(400).json({ error: 'Please share at least a short review (10+ characters).' });
      return;
    }
    if (!Number.isFinite(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
      return;
    }

    const db = ensureDb();
    const newReview: StoredReview = {
      id: `rev-${Date.now()}`,
      author,
      role: 'Verified Diner',
      rating: Math.round(ratingNum),
      dateLabel: 'Just now',
      dishTried: dishTried || undefined,
      comment,
      source: 'Website Guest',
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(newReview);
    saveDb(db);

    const userSubmittedCount = db.reviews.filter((r) => r.source === 'Website Guest').length;
    res.status(201).json({
      review: newReview,
      stats: {
        averageRating: 4.6,
        totalReviews: 3731 + userSubmittedCount,
      },
    });
  });

  app.post('/api/reservations', (req, res) => {
    const name = cleanText(req.body?.name, 80);
    const phone = cleanText(req.body?.phone, 24);
    const email = cleanText(req.body?.email, 120);
    const date = cleanText(req.body?.date, 20);
    const time = cleanText(req.body?.time, 20);
    const seating = cleanText(req.body?.seating, 60) || 'Main Royal Dining Hall';
    const occasion = cleanText(req.body?.occasion, 60) || 'None';
    const notes = cleanText(req.body?.notes, 300);
    const guests = Number(req.body?.guests);

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Please provide the guest name.' });
      return;
    }
    if (!phone || phone.replace(/\D/g, '').length < 8) {
      res.status(400).json({ error: 'Please enter a valid contact phone number.' });
      return;
    }
    if (!date || !time) {
      res.status(400).json({ error: 'Please select a preferred date and time slot.' });
      return;
    }
    if (!Number.isFinite(guests) || guests < 1 || guests > 20) {
      res.status(400).json({ error: 'Party size must be between 1 and 20 guests.' });
      return;
    }

    const db = ensureDb();
    let code = generateCode('NWB');
    while (db.reservations.some((r) => r.code === code)) {
      code = generateCode('NWB');
    }

    const reservation: StoredReservation = {
      code,
      name,
      phone,
      email,
      date,
      time,
      guests: Math.round(guests),
      seating,
      occasion,
      notes,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    db.reservations.unshift(reservation);
    saveDb(db);
    res.status(201).json({ reservation });
  });

  app.get('/api/reservations/:code', (req, res) => {
    const code = cleanText(req.params.code, 20).toUpperCase();
    const db = ensureDb();
    const found = db.reservations.find((r) => r.code.toUpperCase() === code);
    if (!found) {
      res.status(404).json({ error: 'No reservation found with that reference code.' });
      return;
    }
    res.json({ reservation: found });
  });

  app.delete('/api/reservations/:code', (req, res) => {
    const code = cleanText(req.params.code, 20).toUpperCase();
    const db = ensureDb();
    const target = db.reservations.find((r) => r.code.toUpperCase() === code);
    if (!target) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }
    target.status = 'Cancelled';
    saveDb(db);
    res.json({ reservation: target });
  });

  // ========================
  // ADMIN AUTHENTICATION (Device-only Bearer token in memory; scrypt hashed storage; 2h TTL; rotating version)
  // ========================
  app.get('/api/admin/auth/status', (req, res) => {
    const db = ensureDb();
    const token = extractBearerToken(req);
    const authenticated = Boolean(token && verifySessionToken(token, db).valid);
    res.json({
      configured: Boolean(ENV_ADMIN_PASSCODE || db.adminAuth),
      envControlled: Boolean(ENV_ADMIN_PASSCODE),
      authenticated,
    });
  });

  app.post('/api/admin/auth/setup', (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkLoginRateLimit(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes.' });
      return;
    }
    if (ENV_ADMIN_PASSCODE) {
      res.status(409).json({ error: 'Admin passcode is already managed by server environment.' });
      return;
    }
    const db = ensureDb();
    if (db.adminAuth) {
      res.status(409).json({ error: 'Admin password has already been claimed. Please sign in.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 8 || password.length > 100) {
      res.status(400).json({ error: 'Choose a password between 8 and 100 characters.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    db.adminAuth = { salt, hash, tokenVersion: 1, createdAt: new Date().toISOString() };
    saveDb(db);
    const token = signSessionToken(1);
    res.status(201).json({ token });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkLoginRateLimit(ip)) {
      res.status(429).json({ error: 'Account temporarily locked due to too many failed attempts. Try again in 15 minutes.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'Please enter the admin password.' });
      return;
    }

    const db = ensureDb();
    let ok = false;
    if (ENV_ADMIN_PASSCODE) {
      ok = safeEqualText(password, ENV_ADMIN_PASSCODE);
    } else if (db.adminAuth) {
      ok = verifyPassword(password, db.adminAuth);
    } else {
      res.status(400).json({ error: 'Admin account is not set up yet.' });
      return;
    }

    if (!ok) {
      recordFailedLogin(ip);
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }

    loginAttempts.delete(ip);
    const token = signSessionToken(getActiveTokenVersion(db));
    res.json({ token });
  });

  app.post('/api/admin/auth/change-password', requireAdmin, (req, res) => {
    if (ENV_ADMIN_PASSCODE) {
      res.status(409).json({
        error: 'Password is controlled by ADMIN_PASSCODE in your server environment. Update it there to rotate.',
      });
      return;
    }
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword.trim() : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';

    if (newPassword.length < 8 || newPassword.length > 100) {
      res.status(400).json({ error: 'New password must be between 8 and 100 characters.' });
      return;
    }

    const db = ensureDb();
    if (!db.adminAuth || !verifyPassword(currentPassword, db.adminAuth)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    const { salt, hash } = hashPassword(newPassword);
    const nextVersion = (db.adminAuth.tokenVersion ?? 1) + 1;
    db.adminAuth = {
      salt,
      hash,
      tokenVersion: nextVersion,
      createdAt: db.adminAuth.createdAt,
      updatedAt: new Date().toISOString(),
    };
    saveDb(db);

    // Issue fresh token on new version — automatically invalidates ALL older sessions on every device
    const token = signSessionToken(nextVersion);
    res.json({ token, rotated: true });
  });

  app.post('/api/admin/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      const check = verifySessionToken(token);
      if (check.jti && check.exp) revokedTokenIds.set(check.jti, check.exp);
    }
    res.json({ ok: true });
  });

  // ========================
  // PROTECTED ADMIN API ROUTES
  // ========================
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const db = ensureDb();
    res.json({
      stats: computeStats(db),
      recentOrders: db.orders.slice(0, 6),
      recentReservations: db.reservations.slice(0, 6),
    });
  });

  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    const db = ensureDb();
    res.json({ orders: db.orders });
  });

  app.patch('/api/admin/orders/:orderCode', requireAdmin, (req, res) => {
    const code = cleanText(req.params.orderCode, 24).toUpperCase();
    const db = ensureDb();
    const target = db.orders.find((o) => o.orderCode.toUpperCase() === code);
    if (!target) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const allowedStatuses = new Set([
      'Pending Payment',
      'Confirmed',
      'Preparing',
      'Ready',
      'Completed',
      'Cancelled',
    ]);
    if (typeof req.body?.orderStatus === 'string' && allowedStatuses.has(req.body.orderStatus)) {
      target.orderStatus = req.body.orderStatus as StoredOrder['orderStatus'];
    }

    if (req.body?.markPaid === true) {
      target.paymentStatus = 'Paid';
      target.paidAt = target.paidAt || new Date().toISOString();
      if (target.orderStatus === 'Pending Payment') {
        target.orderStatus = 'Confirmed';
      }
      if (target.paymentMode === 'offline') {
        target.paymentMethod = cleanText(req.body?.paymentMethod, 40) || 'Cash / Counter UPI';
      }
    }

    saveDb(db);
    res.json({ order: target, stats: computeStats(db) });
  });

  app.get('/api/admin/reservations', requireAdmin, (_req, res) => {
    const db = ensureDb();
    res.json({ reservations: db.reservations });
  });

  app.patch('/api/admin/reservations/:code', requireAdmin, (req, res) => {
    const code = cleanText(req.params.code, 20).toUpperCase();
    const db = ensureDb();
    const target = db.reservations.find((r) => r.code.toUpperCase() === code);
    if (!target) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }
    const allowed = new Set(['Confirmed', 'Seated', 'Completed', 'Cancelled']);
    if (typeof req.body?.status === 'string' && allowed.has(req.body.status)) {
      target.status = req.body.status as StoredReservation['status'];
      saveDb(db);
    }
    res.json({ reservation: target, stats: computeStats(db) });
  });

  app.get('/api/admin/reviews', requireAdmin, (_req, res) => {
    const db = ensureDb();
    res.json({ reviews: db.reviews });
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 60);
    const db = ensureDb();
    const before = db.reviews.length;
    db.reviews = db.reviews.filter((r) => r.id !== id);
    if (db.reviews.length === before) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    saveDb(db);
    res.json({ ok: true, stats: computeStats(db) });
  });

  app.get('/api/admin/menu', requireAdmin, (_req, res) => {
    const db = ensureDb();
    res.json({ menu: getEffectiveMenu(db) });
  });

  app.patch('/api/admin/menu/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 40);
    const baseItem = FULL_MENU.find((m) => m.id === id);
    if (!baseItem) {
      res.status(404).json({ error: 'Menu dish not found.' });
      return;
    }
    const db = ensureDb();
    const current = db.menuOverrides[id] || {};
    if (typeof req.body?.available === 'boolean') {
      current.available = req.body.available;
    }
    if (Array.isArray(req.body?.options)) {
      const sanitizedOptions = req.body.options
        .slice(0, 8)
        .map((opt: Record<string, unknown>, idx: number) => ({
          label: cleanText(opt?.label, 40) || baseItem.options[idx]?.label || 'Standard',
          price: Math.min(25000, Math.max(10, Math.round(Number(opt?.price) || 0))),
        }))
        .filter((o: { price: number }) => Number.isFinite(o.price) && o.price >= 10);
      if (sanitizedOptions.length > 0) {
        current.options = sanitizedOptions;
        current.priceText = sanitizedOptions
          .map((o: { price: number }) => `₹${o.price}`)
          .join(' / ');
      }
    }
    db.menuOverrides[id] = current;
    saveDb(db);
    const updated = getEffectiveMenu(db).find((m) => m.id === id);
    res.json({ item: updated });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      razorpayMode: IS_RAZORPAY_LIVE ? 'live' : 'sandbox',
    });
  });

  // Frontend middleware / static serving
  if (!isProduction) {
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `The Nawaabs server running on http://localhost:${PORT} (Razorpay: ${
        IS_RAZORPAY_LIVE ? 'LIVE' : 'TEST SANDBOX'
      })`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
