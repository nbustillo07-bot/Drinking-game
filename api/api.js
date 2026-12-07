// Backend de grupos para Drinking Wrapped.
// Usa Upstash Redis por REST (sin dependencias). Variables de entorno:
// UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN  (o KV_REST_API_URL / KV_REST_API_TOKEN)
const crypto = require("crypto");

const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const MAX_MEMBERS = 50;
// Fotos en Vercel Blob privado (si el proyecto tiene un Blob store conectado). Si no, quedan en Redis como antes.
let blob = null;
if (process.env.BLOB_READ_WRITE_TOKEN) { try { blob = require("@vercel/blob"); } catch { blob = null; } }
const BLOB_MARK = "blob:";
const photoPath = (uid, eid) => "photos/" + uid + "/" + eid + ".txt";
async function blobPut(path, text) { await blob.put(path, text, { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "text/plain" }); }
async function blobText(path) { const r = await blob.get(path, { access: "private" }); if (!r || !r.stream) return null; return await new Response(r.stream).text(); }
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

// Límite simple por ventana de tiempo (INCR + EXPIRE). Devuelve true si se pasó.
async function overLimit(key, max, seconds) {
  const n = await r("INCR", "rl:" + key);
  if (n === 1) await r("EXPIRE", "rl:" + key, seconds);
  return n > max;
}
async function limitIp(b, name, max, seconds, msg) {
  if (await overLimit(name + ":" + b.ip, max, seconds)) fail(429, msg || "Demasiados intentos. Esperá un rato y probá de nuevo.");
}
const SESSION_TTL = 60 * 60 * 24 * 180; // 180 días

// Sesión: token (cuentas con mail) o id+secret (cuentas viejas sin mail)
async function auth(b) {
  if (b.token) {
    if (!/^[a-f0-9]{48}$/.test(String(b.token))) fail(401, "Sesión vencida, entrá de nuevo");
    const session = await r("GET", "session:" + hash(b.token));
    if (!session) fail(401, "Sesión vencida, entrá de nuevo");
    const [id, fingerprint] = String(session).split(":");
    b.id = id; b.fingerprint = fingerprint;
  } else {
    if (!/^[a-f0-9]{24}$/.test(String(b.id || ""))) fail(401, "Usuario inválido");
  }
  const u = JSON.parse((await r("GET", "user:" + b.id)) || "null");
  if (!u) fail(401, "Usuario inválido");
  if (b.token && (b.fingerprint ? b.fingerprint !== hash(u.ph) : await r("GET", "resetDone:"+b.id))) fail(401,"Sesión vencida, entrá de nuevo");
  if (!b.token && (!u.sh || u.sh !== hash(b.secret))) fail(401, "Usuario inválido");
  // Cuenta suspendida o con edad a confirmar: solo puede ver su estado, confirmar edad, salir o borrar la cuenta.
  const free = ["me", "confirmAge", "deleteAccount", "logout"].includes(b.action);
  if (u.suspended && !free) { const e = new Error("Tu cuenta está suspendida. Si creés que es un error, escribinos a " + NOTIFY_TO); e.status = 403; e.code = "suspended"; throw e; }
  if (u.ageCheck && !free) { const e = new Error("Antes de seguir, confirmá tu edad"); e.status = 403; e.code = "ageCheck"; throw e; }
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
  if (String(pw || "").length < 8) fail(400, "La contraseña tiene que tener al menos 8 caracteres");
  if (String(pw).length > 128) fail(400, "La contraseña es demasiado larga");
}
async function newSession(id, ph) {
  const token = hex(24);
  await r("SET", "session:" + hash(token), id+":"+hash(ph), "EX", SESSION_TTL);
  return token;
}

function cleanPrefs(p){
 const name=(v,n)=>typeof v==='string'?v.normalize('NFC').trim().replace(/\s+/g,' ').slice(0,n):'';
 const unique=(a,n,max)=>{const seen=new Set();return (Array.isArray(a)?a:[]).map(x=>name(x,n)).filter(x=>x&&!['otro','+ otro','__otro'].includes(x.toLowerCase())&&!seen.has(x.toLowerCase())&&seen.add(x.toLowerCase())).slice(0,max)};
 const drinks=unique(p?.drinks,60,30),places=unique(p?.places,100,30);
 const measures=(Array.isArray(p?.measures)?p.measures:[]).slice(0,30).flatMap(v=>{const d=name(v?.drink,60);const sizes=(Array.isArray(v?.sizes)?v.sizes:[]).slice(0,8).flatMap(x=>{const n=name(x?.[0],30),m=Number(x?.[1]);return n&&Number.isInteger(m)&&m>=10&&m<=5000?[[n,m]]:[]});return d&&sizes.length?[{drink:d,sizes}]:[]});
 return {drinks,places,measures,dismissed:unique(p?.dismissed,60,100)};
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
    const id = Number(e.id);
    if (!Number.isSafeInteger(id) || id <= 0 || id >= 1e14) return [];
    const o = { id, date: e.date, time: /^\d{2}:\d{2}$/.test(String(e.time)) ? e.time : "", drink: s(e.drink, 60).trim(), qty: q, place: s(e.place, 100) };
    if (ml >= 10 && ml <= 5000) o.ml = ml;
    if (typeof e.comment === "string" && e.comment.trim()) o.comment = e.comment.trim().slice(0,500);
    if (Array.isArray(e.companions)) {
      const ids = [...new Set(e.companions.map(p=>p?.id).filter(id=>typeof id==='string'&&/^[a-f0-9]{24}$/.test(id)))].slice(0,20);
      if(ids.length) o.companionIds=ids;
    }
    if (Array.isArray(e.customCompanions)) {
      const names = new Map();
      for (const value of e.customCompanions.slice(0,20)) {
        if (typeof value !== 'string') continue;
        const name = value.normalize('NFC').trim().replace(/\s+/g,' ').slice(0,60);
        if (name && !names.has(name.toLowerCase())) names.set(name.toLowerCase(),name);
      }
      if (names.size) o.customCompanions = [...names.values()];
    }
    return [o];
  });
}

// ---------- Moderación ----------
// Reglas automáticas: un solo reporte nunca alcanza; cada persona cuenta una vez por motivo.
const REASONS = { minor: "Es menor de 18", abuse: "Insultos o acoso", spam: "Spam", other: "Otro" };
const ADMIN_EMAILS = String(process.env.ADMIN_EMAILS || "").toLowerCase().split(",").map(x => x.trim()).filter(Boolean);
const NOTIFY_TO = process.env.ADMIN_NOTIFY_EMAIL || "drinkingapp3@gmail.com";
const isAdmin = u => !!(u && u.email && ADMIN_EMAILS.includes(u.email));
async function notifyAdmin(subject, text) {
  if (!process.env.RESEND_API_KEY) return;
  try {
    await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.REPORT_FROM_EMAIL || "Drinking Wrapped <onboarding@resend.dev>", to: [NOTIFY_TO], subject, text }), signal: AbortSignal.timeout(8000) });
  } catch { console.error("No se pudo mandar el aviso al admin"); }
}
async function setUserFlags(id, fn) {
  const u = JSON.parse((await r("GET", "user:" + id)) || "null"); if (!u) return null;
  fn(u); await r("SET", "user:" + id, JSON.stringify(u)); return u;
}

