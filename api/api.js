// Backend de grupos para Drinking Wrapped.
// Usa Upstash Redis por REST (sin dependencias). Variables de entorno:
// UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN  (o KV_REST_API_URL / KV_REST_API_TOKEN)
const crypto = require("crypto");

const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const MAX_MEMBERS = 50;
const MAX_GROUPS = 20;

async function r(...cmd) {
  const res = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  const j = await res.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

const hash = s => crypto.createHash("sha256").update(String(s)).digest("hex");
const hex = n => crypto.randomBytes(n).toString("hex");
const cleanName = s => String(s || "").replace(/\s+/g, " ").trim().slice(0, 30);
const ALPH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from(crypto.randomBytes(6), b => ALPH[b % ALPH.length]).join("");

function fail(status, msg) { const e = new Error(msg); e.status = status; throw e; }

// Sesión: token (cuentas con mail) o id+secret (cuentas viejas sin mail)
async function auth(b) {
  if (b.token) {
    if (!/^[a-f0-9]{48}$/.test(String(b.token))) fail(401, "Sesión vencida, entrá de nuevo");
    const id = await r("GET", "session:" + hash(b.token));
    if (!id) fail(401, "Sesión vencida, entrá de nuevo");
    b.id = id;
  } else {
    if (!/^[a-f0-9]{24}$/.test(String(b.id || ""))) fail(401, "Usuario inválido");
  }
  const u = JSON.parse((await r("GET", "user:" + b.id)) || "null");
  if (!u) fail(401, "Usuario inválido");
  if (!b.token && (!u.sh || u.sh !== hash(b.secret))) fail(401, "Usuario inválido");
  return u;
}

const cleanEmail = s => String(s || "").trim().toLowerCase().slice(0, 120);
const okEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
function hashPw(pw, salt) { return crypto.scryptSync(String(pw), salt, 32).toString("hex"); }
function checkPw(pw, u) {
  if (!u.ph || !u.salt) return false;
  const a = Buffer.from(hashPw(pw, u.salt), "hex"), b = Buffer.from(u.ph, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function validCreds(email, pw) {
  if (!okEmail(email)) fail(400, "Ese mail no parece válido");
  if (String(pw || "").length < 6) fail(400, "La contraseña tiene que tener al menos 6 caracteres");
}
async function newSession(id) {
  const token = hex(24);
  await r("SET", "session:" + hash(token), id);
  return token;
}

function cleanEntries(list) {
  if (!Array.isArray(list)) fail(400, "Registros inválidos");
  return list.slice(0, 20000).flatMap(e => {
    if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(String(e.date))) return [];
    const q = Math.round(Number(e.qty));
    if (!(q >= 1 && q <= 100)) return [];
    const d = String(e.drink || "").trim().slice(0, 60);
    if (!d) return [];
    const ml = Math.round(Number(e.ml));
    return [ml >= 10 && ml <= 5000 ? [e.date, d, q, ml] : [e.date, d, q]];
  });
}

function fullEntries(list) {
  if (!Array.isArray(list)) return [];
  const s = (v, n) => String(v == null ? "" : v).slice(0, n);
  return list.slice(0, 20000).flatMap(e => {
    if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(String(e.date))) return [];
    const q = Math.round(Number(e.qty)), ml = Math.round(Number(e.ml));
    if (!(q >= 1 && q <= 100) || !String(e.drink || "").trim()) return [];
    const o = { id: Number(e.id) || 0, date: e.date, time: /^\d{2}:\d{2}$/.test(String(e.time)) ? e.time : "", drink: s(e.drink, 60).trim(), qty: q, place: s(e.place, 100) };
    if (ml >= 10 && ml <= 5000) o.ml = ml;
    return [o];
  });
}

const actions = {
  async register(b) {
    const name = cleanName(b.name), email = cleanEmail(b.email);
    if (!name) fail(400, "Poné tu nombre");
    validCreds(email, b.password);
    const id = hex(12);
    if (!(await r("SET", "email:" + email, id, "NX"))) fail(409, "Ese mail ya tiene una cuenta. Entrá con tu contraseña.");
    const salt = hex(16);
    await r("SET", "user:" + id, JSON.stringify({ name, email, salt, ph: hashPw(b.password, salt) }));
    return { id, token: await newSession(id), name, email };
  },

  async login(b) {
    const email = cleanEmail(b.email);
    if (!okEmail(email)) fail(400, "Ese mail no parece válido");
    const k = "tries:" + email, n = await r("INCR", k);
    if (n === 1) await r("EXPIRE", k, 900);
    if (n > 10) fail(429, "Demasiados intentos. Probá de nuevo en 15 minutos.");
    const id = await r("GET", "email:" + email);
    const u = id ? JSON.parse((await r("GET", "user:" + id)) || "null") : null;
    if (!u || !checkPw(b.password, u)) fail(401, "Mail o contraseña incorrectos");
    await r("DEL", k);
    return { id, token: await newSession(id), name: u.name, email };
  },

  // Cuentas viejas (sin mail): les agrega mail y contraseña
  async setLogin(b) {
    const u = await auth(b);
    if (u.email) fail(400, "Tu cuenta ya tiene mail");
    const email = cleanEmail(b.email);
    validCreds(email, b.password);
    if (!(await r("SET", "email:" + email, b.id, "NX"))) fail(409, "Ese mail ya tiene otra cuenta. Entrá con ese mail.");
    u.email = email; u.salt = hex(16); u.ph = hashPw(b.password, u.salt); delete u.sh;
    await r("SET", "user:" + b.id, JSON.stringify(u));
    return { id: b.id, token: await newSession(b.id), name: u.name, email };
  },

  async logout(b) {
    if (/^[a-f0-9]{48}$/.test(String(b.token || ""))) await r("DEL", "session:" + hash(b.token));
    return { ok: true };
  },

  async rename(b) {
    const u = await auth(b);
    const name = cleanName(b.name);
    if (!name) fail(400, "Poné un nombre");
    u.name = name;
    await r("SET", "user:" + b.id, JSON.stringify(u));
    return { name };
  },

  async sync(b) {
    await auth(b);
    const e = cleanEntries(b.entries);
    await r("SET", "entries:" + b.id, JSON.stringify(e));
    await r("SET", "mine:" + b.id, JSON.stringify(fullEntries(b.entries)));
    return { ok: true, count: e.length };
  },

  // Para pasar la cuenta a otro teléfono o a la app instalada
  async me(b) {
    const u = await auth(b);
    const mine = JSON.parse((await r("GET", "mine:" + b.id)) || "[]");
    return { name: u.name, entries: mine };
  },

  async myGroups(b) {
    await auth(b);
    const codes = (await r("SMEMBERS", "ug:" + b.id)) || [];
    const out = [];
    for (const code of codes) {
      const g = JSON.parse((await r("GET", "group:" + code)) || "null");
      if (!g) continue;
      if (!(await r("SISMEMBER", "gm:" + code, b.id))) continue;
      out.push({ code, name: g.name, isAdmin: (g.owner === b.id || (g.admins || {})[b.id] === true), members: await r("SCARD", "gm:" + code) });
    }
    return { groups: out.sort((a, b) => a.name.localeCompare(b.name)) };
  },

  async createGroup(b) {
    await auth(b);
    const name = cleanName(b.name);
    if (!name) fail(400, "Poné un nombre para el grupo");
    if ((await r("SCARD", "ug:" + b.id)) >= MAX_GROUPS) fail(400, "Llegaste al máximo de grupos");
    let code;
    for (let i = 0; i < 8; i++) {
      code = newCode();
      if (await r("SET", "group:" + code, JSON.stringify({ name, owner: b.id, created: Date.now() }), "NX")) break;
      code = null;
    }
    if (!code) fail(500, "No se pudo crear el grupo, probá de nuevo");
    await r("SADD", "gm:" + code, b.id);
    await r("SADD", "ug:" + b.id, code);
    return { code, name, isAdmin: true };
  },

  async joinGroup(b) {
    await auth(b);
    const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const g = JSON.parse((await r("GET", "group:" + code)) || "null");
    if (!g) fail(404, "No existe un grupo con ese código");
    // Atomic membership changes prevent a simultaneous join from bypassing a ban.
    const result = await r("EVAL", `
      if redis.call('EXISTS', KEYS[1]) == 0 then return 'missing' end
      if redis.call('SISMEMBER', KEYS[4], ARGV[1]) == 1 then return 'banned' end
      if redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 0 then
        if redis.call('SCARD', KEYS[2]) >= tonumber(ARGV[3]) then return 'full' end
        if redis.call('SCARD', KEYS[3]) >= tonumber(ARGV[4]) then return 'limit' end
      end
      redis.call('SADD', KEYS[2], ARGV[1])
      redis.call('SADD', KEYS[3], ARGV[2])
      return 'ok'
    `, 4, "group:"+code, "gm:"+code, "ug:"+b.id, "gb:"+code, b.id, code, MAX_MEMBERS, MAX_GROUPS);
    if (result === "banned") fail(403, "El administrador te quitó de este grupo");
    if (result === "missing") fail(404, "El grupo ya no existe");
    if (result === "full") fail(400, "El grupo está lleno");
    if (result === "limit") fail(400, "Llegaste al máximo de grupos");
    return { code, name: g.name };
  },

  async leaveGroup(b) {
    await auth(b);
    const code = String(b.code || "");
    const result = await r("EVAL", `
      local raw = redis.call('GET', KEYS[1])
      if not raw then return 'missing' end
      if redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 0 then return 'missing' end
      local g = cjson.decode(raw)
      if redis.call('SCARD', KEYS[2]) == 1 then
        redis.call('DEL', KEYS[1], KEYS[2], KEYS[4])
      else
        if g.owner == ARGV[1] then return 'admin' end
        if g.admins then g.admins[ARGV[1]] = nil end
        redis.call('SET', KEYS[1], cjson.encode(g))
        redis.call('SREM', KEYS[2], ARGV[1])
      end
      redis.call('SREM', KEYS[3], ARGV[2])
      return 'ok'
    `, 4, "group:"+code, "gm:"+code, "ug:"+b.id, "gb:"+code, b.id, code);
    if (result === "admin") fail(400, "Antes de salir, transferí la propiedad a otro integrante");
    if (result === "missing") fail(404, "No sos parte de este grupo");
    return { ok: true };
  },

  async manageMember(b) {
    await auth(b);
    const code = String(b.code || ""), target = String(b.target || ""), op = String(b.op || "");
    if (!/^[a-f0-9]{24}$/.test(target) || target === b.id || !["kick", "unban", "transfer", "promote", "demote"].includes(op)) fail(400, "Acción inválida");
    const result = await r("EVAL", `
      local raw = redis.call('GET', KEYS[1])
      if not raw then return 'missing' end
      local g = cjson.decode(raw)
      g.admins = g.admins or {}
      local owner = g.owner == ARGV[1]
      if (not owner and g.admins[ARGV[1]] ~= true) or redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 0 then return 'forbidden' end
      if ARGV[4] == 'unban' then
        redis.call('SREM', KEYS[4], ARGV[2])
        return 'ok'
      end
      if redis.call('SISMEMBER', KEYS[2], ARGV[2]) == 0 then return 'notmember' end
      if g.owner == ARGV[2] then return 'protected' end
      if ARGV[4] == 'transfer' then
        if not owner then return 'protected' end
        g.admins[ARGV[1]] = true
        g.admins[ARGV[2]] = nil
        g.owner = ARGV[2]
      elseif ARGV[4] == 'promote' then
        g.admins[ARGV[2]] = true
      elseif ARGV[4] == 'demote' then
        if not owner then return 'protected' end
        g.admins[ARGV[2]] = nil
      else
        if g.admins[ARGV[2]] and not owner then return 'protected' end
        g.admins[ARGV[2]] = nil
        redis.call('SADD', KEYS[4], ARGV[2])
        redis.call('SREM', KEYS[2], ARGV[2])
        redis.call('SREM', KEYS[3], ARGV[3])
      end
      redis.call('SET', KEYS[1], cjson.encode(g))
      return 'ok'
    `, 4, "group:"+code, "gm:"+code, "ug:"+target, "gb:"+code, b.id, target, code, op);
    if (result === "missing") fail(404, "El grupo ya no existe");
    if (result === "forbidden") fail(403, "Solo los administradores pueden gestionar integrantes");
    if (result === "protected") fail(403, "No tenés permiso para modificar ese rol");
    if (result === "notmember") fail(404, "Esa persona ya no está en el grupo");
    return { ok: true };
  },

  async group(b) {
    await auth(b);
    const code = String(b.code || "");
    if (!(await r("SISMEMBER", "gm:" + code, b.id))) fail(403, "No sos parte de este grupo");
    const g = JSON.parse((await r("GET", "group:" + code)) || "null");
    if (!g) fail(404, "El grupo ya no existe");
    const ids = (await r("SMEMBERS", "gm:" + code)) || [];
    const members = [];
    for (const id of ids) {
      const u = JSON.parse((await r("GET", "user:" + id)) || "null");
      if (!u) continue;
      const e = JSON.parse((await r("GET", "entries:" + id)) || "[]");
      members.push({ id, name: u.name, entries: e, isAdmin: id === g.owner || (g.admins || {})[id] === true });
    }
    const isAdmin = (g.owner === b.id || (g.admins || {})[b.id] === true);
    const banned = [];
    if (isAdmin) for (const id of (await r("SMEMBERS", "gb:" + code)) || []) {
      const u = JSON.parse((await r("GET", "user:" + id)) || "null");
      banned.push({ id, name: u ? u.name : "Usuario" });
    }
    // Recheck access after reading member data.
    if (!(await r("SISMEMBER", "gm:" + code, b.id))) fail(403, "No sos parte de este grupo");
    return { code, name: g.name, owner: g.owner, isAdmin, members, banned };
  },
};

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Usá POST" });
  if (!URL_ || !TOKEN) return res.status(503).json({ error: "Falta conectar la base de datos (Upstash Redis) en Vercel" });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};
  const fn = Object.prototype.hasOwnProperty.call(actions, b.action) ? actions[b.action] : null;
  if (!fn) return res.status(400).json({ error: "Acción desconocida" });
  try {
    res.status(200).json(await fn(b));
  } catch (e) {
    res.status(e.status || 500).json({ error: e.status ? e.message : "Error del servidor" });
  }
};
