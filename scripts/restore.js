// Restaura un backup descargado de Vercel Blob (backups/AAAA-MM-DD.json) en una base Upstash.
// Uso: KV_REST_API_URL=... KV_REST_API_TOKEN=... node scripts/restore.js backup.json
// Ojo: pisa las claves que estén en el backup. Probalo primero en una base vacía.
const fs = require("fs");
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
if (!URL_ || !TOKEN || !process.argv[2]) { console.error("Faltan variables o el archivo"); process.exit(1); }
const { data } = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const cmds = [];
for (const [k, { type, value }] of Object.entries(data)) {
  if (type === "string") cmds.push(["SET", k, value]);
  else if (type === "set" && value.length) cmds.push(["DEL", k], ["SADD", k, ...value]);
  else if (type === "hash" && value.length) cmds.push(["DEL", k], ["HSET", k, ...value]);
  else if (type === "list" && value.length) cmds.push(["DEL", k], ["RPUSH", k, ...value]);
}
(async () => {
  for (let i = 0; i < cmds.length; i += 100) {
    const res = await fetch(URL_ + "/pipeline", { method: "POST", headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" }, body: JSON.stringify(cmds.slice(i, i + 100)) });
    const out = await res.json(); const bad = out.find(x => x.error); if (bad) throw new Error(bad.error);
  }
  console.log("Restaurado:", Object.keys(data).length, "claves");
})().catch(e => { console.error(e.message); process.exit(1); });