// Charla de grupo: mensajes cortos, sin chats individuales. Se borran solos a los 7 días.
const CHAT_TTL = 60 * 60 * 24 * 7, CHAT_MAX = 100, CHAT_LEN = 280;
const BAD = ["trolo","trola","maricon","maricón","puto","puta","putita","mogolico","mogólico","retrasado","retrasada","sidoso","bolita","paragua","perucho","negro de mierda","judio de mierda","judío de mierda"];
const BAD_RE = new RegExp("(^|[^\\p{L}])(" + BAD.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?=$|[^\\p{L}])", "giu");
const cleanMsg = t => (typeof t === "string" ? t : "").normalize("NFC").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().replace(/^(.{0,280})[\s\S]*$/u, "$1").replace(BAD_RE, (m, pre, w) => pre + "*".repeat([...w].length));
async function requireMember(b) {
  const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!code || !(await r("SISMEMBER", "gm:" + code, b.id))) fail(403, "No sos parte de este grupo");
  return code;
}
async function chatList(code, viewer) {
  const raw = (await r("LRANGE", "gmsg:" + code, 0, 49)) || [];
  const now = Date.now(), msgs = raw.map(x => { try { return JSON.parse(x) } catch { return null } }).filter(m => m && now - m.at < CHAT_TTL * 1000);
  const ids = [...new Set(msgs.map(m => m.uid))];
  const [users, blocked] = await Promise.all([ids.length ? r("MGET", ...ids.map(id => "user:" + id)) : [], r("SMEMBERS", "blocks:" + viewer)]);
  const names = {}; ids.forEach((id, i) => { if (users[i]) { const u = JSON.parse(users[i]); if (!u.suspended) names[id] = u.name; } });
  const hide = new Set(blocked || []);
  // Cuentas eliminadas o bloqueadas no se muestran.
  return msgs.filter(m => names[m.uid] && !hide.has(m.uid)).reverse().map(m => m.type === "drink" ? { id: m.id, uid: m.uid, name: names[m.uid], type: "drink", drink: m.drink, qty: m.qty, at: m.at } : { id: m.id, uid: m.uid, name: names[m.uid], text: m.text, at: m.at });
}

// Aviso en la charla de cada grupo cuando alguien suma tragos recientes (de hoy o ayer, no cargas viejas).
async function postDrinkActivity(id, added) {
  const recent = new Date(Date.now() - 36 * 3600 * 1000).toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 36 * 3600 * 1000).toISOString().slice(0, 10);
  const items = added.filter(([d]) => d >= recent && d <= tomorrow);
  if (!items.length) return;
  const codes = (await r("SMEMBERS", "ug:" + id)) || [];
  if (!codes.length) return;
  // Si son varios del mismo trago se agrupan en un solo aviso.
  const by = new Map(); for (const [, drink, qty] of items) by.set(drink, (by.get(drink) || 0) + qty);
  const msgs = [...by].slice(0, 3).map(([drink, qty]) => JSON.stringify({ id: hex(6), uid: id, type: "drink", drink: String(drink).slice(0, 60), qty, at: Date.now() }));
  await r("EVAL", `for _,code in ipairs(cjson.decode(ARGV[2])) do
      if redis.call('SISMEMBER','gm:'..code,ARGV[1])==1 then local k='gmsg:'..code
        for i=3,#ARGV do redis.call('LPUSH',k,ARGV[i]) end
        redis.call('LTRIM',k,0,${CHAT_MAX - 1}); redis.call('EXPIRE',k,${CHAT_TTL}) end end
    return 1`, 0, id, JSON.stringify(codes), ...msgs);
}

// Borra todos los datos de una cuenta (lo usan "Eliminar cuenta", la verificación de edad y el panel de admin).
async function deleteUserData(id, u, token) {
    const check=u.ph||u.sh||"";
    const result=await r("EVAL", `
      local id=ARGV[1]; local raw=redis.call('GET','user:'..id)
      if not raw then return 0 end
      local u=cjson.decode(raw); if (u.ph or u.sh or '')~=ARGV[2] then return 0 end
      for _,code in ipairs(redis.call('SMEMBERS','ug:'..id)) do
        local graw=redis.call('GET','group:'..code)
        redis.call('SREM','gm:'..code,id)
        if graw then
          local g=cjson.decode(graw); local members=redis.call('SMEMBERS','gm:'..code)
          if #members==0 then redis.call('DEL','group:'..code,'gm:'..code,'gb:'..code)
          else
            if g.owner==id then
              local best,rank=nil,nil
              for _,m in ipairs(members) do local n=tonumber((g.joinOrder or {})[m]) or 0; if not best or n<rank or (n==rank and m<best) then best,rank=m,n end end
              g.owner=best; if g.admins then g.admins[best]=nil end
            end
            if g.admins then g.admins[id]=nil end
            if g.joinOrder then g.joinOrder[id]=nil end
            redis.call('SET','group:'..code,cjson.encode(g))
          end
        end
      end
      for _,f in ipairs(redis.call('SMEMBERS','friends:'..id)) do redis.call('SREM','friends:'..f,id) end
      local fc=redis.call('GET','friendCode:'..id); if fc then redis.call('DEL','friendLookup:'..fc) end
      if type(u.email)=='string' then
        if redis.call('GET','email:'..u.email)==id then redis.call('DEL','email:'..u.email) end
        redis.call('DEL','tries:'..u.email)
      end
      redis.call('DEL',KEYS[1],KEYS[2],KEYS[3])
      for _,blocker in ipairs(redis.call('SMEMBERS','blockedBy:'..id)) do redis.call('SREM','blocks:'..blocker,id) end
      for _,target in ipairs(redis.call('SMEMBERS','blocks:'..id)) do redis.call('SREM','blockedBy:'..target,id) end
      for _,prefix in ipairs({'user:','ug:','friends:','friendCode:','mine:','entries:','photos:','deleted:','sharedSent:','shareOpt:','resetDone:','prefs:','shortcut:','blocks:','blockedBy:'}) do redis.call('DEL',prefix..id) end
      return 1
    `,3,'reset:'+hash(u.email||''),'resetRate:'+hash(u.email||''),'session:'+hash(token||''),id,check);
    if(result!==1) fail(409,"No se pudo eliminar la cuenta");
    await r("DEL", ...Object.keys(REASONS).map(k => "rep:" + id + ":" + k));
    if (blob) { try { let cursor; do { const l = await blob.list({ prefix: "photos/" + id + "/", cursor, limit: 1000 }); if (l.blobs.length) await blob.del(l.blobs.map(x => x.url)); cursor = l.hasMore ? l.cursor : null; } while (cursor); } catch (e) { console.error("No se pudieron borrar las fotos de Blob"); } }
}

