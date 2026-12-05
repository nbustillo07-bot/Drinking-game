// Backup semanal de la base (Upstash Redis) a Vercel Blob privado.
// Lo dispara el cron de vercel.json. Necesita las variables CRON_SECRET y BLOB_READ_WRITE_TOKEN.
// Guarda los últimos 8 backups en backups/AAAA-MM-DD.json.
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const KEEP = 8;
// Claves temporales que no hace falta respaldar.
const SKIP = ["rl:", "session:", "tries:", "creating:", "reset:", "resetRate:", "resetGlobal", "gmsg:"];

async function pipeline(cmds) {
  const res = await fetch(URL_ + "/pipeline", {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
  });
  const out = await res.json();
  if (!Array.isArray(out)) throw new Error("Respuesta inesperada de Redis");
  return out.map(x => { if (x.error) throw new Error(x.error); return x.result; });
}

async function dump() {
  const keys = [];
  let cursor = "0";
  do {
    const [[next, batch]] = await pipeline([["SCAN", cursor, "COUNT", "1000"]]);
    cursor = String(next);
    for (const k of batch) if (!SKIP.some(p => k.startsWith(p))) keys.push(k);
  } while (cursor !== "0");
  const data = {};
  for (let i = 0; i < keys.length; i += 200) {
    const part = keys.slice(i, i + 200);
    const types = await pipeline(part.map(k => ["TYPE", k]));
    const reads = part.map((k, j) => types[j] === "string" ? ["GET", k] : types[j] === "set" ? ["SMEMBERS", k] : types[j] === "hash" ? ["HGETALL", k] : types[j] === "list" ? ["LRANGE", k, "0", "-1"] : ["TYPE", k]);
    const values = await pipeline(reads);
    part.forEach((k, j) => { data[k] = { type: types[j], value: values[j] }; });
  }
  return { createdAt: new Date().toISOString(), keys: keys.length, data };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== "Bearer " + secret) return res.status(401).json({ error: "No autorizado" });
  if (!URL_ || !TOKEN) return res.status(503).json({ error: "Falta la base de datos" });
  let blob;
  try { if (!process.env.BLOB_READ_WRITE_TOKEN) throw 0; blob = require("@vercel/blob"); }
  catch { return res.status(503).json({ error: "Falta conectar un Blob store privado al proyecto" }); }
  try {
    const backup = await dump();
    const name = "backups/" + backup.createdAt.slice(0, 10) + ".json";
    await blob.put(name, JSON.stringify(backup), { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
    // Borra los más viejos y deja los últimos KEEP.
    const list = await blob.list({ prefix: "backups/", limit: 1000 });
    const old = list.blobs.sort((a, b) => String(b.pathname).localeCompare(String(a.pathname))).slice(KEEP);
    if (old.length) await blob.del(old.map(x => x.url));
    res.status(200).json({ ok: true, file: name, keys: backup.keys });
  } catch (e) {
    console.error("Backup falló:", e.message);
    res.status(500).json({ error: "El backup falló" });
  }
};
