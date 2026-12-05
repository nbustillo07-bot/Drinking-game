// Arma la carpeta www/ que Capacitor mete dentro de la app de iPhone.
// Uso: npm run build:www  (lo corre solo "npm run ios").
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), out = path.join(root, "www");
const FILES = ["index.html", "legal.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
fs.mkdirSync(out, { recursive: true });
for (const f of FILES) fs.copyFileSync(path.join(root, f), path.join(out, f));
console.log("www/ lista con", FILES.length, "archivos");