const actions = {
  async register(b) {
    const name = cleanName(b.name), email = cleanEmail(b.email);
    if (!name) fail(400, "Poné tu nombre");
    if (b.adult !== true) fail(400, "Tenés que ser mayor de 18 años para usar la app");
    validCreds(email, b.password);
    await limitIp(b, "register", 20, 3600, "Se crearon demasiadas cuentas desde esta conexión. Probá más tarde.");
    const id = hex(12);
    if (!(await r("SET", "email:" + email, id, "NX"))) fail(409, "Ese mail ya tiene una cuenta. Entrá con tu contraseña.");
    const salt = hex(16);
    await r("SET", "user:" + id, JSON.stringify({ name, email, salt, ph: hashPw(b.password, salt), adultAt: Date.now() }));
    await r("SET", "shareOpt:" + id, "off"); // cuentas nuevas: nadie les suma tragos sin que lo activen
    return { id, token: await newSession(id, hashPw(b.password,salt)), name, email };
  },

  async login(b) {
    const email = cleanEmail(b.email);
    if (!okEmail(email)) fail(400, "Ese mail no parece válido");
    await limitIp(b, "login", 100, 900);
    // El bloqueo por mail cuenta por conexión, así nadie puede bloquear la cuenta de otro desde afuera.
    const k = "tries:" + email + ":" + b.ip, n = await r("INCR", k);
    if (n === 1) await r("EXPIRE", k, 900);
    if (n > 10) fail(429, "Demasiados intentos. Probá de nuevo en 15 minutos.");
    const id = await r("GET", "email:" + email);
    const u = id ? JSON.parse((await r("GET", "user:" + id)) || "null") : null;
    if (!u || !checkPw(b.password, u)) fail(401, "Mail o contraseña incorrectos");
    await r("DEL", k);
    return { id, token: await newSession(id,u.ph), name: u.name, email };
  },

  async requestReset(b) {
    const email=cleanEmail(b.email);
    if(!okEmail(email)) fail(400,"Ese mail no parece válido");
    if(!process.env.RESEND_API_KEY || !process.env.RESET_FROM_EMAIL) fail(503,"La recuperación por correo todavía no está configurada");
    await limitIp(b,"reset",10,3600);
    const result={ok:true};
    if(!await r("SET","resetRate:"+hash(email),"1","NX","EX",120)) return result;
    const count=await r("EVAL",`local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],3600) end; return n`,1,"resetGlobal");
    if(count>100) return result;
    const id=await r("GET","email:"+email); if(!id) return result;
    const token=hex(16);
    const key="reset:"+hash(email);
    await r("SET",key,JSON.stringify({id,hash:hash(token)}),"EX",900);
    try {
      const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+process.env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:process.env.RESET_FROM_EMAIL,to:[email],subject:"Recuperá tu cuenta de Drinking Wrapped",text:"Tu código de recuperación es: "+token+". Vence en 15 minutos. Si no lo pediste, ignorá este correo."}),signal:AbortSignal.timeout(10000)});
      if(!response.ok) throw Error("email delivery");
    }catch(e){console.error("Password reset email delivery failed");}
    return result;
  },
  async resetPassword(b) {
    await limitIp(b,"resetTry",20,3600);
    const email=cleanEmail(b.email),token=String(b.code||"").trim().toLowerCase(),pw=String(b.password||"");
    if(!okEmail(email)||! /^[a-f0-9]{32}$/.test(token)||pw.length<8||pw.length>128) fail(400,"Revisá el correo, código y contraseña (8 a 128 caracteres)");
    const salt=hex(16),ph=hashPw(pw,salt);
    const result=await r("EVAL",`
      local raw=redis.call('GET',KEYS[1]); if not raw then return 0 end
      local reset=cjson.decode(raw); if reset.hash~=ARGV[1] then return 0 end
      local uRaw=redis.call('GET','user:'..reset.id); if not uRaw then return 0 end
      local u=cjson.decode(uRaw); if u.email~=ARGV[4] then return 0 end
      u.salt=ARGV[2]; u.ph=ARGV[3]; u.sh=nil
      redis.call('SET','user:'..reset.id,cjson.encode(u)); redis.call('SET','resetDone:'..reset.id,'1'); redis.call('DEL',KEYS[1],'tries:'..ARGV[4]); return 1
    `,1,"reset:"+hash(email),hash(token),salt,ph,email);
    if(result!==1) fail(400,"Código incorrecto o vencido"); return {ok:true};
  },

  async friends(b) {
    await auth(b);
    let code=await r("GET","friendCode:"+b.id);
    if(!code){const candidate=hex(12); await r("SET","friendCode:"+b.id,candidate,"NX"); code=await r("GET","friendCode:"+b.id);}
    await r("SET","friendLookup:"+code,b.id,"NX");
    const friends=[];
    for(const id of await r("SMEMBERS","friends:"+b.id)){
      const u=JSON.parse(await r("GET","user:"+id)||"null"); if(u) friends.push({id,name:u.name});
    }
    return {code,friends:friends.sort((a,b)=>a.name.localeCompare(b.name))};
  },
  async addFriend(b) {
    await auth(b); const code=String(b.code||"").trim().toLowerCase();
    await limitIp(b,"friend",30,3600);
    if(!/^[a-f0-9]{24}$/.test(code)) fail(400,"Código de amigo inválido");
    const id=await r("GET","friendLookup:"+code);
    if(!id||id===b.id) fail(400,"Código de amigo inválido");
    const result=await r("EVAL",`if redis.call('GET',KEYS[3])~=ARGV[2] or redis.call('GET','friendCode:'..ARGV[2])~=ARGV[3] then return 'invalid' end
      if redis.call('SISMEMBER',KEYS[1],ARGV[2])==1 then return 'ok' end
      if redis.call('SISMEMBER','blocks:'..ARGV[1],ARGV[2])==1 or redis.call('SISMEMBER','blocks:'..ARGV[2],ARGV[1])==1 then return 'invalid' end
      if redis.call('SCARD',KEYS[1])>=200 or redis.call('SCARD',KEYS[2])>=200 then return 'limit' end
      redis.call('SADD',KEYS[1],ARGV[2]); redis.call('SADD',KEYS[2],ARGV[1]); return 'ok'`,3,"friends:"+b.id,"friends:"+id,"friendLookup:"+code,b.id,id,code);
    if(result!=="ok") fail(400,"No se pudo agregar al amigo (código inválido o límite alcanzado)"); return {ok:true};
  },
  async removeFriend(b) {
    await auth(b); const id=String(b.target||""); if(!/^[a-f0-9]{24}$/.test(id)) fail(400,"Usuario inválido");
    await r("EVAL",`redis.call('SREM',KEYS[1],ARGV[2]); redis.call('SREM',KEYS[2],ARGV[1]); return 1`,2,"friends:"+b.id,"friends:"+id,b.id,id);return {ok:true};
  },
  // Bloquear: corta la amistad y evita que esa persona te sume tragos o te vuelva a agregar.
  async block(b) {
    await auth(b); const id=String(b.target||""); if(!/^[a-f0-9]{24}$/.test(id)||id===b.id) fail(400,"Usuario inválido");
    await limitIp(b,"block",60,3600);
    await r("EVAL",`if redis.call('SCARD',KEYS[1])>=500 then return 0 end
      redis.call('SADD',KEYS[1],ARGV[2]); redis.call('SADD',KEYS[2],ARGV[1])
      redis.call('SREM',KEYS[3],ARGV[2]); redis.call('SREM',KEYS[4],ARGV[1]); return 1`,4,"blocks:"+b.id,"blockedBy:"+id,"friends:"+b.id,"friends:"+id,b.id,id);
    return {ok:true};
  },
  async unblock(b) {
    await auth(b); const id=String(b.target||""); if(!/^[a-f0-9]{24}$/.test(id)) fail(400,"Usuario inválido");
    await r("EVAL",`redis.call('SREM',KEYS[1],ARGV[2]); redis.call('SREM',KEYS[2],ARGV[1]); return 1`,2,"blocks:"+b.id,"blockedBy:"+id,b.id,id);
    return {ok:true};
  },
  async blocked(b) {
    await auth(b); const out=[];
    for(const id of (await r("SMEMBERS","blocks:"+b.id))||[]){const u=JSON.parse(await r("GET","user:"+id)||"null");out.push({id,name:u?u.name:"Usuario"})}
    return {blocked:out.sort((a,b)=>a.name.localeCompare(b.name))};
  },
  // Reportes: quedan en la lista "reports" de Redis (se ven desde la consola de Upstash).
  async report(b) {
    await auth(b); const id=String(b.target||""); if(!/^[a-f0-9]{24}$/.test(id)||id===b.id) fail(400,"Usuario inválido");
    await limitIp(b,"report",20,3600,"Ya mandaste varios reportes. Probá más tarde.");
    const kind=Object.hasOwn(REASONS,b.kind)?b.kind:"other";
    const reason=(typeof b.reason==="string"?b.reason:"").normalize("NFC").trim().slice(0,500), message=(typeof b.message==="string"?b.message:"").slice(0,CHAT_LEN);
    const code=String(b.code||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,12), mid=/^[a-f0-9]{12}$/.test(String(b.mid||""))?String(b.mid):"";
    const target=JSON.parse(await r("GET","user:"+id)||"null"); if(!target) fail(404,"Esa cuenta ya no existe");
    // Cada persona cuenta una sola vez por motivo.
    const fresh=await r("SADD","rep:"+id+":"+kind,b.id); await r("EXPIRE","rep:"+id+":"+kind,60*60*24*90);
    const count=await r("SCARD","rep:"+id+":"+kind);
    let action="";
    // Mensaje de la charla reportado por 2 personas distintas: se oculta para todos.
    if(mid&&code&&await r("SISMEMBER","gm:"+code,b.id)){
      await r("SADD","mrep:"+code+":"+mid,b.id); await r("EXPIRE","mrep:"+code+":"+mid,60*60*24*8);
      if(await r("SCARD","mrep:"+code+":"+mid)>=2){
        await r("EVAL",`for _,raw in ipairs(redis.call('LRANGE',KEYS[1],0,-1)) do local ok,m=pcall(cjson.decode,raw) if ok and m.id==ARGV[1] then redis.call('LREM',KEYS[1],1,raw) return 1 end end return 0`,1,"gmsg:"+code,mid);
        action="mensaje oculto";
      }
    }
    if(fresh&&!target.suspended){
      if(kind==="minor"&&!target.ageVerifiedAt&&count>=2&&!target.ageCheck){await setUserFlags(id,u=>{u.ageCheck=Date.now()});action="debe confirmar su edad";}
      else if(kind==="minor"&&target.ageVerifiedAt&&count>=4){await setUserFlags(id,u=>{u.suspended={at:Date.now(),why:"Reportada como menor por "+count+" personas después de confirmar su edad"}});action="suspendida";}
      else if((kind==="abuse"||kind==="spam")&&count>=3){await setUserFlags(id,u=>{u.suspended={at:Date.now(),why:REASONS[kind]+" ("+count+" personas)"}});action="suspendida";}
    }
    await r("LPUSH","reports",JSON.stringify({rid:hex(6),at:new Date().toISOString(),by:b.id,target:id,targetName:target.name,group:code,kind,reason,message,count,action}));
    await r("LTRIM","reports",0,999);
    if(action==="suspendida") await notifyAdmin("Cuenta suspendida: "+target.name,`La cuenta "${target.name}" (${id}) quedó suspendida automáticamente.\nMotivo: ${REASONS[kind]} — ${count} personas distintas.\nÚltimo comentario: ${reason||"(sin comentario)"}\n\nRevisala en el Panel de admin de la app: podés reactivarla o borrarla.`);
    return {ok:true};
  },
  async confirmAge(b) {
    const u=await auth(b);
    const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(b.birth||"")); if(!m) fail(400,"Poné tu fecha de nacimiento");
    const birth=new Date(Date.UTC(+m[1],+m[2]-1,+m[3])); if(isNaN(birth)||+m[1]<1900) fail(400,"Fecha inválida");
    const now=new Date(); let age=now.getUTCFullYear()-birth.getUTCFullYear(); if(now.getUTCMonth()<birth.getUTCMonth()||(now.getUTCMonth()===birth.getUTCMonth()&&now.getUTCDate()<birth.getUTCDate())) age--;
    if(age<18){ await deleteUserData(b.id,u,b.token); return {deleted:true}; }
    await setUserFlags(b.id,x=>{delete x.ageCheck;x.ageVerifiedAt=Date.now();x.birthYear=+m[1]});
    return {ok:true};
  },
  // ---------- Panel de admin (solo cuentas en ADMIN_EMAILS) ----------
  async adminReports(b) {
    const u=await auth(b); if(!isAdmin(u)) fail(403,"Solo administradores");
    const raw=(await r("LRANGE","reports",0,149))||[];const list=raw.map(x=>{try{return JSON.parse(x)}catch{return null}}).filter(Boolean);
    const ids=[...new Set(list.flatMap(x=>[x.by,x.target]))];const vals=ids.length?await r("MGET",...ids.map(id=>"user:"+id)):[];
    const people={};ids.forEach((id,i)=>{const v=vals[i]&&JSON.parse(vals[i]);people[id]=v?{name:v.name,suspended:!!v.suspended,ageCheck:!!v.ageCheck,ageVerified:!!v.ageVerifiedAt}:{name:"(cuenta borrada)",gone:true}});
    return {reports:list,people,reasons:REASONS};
  },
  async adminAction(b) {
    const u=await auth(b); if(!isAdmin(u)) fail(403,"Solo administradores");
    const op=String(b.op||""),id=String(b.target||""),rid=String(b.rid||"");
    if(op==="dismiss"){ await r("EVAL",`for _,raw in ipairs(redis.call('LRANGE',KEYS[1],0,-1)) do local ok,m=pcall(cjson.decode,raw) if ok and m.rid==ARGV[1] then redis.call('LREM',KEYS[1],1,raw) return 1 end end return 0`,1,"reports",rid); return {ok:true}; }
    if(!/^[a-f0-9]{24}$/.test(id)||id===b.id) fail(400,"Usuario inválido");
    if(op==="suspend"){ if(!await setUserFlags(id,x=>{x.suspended={at:Date.now(),why:"Suspendida por un administrador"}})) fail(404,"Esa cuenta ya no existe"); return {ok:true}; }
    if(op==="unsuspend"){ if(!await setUserFlags(id,x=>{delete x.suspended;delete x.ageCheck})) fail(404,"Esa cuenta ya no existe"); for(const k of Object.keys(REASONS)) await r("DEL","rep:"+id+":"+k); return {ok:true}; }
    if(op==="askAge"){ if(!await setUserFlags(id,x=>{x.ageCheck=Date.now();delete x.ageVerifiedAt})) fail(404,"Esa cuenta ya no existe"); return {ok:true}; }
    if(op==="delete"){ const t=JSON.parse(await r("GET","user:"+id)||"null"); if(!t) fail(404,"Esa cuenta ya no existe"); await deleteUserData(id,t,""); return {ok:true}; }
    fail(400,"Acción inválida");
  },

  async rotateFriendCode(b) {
    await auth(b); const code=hex(12);
    await r("EVAL",`local old=redis.call('GET',KEYS[1]); if old then redis.call('DEL','friendLookup:'..old) end; redis.call('SET',KEYS[1],ARGV[1]); redis.call('SET','friendLookup:'..ARGV[1],ARGV[2]); return 1`,1,"friendCode:"+b.id,code,b.id);return {code};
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
    return { id: b.id, token: await newSession(b.id,u.ph), name: u.name, email };
  },

  async deleteAccount(b) {
    const u=await auth(b);
    // Cuentas con mail confirman con contraseña; las cuentas viejas sin mail ya se validaron con su clave secreta en auth().
    if(u.email && !checkPw(b.password,u)) fail(403,"Contraseña incorrecta");
    await deleteUserData(b.id, u, b.token);
    return {ok:true};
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

  // Merge only explicit changes. Legacy clients sending full snapshots can add,
  // but cannot erase history or resurrect an explicitly deleted entry.
  async companions(b) {
    await auth(b);
    return await r("EVAL", `
      local seen, out, groups = {}, {}, {}
      for _, code in ipairs(redis.call('SMEMBERS', KEYS[1])) do
        if redis.call('SISMEMBER','gm:'..code,ARGV[1]) == 1 then
          local rawGroup=redis.call('GET','group:'..code)
          local members={}
          for _, id in ipairs(redis.call('SMEMBERS','gm:'..code)) do
            if id ~= ARGV[1] and redis.call('SISMEMBER','blocks:'..ARGV[1],id) == 0 then
              local raw=redis.call('GET','user:'..id)
              if raw then
                table.insert(members,id)
                if not seen[id] then
                  seen[id]=true
                  table.insert(out,{id=id,name=cjson.decode(raw).name,canReceive=redis.call('GET','shareOpt:'..id) ~= 'off'})
                end
              end
            end
          end
          if rawGroup and #members>0 then table.insert(groups,{code=code,name=cjson.decode(rawGroup).name,members=members}) end
        end
      end
      for _,id in ipairs(redis.call('SMEMBERS','friends:'..ARGV[1])) do
        if not seen[id] and id~=ARGV[1] and redis.call('SISMEMBER','blocks:'..ARGV[1],id)==0 then
          local raw=redis.call('GET','user:'..id)
          if raw then seen[id]=true; table.insert(out,{id=id,name=cjson.decode(raw).name,canReceive=redis.call('GET','shareOpt:'..id)~='off'}) end
        end
      end
      return '{"people":' ..(#out == 0 and '[]' or cjson.encode(out))..',"groups":'..(#groups == 0 and '[]' or cjson.encode(groups))..'}'
    `,1,'ug:'+b.id,b.id).then(raw=>JSON.parse(raw));
  },
  async sharePreference(b) {
    await auth(b);
    if(typeof b.enabled !== 'boolean') fail(400,'Preferencia inválida');
    await r('SET','shareOpt:'+b.id,b.enabled?'on':'off');
    return {enabled:b.enabled};
  },
  // Dedicated append-only credential; never exposes the login token to Shortcuts.
  async shortcutCreate(b) {
    const u=await auth(b);
    if(await overLimit('shortcut-create:'+b.id,10,60)) fail(429,'Demasiados intentos');
    const secret=hex(32), key=b.id+'.'+secret;
    await r('SET','shortcut:'+b.id,JSON.stringify({digest:hash(key),fingerprint:hash(u.ph||u.sh||'')}));
    return {key};
  },
  async shortcutRevoke(b) {
    await auth(b); await r('DEL','shortcut:'+b.id); return {ok:true};
  },
  async shortcutAdd(b) {
    const key=String(b.key||'');
    if(!/^[a-f0-9]{24}\.[a-f0-9]{64}$/.test(key)) fail(401,'Clave de atajo inválida');
    const id=key.split('.')[0], digest=hash(key);
    const [raw, userRaw]=await r('MGET','shortcut:'+id,'user:'+id);
    const cred=JSON.parse(raw||'null'), u=JSON.parse(userRaw||'null');
    if(!cred||!u||cred.digest!==digest||cred.fingerprint!==hash(u.ph||u.sh||'')||u.suspended||u.ageCheck) fail(401,'Atajo revocado o cuenta no disponible');
    if(await overLimit('shortcut-add:'+id,30,60)) fail(429,'Demasiados intentos');
    const drink=typeof b.drink==='string'?b.drink.normalize('NFC').trim():'';
    const ml=Number(b.ml), qty=Number(b.qty??1);
    if(!drink||drink.length>60||!Number.isInteger(ml)||ml<10||ml>5000||qty!==1) fail(400,'Trago o medida inválidos');
    let parts; try {parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:String(b.timezone||'UTC'),year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));} catch {fail(400,'Zona horaria inválida');}
    const entry={id:crypto.randomInt(10000000000000,99999999999999),date:parts.year+'-'+parts.month+'-'+parts.day,time:parts.hour+':'+parts.minute,drink,qty,ml,place:''};
    // Append atomically to the same history and aggregate used by normal sync.
    const result=await r('EVAL',`
      if redis.call('GET',KEYS[1])~=ARGV[1] or redis.call('GET',KEYS[2])~=ARGV[2] then return 'auth' end
      local list=cjson.decode(redis.call('GET',KEYS[3]) or '[]'); local e=cjson.decode(ARGV[3]); local summary={}
      local k=string.format('%.0f',e.id)
      if redis.call('SISMEMBER',KEYS[5],k)==1 then return 'collision' end
      for _,v in ipairs(list) do if string.format('%.0f',v.id)==k then return 'collision' end end
      table.insert(list,e)
      for _,v in ipairs(list) do local row={v.date,v.drink,v.qty}; if v.ml then table.insert(row,v.ml) end; table.insert(summary,row) end
      local a,b=cjson.encode(list),cjson.encode(summary)
      if #list>20000 or #a>3500000 or #b>3500000 then return 'limit' end
      redis.call('SET',KEYS[3],a); redis.call('SET',KEYS[4],b); return 'ok'
    `,5,'shortcut:'+id,'user:'+id,'mine:'+id,'entries:'+id,'deleted:'+id,raw,userRaw,JSON.stringify(entry));
    if(result==='auth') fail(401,'Atajo revocado o cuenta modificada');
    if(result!=='ok') fail(409,'No se pudo guardar el registro');
    return {ok:true,entry};
  },

  async sync(b) {
    await auth(b);
    if (!Array.isArray(b.entries)) fail(400, "Registros inválidos");
    const changes = fullEntries(b.entries);
    if (changes.length !== b.entries.length) fail(400, "Hay registros inválidos en el historial");
    const deletes = b.deleted === undefined ? [] : b.deleted;
    if (!Array.isArray(deletes) || deletes.length > 20000 || deletes.some(v => !Number.isSafeInteger(v) || v <= 0 || v >= 1e14)) fail(400, "Borrados inválidos");
    const photos = [], requests = {};
    for (let i=0;i<changes.length;i++) {
      const ids=b.entries[i].shareTargets;
      if(Array.isArray(ids)) requests[String(changes[i].id)]=[...new Set(ids.filter(id=>typeof id==='string'&&/^[a-f0-9]{24}$/.test(id)&&id!==b.id))].slice(0,20);
    }
    for (let i = 0; i < changes.length; i++) {
      const photo = b.entries[i].photo;
      if (photo !== undefined) {
        if (typeof photo !== "string" || photo.length > 90000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo)) fail(400, "Foto inválida");
        photos.push([String(changes[i].id), photo]);
      }
    }
    let removedBlobs = [];
    if (blob) {
      for (const p of photos) { await blobPut(photoPath(b.id, p[0]), p[1]); p[1] = BLOB_MARK + photoPath(b.id, p[0]); }
      if (deletes.length) { const vals = await r("HMGET", "photos:" + b.id, ...deletes.slice(0, 200).map(String)); removedBlobs = vals.filter(v => typeof v === "string" && v.startsWith(BLOB_MARK)).map(v => v.slice(BLOB_MARK.length)); }
    }
    // One Redis transaction: private history, private photos, public summaries and tombstones.
    const result = await r("EVAL", `
      local function idkey(x) return string.format('%.0f', tonumber(x)) end
      local old = cjson.decode(redis.call('GET', KEYS[1]) or '[]')
      local map = {}
      for _, e in ipairs(old) do map[idkey(e.id)] = e end
      local changes = cjson.decode(ARGV[1]); local deletes = cjson.decode(ARGV[2]); local photos = cjson.decode(ARGV[3])
      local requests=cjson.decode(ARGV[4]); local sender=ARGV[5]; local senderName=cjson.decode(redis.call('GET','user:'..sender)).name
      local peers={}; for _,code in ipairs(redis.call('SMEMBERS','ug:'..sender)) do
        if redis.call('SISMEMBER','gm:'..code,sender)==1 then for _,id in ipairs(redis.call('SMEMBERS','gm:'..code)) do peers[id]=true end end
      end
      for _,id in ipairs(redis.call('SMEMBERS','friends:'..sender)) do peers[id]=true end
      local recipientMaps, recipientWrites = {}, {}
      local function encodeMap(m)
        local list,summary={},{}
        for _,e in pairs(m) do table.insert(list,e); local row={e.date,e.drink,e.qty}; if e.ml then table.insert(row,e.ml) end; table.insert(summary,row) end
        local a=#list==0 and '[]' or cjson.encode(list); local b=#summary==0 and '[]' or cjson.encode(summary)
        if #list>20000 or #a>3500000 or #b>3500000 then return nil,nil end
        return a,b
      end
      local function recipientMap(id)
        if not recipientMaps[id] then local m={}; for _,e in ipairs(cjson.decode(redis.call('GET','mine:'..id) or '[]')) do m[idkey(e.id)]=e end; recipientMaps[id]=m end
        return recipientMaps[id]
      end
      local added = {}
      local removed = {}; for _, id in ipairs(deletes) do removed[idkey(id)] = true; map[idkey(id)] = nil end
      for _, e in ipairs(changes) do
        local k = idkey(e.id)
        if not removed[k] and redis.call('SISMEMBER', KEYS[3], k) == 0 then
          local prior=map[k]
          if prior and prior.hasPhoto then e.hasPhoto=true end
          if prior and prior.comment and not e.comment then e.comment=prior.comment end
          if prior and prior.customCompanions and not e.customCompanions then e.customCompanions=prior.customCompanions end
          local selected={}; local seen={}
          for _,id in ipairs(e.companionIds or {}) do
            local raw=peers[id] and redis.call('GET','user:'..id)
            if id~=sender and raw and not seen[id] then table.insert(selected,{id=id,name=cjson.decode(raw).name}); seen[id]=true end
          end
          e.companionIds=nil
          if #selected>0 then e.companions=selected end
          if prior and prior.sharedBy then
            e=prior
          elseif prior and prior.companions then
            e.companions=prior.companions; e.creditedTo=prior.creditedTo
          elseif requests[k] and #requests[k]>0 and redis.call('SISMEMBER','sharedSent:'..sender,k)==0 then
            local accepted={}
            for _,id in ipairs(requests[k]) do
              local raw=peers[id] and redis.call('GET','user:'..id)
              if id~=sender and raw and redis.call('GET','shareOpt:'..id)~='off' and redis.call('SISMEMBER','deleted:'..id,k)==0 and redis.call('SISMEMBER','blocks:'..id,sender)==0 then
                local m=recipientMap(id)
                if not m[k] then
                  local copy={id=e.id,date=e.date,time=e.time,drink=e.drink,qty=e.qty,place=e.place,ml=e.ml,sharedBy={id=sender,name=senderName}}
                  m[k]=copy
                  local a,b=encodeMap(m)
                  if a then table.insert(accepted,{id=id,name=cjson.decode(raw).name}); recipientWrites[id]=true else m[k]=nil end
                end
              end
            end
            if #accepted>0 then
              e.creditedTo={}
              for _,person in ipairs(accepted) do
                table.insert(e.creditedTo,person.id)
                if not seen[person.id] then table.insert(selected,person); seen[person.id]=true end
              end
              e.companions=selected
              for _,person in ipairs(accepted) do
                local copy=recipientMaps[person.id][k]; copy.companions={{id=sender,name=senderName}}
                for _,other in ipairs(accepted) do if other.id~=person.id then table.insert(copy.companions,other) end end
              end
            end
          end
          if not prior and not e.sharedBy and #added < 20 then table.insert(added, {e.date, e.drink, e.qty}) end
          map[k] = e
        end
      end
      for _, p in ipairs(photos) do if map[p[1]] then map[p[1]].hasPhoto = true end end
      local list, summary = {}, {}
      for _, e in pairs(map) do
        table.insert(list,e)
        local row = {e.date,e.drink,e.qty}; if e.ml then table.insert(row,e.ml) end
        table.insert(summary,row)
      end
      if #list > 20000 then return 'limit' end
      local privateJson = #list == 0 and '[]' or cjson.encode(list)
      local publicJson = #summary == 0 and '[]' or cjson.encode(summary)
      -- Check limits before writes; photo values are bounded individually.
      if #privateJson > 3500000 or #publicJson > 3500000 then return 'limit' end
      local encoded={}; for id,_ in pairs(recipientWrites) do local a,b=encodeMap(recipientMaps[id]); if not a then return 'limit' end; encoded[id]={a,b} end
      for id,v in pairs(encoded) do redis.call('SET','mine:'..id,v[1]); redis.call('SET','entries:'..id,v[2]) end
      for _,e in ipairs(changes) do local k=idkey(e.id); if map[k] and requests[k] and #requests[k]>0 then redis.call('SADD','sharedSent:'..sender,k) end end
      for k, _ in pairs(removed) do redis.call('SADD',KEYS[3],k); redis.call('HDEL',KEYS[4],k) end
      for _, p in ipairs(photos) do if map[p[1]] then redis.call('HSET',KEYS[4],p[1],p[2]) end end
      redis.call('SET',KEYS[1],privateJson); redis.call('SET',KEYS[2],publicJson)
      if #added == 0 then return 'ok' end
      return cjson.encode(added)
    `, 4, "mine:"+b.id, "entries:"+b.id, "deleted:"+b.id, "photos:"+b.id, JSON.stringify(changes), JSON.stringify(deletes), JSON.stringify(photos), JSON.stringify(requests), b.id);
    if (result !== "ok" && !String(result).startsWith("[")) fail(400, "El historial llegó al límite de almacenamiento del servidor. Tus cambios siguen en el dispositivo.");
    if (result !== "ok") await postDrinkActivity(b.id, JSON.parse(result)).catch(() => {});
    if (removedBlobs.length) await blob.del(removedBlobs).catch(() => {});
    return { ok: true };
  },

  async savePreferences(b) {
    await auth(b);if(!b.prefs||typeof b.prefs!=="object")fail(400,"Preferencias inválidas");
    const prefs=cleanPrefs(b.prefs);await r("SET","prefs:"+b.id,JSON.stringify(prefs));return {ok:true};
  },
  async syncChanges(b) { return actions.sync(b); },

  async me(b) {
    const u = await auth(b);
    const [raw, deleted] = await r("EVAL", `return {redis.call('GET', KEYS[1]) or '[]', redis.call('SMEMBERS', KEYS[2])}`, 2, "mine:"+b.id, "deleted:"+b.id);
    const prefRaw=await r("GET","prefs:"+b.id);
    return { schema: 2, prefs:prefRaw?JSON.parse(prefRaw):null, shareEnabled: (await r('GET','shareOpt:'+b.id)) !== 'off', name: u.name, entries: JSON.parse(raw), deleted: deleted.map(Number), ageCheck: !!u.ageCheck, suspended: !!u.suspended, isAdmin: isAdmin(u) };
  },

  async myPhotos(b) {
    await auth(b);
    if (!Array.isArray(b.ids) || b.ids.length > 10 || b.ids.some(v => !Number.isSafeInteger(v) || v <= 0 || v >= 1e14)) fail(400, "Fotos inválidas");
    if (!b.ids.length) return { photos: [] };
    const values = await r("HMGET", "photos:"+b.id, ...b.ids.map(String));
    const out = [];
    for (let i = 0; i < b.ids.length; i++) {
      let photo = values[i]; if (!photo) continue;
      if (photo.startsWith(BLOB_MARK)) { if (!blob) continue; photo = await blobText(photo.slice(BLOB_MARK.length)).catch(() => null); if (!photo) continue; }
      else if (blob) {
        // Pasa de a poco las fotos viejas de Redis a Blob para liberar espacio.
        try { const path = photoPath(b.id, b.ids[i]); await blobPut(path, photo); await r("HSET", "photos:"+b.id, String(b.ids[i]), BLOB_MARK + path); } catch {}
      }
      out.push({ id: b.ids[i], photo });
    }
    return { photos: out };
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
    await limitIp(b, "create", 20, 3600);
    const name = cleanName(b.name);
    if (!name) fail(400, "Poné un nombre para el grupo");
    // Un solo alta a la vez por persona, así pedidos simultáneos no pasan el máximo.
    if ((await r("SET", "creating:" + b.id, "1", "NX", "EX", 10)) !== "OK") fail(429, "Ya estás creando un grupo, esperá un segundo");
    try {
      if ((await r("SCARD", "ug:" + b.id)) >= MAX_GROUPS) fail(400, "Llegaste al máximo de grupos");
      let code;
      for (let i = 0; i < 8; i++) {
        code = newCode();
        if (await r("SET", "group:" + code, JSON.stringify({ name, owner: b.id, created: Date.now(), joinOrder: { [b.id]: 1 }, nextJoinOrder: 1 }), "NX")) break;
        code = null;
      }
      if (!code) fail(500, "No se pudo crear el grupo, probá de nuevo");
      await r("SADD", "gm:" + code, b.id);
      await r("SADD", "ug:" + b.id, code);
      return { code, name, isAdmin: true };
    } finally { await r("DEL", "creating:" + b.id); }
  },

  async joinGroup(b) {
    await auth(b);
    await limitIp(b, "join", 30, 3600);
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
        local g = cjson.decode(redis.call('GET', KEYS[1]))
        g.joinOrder = g.joinOrder or {}
        g.nextJoinOrder = (g.nextJoinOrder or 0) + 1
        g.joinOrder[ARGV[1]] = g.nextJoinOrder
        redis.call('SET', KEYS[1], cjson.encode(g))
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
        if g.owner == ARGV[1] then
          local best, bestRank = nil, nil
          for _, id in ipairs(redis.call('SMEMBERS', KEYS[2])) do
            if id ~= ARGV[1] then
              local rank = tonumber((g.joinOrder or {})[id]) or 0
              if not best or rank < bestRank or (rank == bestRank and id < best) then
                best, bestRank = id, rank
              end
            end
          end
          g.owner = best
          if g.admins then g.admins[best] = nil end
        end
        if g.joinOrder then g.joinOrder[ARGV[1]] = nil end
        if g.admins then g.admins[ARGV[1]] = nil end
        redis.call('SET', KEYS[1], cjson.encode(g))
        redis.call('SREM', KEYS[2], ARGV[1])
      end
      redis.call('SREM', KEYS[3], ARGV[2])
      return 'ok'
    `, 4, "group:"+code, "gm:"+code, "ug:"+b.id, "gb:"+code, b.id, code);
    if (result === "missing") fail(404, "No sos parte de este grupo");
    return { ok: true };
  },

  async renameGroup(b) {
    await auth(b);
    const code = String(b.code || ""), name = cleanName(b.name);
    if (!name) fail(400, "Poné un nombre para el grupo");
    const result = await r("EVAL", `
      local raw = redis.call('GET', KEYS[1])
      if not raw then return 'missing' end
      local g = cjson.decode(raw)
      if redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 0 or (g.owner ~= ARGV[1] and (g.admins or {})[ARGV[1]] ~= true) then return 'forbidden' end
      g.name = ARGV[2]
      redis.call('SET', KEYS[1], cjson.encode(g))
      return 'ok'
    `, 2, "group:"+code, "gm:"+code, b.id, name);
    if (result === "missing") fail(404, "El grupo ya no existe");
    if (result === "forbidden") fail(403, "Solo los administradores pueden cambiar el nombre");
    return { name };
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
        if g.joinOrder then g.joinOrder[ARGV[2]] = nil end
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

  async groupChat(b) {
    await auth(b); const code = await requireMember(b);
    const g = JSON.parse((await r("GET", "group:" + code)) || "null"); if (!g) fail(404, "El grupo ya no existe");
    return { messages: await chatList(code, b.id), canModerate: g.owner === b.id || (g.admins || {})[b.id] === true };
  },
  async sendGroupMessage(b) {
    await auth(b); const code = await requireMember(b);
    const text = cleanMsg(b.text); if (!text) fail(400, "Escribí un mensaje");
    if (await overLimit("msg:" + b.id, 20, 600)) fail(429, "Mandaste muchos mensajes seguidos. Esperá unos minutos.");
    await r("EVAL", `redis.call('LPUSH',KEYS[1],ARGV[1]); redis.call('LTRIM',KEYS[1],0,${CHAT_MAX - 1}); redis.call('EXPIRE',KEYS[1],${CHAT_TTL}); return 1`, 1, "gmsg:" + code, JSON.stringify({ id: hex(6), uid: b.id, text, at: Date.now() }));
    return { messages: await chatList(code, b.id) };
  },
  async deleteGroupMessage(b) {
    await auth(b); const code = await requireMember(b); const mid = String(b.mid || "");
    if (!/^[a-f0-9]{12}$/.test(mid)) fail(400, "Mensaje inválido");
    const res = await r("EVAL", `local g=cjson.decode(redis.call('GET',KEYS[2]) or '{}'); local mod=g.owner==ARGV[2] or (type(g.admins)=='table' and g.admins[ARGV[2]]==true)
      for _,raw in ipairs(redis.call('LRANGE',KEYS[1],0,-1)) do local ok,m=pcall(cjson.decode,raw)
        if ok and m.id==ARGV[1] then if m.uid~=ARGV[2] and not mod then return 'forbidden' end; redis.call('LREM',KEYS[1],1,raw); return 'ok' end end
      return 'ok'`, 2, "gmsg:" + code, "group:" + code, mid, b.id);
    if (res === "forbidden") fail(403, "Solo podés borrar tus mensajes");
    return { messages: await chatList(code, b.id) };
  },

  async group(b) {
    await auth(b);
    const code = String(b.code || "");
    if (!(await r("SISMEMBER", "gm:" + code, b.id))) fail(403, "No sos parte de este grupo");
    const g = JSON.parse((await r("GET", "group:" + code)) || "null");
    if (!g) fail(404, "El grupo ya no existe");
    const ids = (await r("SMEMBERS", "gm:" + code)) || [];
    const since = (new Date().getUTCFullYear() - 1) + "-01-01";
    const members = [];
    for (const id of ids) {
      const u = JSON.parse((await r("GET", "user:" + id)) || "null");
      if (!u) continue;
      // Solo desde el 1 de enero del año pasado: alcanza para semana, mes y año, y mantiene liviana la respuesta.
      const e = JSON.parse((await r("GET", "entries:" + id)) || "[]").filter(x => x[0] >= since);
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

// La app de iPhone (Capacitor) llama desde otro origen: solo esos orígenes pueden.
const APP_ORIGINS = ["capacitor://localhost", "ionic://localhost", "https://localhost"];
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const origin = req.headers.origin;
  if (APP_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Usá POST" });
  if (!URL_ || !TOKEN) return res.status(503).json({ error: "Falta conectar la base de datos (Upstash Redis) en Vercel" });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};
  if (typeof b !== "object" || Array.isArray(b)) b = {};
  const fwd = String(req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "").split(",")[0].trim();
  b.ip = hash(fwd || "local").slice(0, 16); // guardamos solo un hash corto, nunca la IP
  const fn = Object.prototype.hasOwnProperty.call(actions, b.action) ? actions[b.action] : null;
  if (!fn) return res.status(400).json({ error: "Acción desconocida" });
  try {
    res.status(200).json(await fn(b));
  } catch (e) {
    if (!e.status) console.error(b.action, e.message);
    res.status(e.status || 500).json(e.status ? (e.code ? { error: e.message, code: e.code } : { error: e.message }) : { error: "Error del servidor" });
  }
};
