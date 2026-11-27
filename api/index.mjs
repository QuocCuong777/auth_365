import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const TMP_DB_PATH = '/tmp/week6-auth-db.json';
const JWT_SECRET = 'week6-frontend-auth-secret-key';
const TOKEN_TTL_MS = 60 * 60 * 1000;

const USERS = [
  {
    id: 'usr-admin',
    email: 'admin@demo.com',
    password: '123456',
    name: 'Nguyễn Văn Admin',
    role: 'ADMIN',
  },
  {
    id: 'usr-staff',
    email: 'staff@demo.com',
    password: '123456',
    name: 'Trần Thị Staff',
    role: 'STAFF',
  },
  {
    id: 'usr-user',
    email: 'user@demo.com',
    password: '123456',
    name: 'Lê Văn User',
    role: 'USER',
  },
];

const SEED_PRODUCTS = [
  {
    id: 'prd-1',
    name: 'MacBook Pro 14" M4 Pro',
    category: 'Laptop',
    price: 49990000,
    stock: 12,
    description: 'Chip Apple M4 Pro 12-core, 24GB RAM, 512GB SSD, màn hình Liquid Retina XDR.',
    updatedAt: '2026-11-20T08:30:00.000Z',
  },
  {
    id: 'prd-2',
    name: 'Bàn phím cơ Keychron Q1 Pro',
    category: 'Phụ kiện',
    price: 4590000,
    stock: 25,
    description: 'Khung nhôm CNC nguyên khối, kết nối Bluetooth 5.1 & Type-C, hỗ trợ QMK/VIA.',
    updatedAt: '2026-11-21T10:15:00.000Z',
  },
  {
    id: 'prd-3',
    name: 'Màn hình Dell UltraSharp U2723QE 4K',
    category: 'Màn hình',
    price: 14890000,
    stock: 8,
    description: '27 inch 4K IPS Black, 98% DCI-P3, tích hợp Hub USB-C sạc 90W.',
    updatedAt: '2026-11-22T14:00:00.000Z',
  },
  {
    id: 'prd-4',
    name: 'Chuột Logitech MX Master 3S',
    category: 'Phụ kiện',
    price: 2390000,
    stock: 40,
    description: 'Cảm biến 8000 DPI, nút bấm êm ái Quiet Clicks, cuộn từ tính MagSpeed.',
    updatedAt: '2026-11-23T09:45:00.000Z',
  },
  {
    id: 'prd-5',
    name: 'Tai nghe Sony WH-1000XM5',
    category: 'Âm thanh',
    price: 7490000,
    stock: 15,
    description: 'Chống ồn chủ động hàng đầu, thời lượng pin 30 giờ, hỗ trợ LDAC.',
    updatedAt: '2026-11-24T11:20:00.000Z',
  },
  {
    id: 'prd-6',
    name: 'iPad Air M2 11 inch Wi-Fi 128GB',
    category: 'Tablet',
    price: 16490000,
    stock: 18,
    description: 'Chip Apple M2 mạnh mẽ, hỗ trợ Apple Pencil Pro và Magic Keyboard.',
    updatedAt: '2026-11-25T16:10:00.000Z',
  },
];

let memoryDb = null;

async function readDb() {
  if (memoryDb) return memoryDb;
  try {
    const raw = await fs.readFile(TMP_DB_PATH, 'utf8');
    memoryDb = JSON.parse(raw);
    return memoryDb;
  } catch {
    memoryDb = { products: SEED_PRODUCTS.map((p) => ({ ...p })) };
    return memoryDb;
  }
}

