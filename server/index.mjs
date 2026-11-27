import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');
const PORT = 4000;
const JWT_SECRET = 'week6-frontend-auth-secret-key';
const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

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

async function readDb() {
  const raw = await fs.readFile(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

async function writeDb(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  });
  res.end(JSON.stringify(data));
}

async function parseBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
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

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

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
    console.error('[MockAPI Error]', err);
    return sendJson(res, 500, { message: 'Lỗi máy chủ nội bộ.' });
  }
});

server.listen(PORT, () => {
  console.log(`Mock API server running at http://localhost:${PORT}`);
});