async function writeDb(data) {
  memoryDb = data;
  try {
    await fs.mkdir(path.dirname(TMP_DB_PATH), { recursive: true });
    await fs.writeFile(TMP_DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch {
    // Fallback to in-memory store if /tmp is unavailable
  }
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input) {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(padded, 'base64').toString('utf8');
}

function signToken(payload) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(JSON.stringify(payload));
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${header}.${body}.${signature}`;
}

function verifyToken(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, signature] = parts;
    const expected = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${body}`)
      .digest('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    if (signature !== expected) return null;
    const payload = JSON.parse(base64UrlDecode(body));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function authenticate(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) return null;
  const user = USERS.find((u) => u.id === payload.sub);
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

async function parseBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.length > 0) return JSON.parse(req.body);
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function sendJson(res, status, data) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.status(status).send(JSON.stringify(data));
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.status(204).end();
    return;
  }

  const url = new URL(req.url || '/', 'http://localhost');
  const routeParam = url.searchParams.get('route') || '';
  const pathname = routeParam ? `/api/${routeParam.replace(/^\/+/, '')}` : url.pathname;

  try {
    // POST /api/auth/login
    if (req.method === 'POST' && pathname === '/api/auth/login') {
      const { email, password } = await parseBody(req);
      const found = USERS.find(
        (u) =>
          u.email.toLowerCase() === String(email || '').toLowerCase() && u.password === password
      );
      if (!found) {
        return sendJson(res, 401, { message: 'Email hoặc mật khẩu không chính xác.' });
      }
      const expiresAt = Date.now() + TOKEN_TTL_MS;
      const accessToken = signToken({
        sub: found.id,
        email: found.email,
        role: found.role,
        exp: expiresAt,
      });
      return sendJson(res, 200, {
        accessToken,
        expiresAt,
        user: {
          id: found.id,
          email: found.email,
          name: found.name,
          role: found.role,
        },
      });
    }

    // GET /api/auth/me
    if (req.method === 'GET' && pathname === '/api/auth/me') {
      const user = authenticate(req);
      if (!user) {
        return sendJson(res, 401, { message: 'Phiên đăng nhập hết hạn hoặc token không hợp lệ.' });
      }
      return sendJson(res, 200, { user });
    }

    // POST /api/auth/logout
    if (req.method === 'POST' && pathname === '/api/auth/logout') {
      return sendJson(res, 200, { message: 'Đăng xuất thành công.' });
    }

    // Protected Products API
    if (pathname === '/api/products' || pathname.startsWith('/api/products/')) {
      const user = authenticate(req);
      if (!user) {
        return sendJson(res, 401, { message: 'Vui lòng đăng nhập để truy cập dữ liệu.' });
      }

      const db = await readDb();

      // GET /api/products
      if (req.method === 'GET' && pathname === '/api/products') {
        const search = (url.searchParams.get('search') || '').trim().toLowerCase();
        const category = (url.searchParams.get('category') || '').trim();
        const page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const limit = Math.max(1, Number(url.searchParams.get('limit') || 10));

        let filtered = [...db.products];
        if (search) {
          filtered = filtered.filter(
            (p) =>
              p.name.toLowerCase().includes(search) ||
              p.description.toLowerCase().includes(search) ||
              p.category.toLowerCase().includes(search)
          );
        }
        if (category && category !== 'ALL') {
          filtered = filtered.filter((p) => p.category === category);
        }

        const total = filtered.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const start = (page - 1) * limit;
        const data = filtered.slice(start, start + limit);

        return sendJson(res, 200, { data, total, page, limit, totalPages });
      }

      // POST /api/products (ADMIN, STAFF)
      if (req.method === 'POST' && pathname === '/api/products') {
        if (!['ADMIN', 'STAFF'].includes(user.role)) {
          return sendJson(res, 403, { message: 'Bạn không có quyền thêm sản phẩm.' });
        }
        const body = await parseBody(req);
        const newProduct = {
          id: `prd-${Date.now()}`,
          name: String(body.name || '').trim(),
          category: String(body.category || 'Khác').trim(),
          price: Number(body.price) || 0,
          stock: Number(body.stock) || 0,
          description: String(body.description || '').trim(),
          updatedAt: new Date().toISOString(),
        };
        db.products.unshift(newProduct);
        await writeDb(db);
        return sendJson(res, 201, newProduct);
      }

      const idMatch = pathname.match(/^\/api\/products\/([^/]+)$/);
      if (idMatch) {
        const id = decodeURIComponent(idMatch[1]);
        const idx = db.products.findIndex((p) => p.id === id);

        // GET /api/products/:id
        if (req.method === 'GET') {
          if (idx === -1) return sendJson(res, 404, { message: 'Không tìm thấy sản phẩm.' });
          return sendJson(res, 200, db.products[idx]);
        }

        // PUT /api/products/:id (ADMIN, STAFF)
        if (req.method === 'PUT') {
          if (!['ADMIN', 'STAFF'].includes(user.role)) {
            return sendJson(res, 403, { message: 'Bạn không có quyền chỉnh sửa sản phẩm.' });
          }
          if (idx === -1) return sendJson(res, 404, { message: 'Không tìm thấy sản phẩm.' });
          const body = await parseBody(req);
          const updated = {
            ...db.products[idx],
            name: String(body.name ?? db.products[idx].name).trim(),
            category: String(body.category ?? db.products[idx].category).trim(),
            price: Number(body.price ?? db.products[idx].price),
            stock: Number(body.stock ?? db.products[idx].stock),
            description: String(body.description ?? db.products[idx].description).trim(),
            updatedAt: new Date().toISOString(),
          };
          db.products[idx] = updated;
          await writeDb(db);
          return sendJson(res, 200, updated);
        }

        // DELETE /api/products/:id (ADMIN only)
        if (req.method === 'DELETE') {
          if (user.role !== 'ADMIN') {
            return sendJson(res, 403, { message: 'Chỉ ADMIN mới có quyền xóa sản phẩm.' });
          }
          if (idx === -1) return sendJson(res, 404, { message: 'Không tìm thấy sản phẩm.' });
          const [deleted] = db.products.splice(idx, 1);
          await writeDb(db);
          return sendJson(res, 200, { deleted });
        }
      }
    }

    return sendJson(res, 404, { message: 'Endpoint không tồn tại.' });
  } catch (err) {
    console.error('[Vercel API Error]', err);
    return sendJson(res, 500, { message: 'Lỗi máy chủ nội bộ.' });
  }
}
