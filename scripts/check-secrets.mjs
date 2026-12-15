// Revisa que no se suban claves al repositorio. Uso: node scripts/check-secrets.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
const ROOTS = ['src', 'public', 'supabase', 'scripts', '.github', 'index.html', 'vite.config.js'];
const EXT = new Set(['.js', '.jsx', '.mjs', '.ts', '.sql', '.toml', '.yml', '.sh', '.html', '.css', '.json', '.webmanifest', '.txt', '.xml']);
const RULES = [
  ['Clave de Google', /AIza[0-9A-Za-z_-]{35}/],
  ['Clave de Stripe', /\b(sk|rk)_(live|test)_[0-9A-Za-z]{16,}/],
  ['Token de GitHub', /\bgh[pousr]_[0-9A-Za-z]{30,}/],
  ['Clave secreta de Supabase', /\bsb_secret_[0-9A-Za-z_-]{10,}/],
  ['Secreto de webhook de Stripe', /\bwhsec_[0-9A-Za-z]{16,}/],
  ['Clave de AWS', /\bAKIA[0-9A-Z]{16}\b/],
  ['Clave privada', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['Token JWT', /\beyJ[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{10,}/],
  ['Asignación sospechosa', /\b(api[_-]?key|secret|client[_-]?secret|access[_-]?token)\s*[:=]\s*['"][^'"\s]{12,}['"]/i],
];
const files = [];
const walk = (p) => { const st = statSync(p); if (st.isDirectory()) readdirSync(p).forEach((f) => walk(join(p, f))); else if (EXT.has(extname(p))) files.push(p); };
ROOTS.forEach((r) => { try { walk(r); } catch (_) { /* no existe */ } });
let hits = 0;
for (const f of files) readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
  for (const [name, re] of RULES) if (re.test(line)) { hits++; console.log(`✗ ${name}: ${f}:${i + 1}`); }
});
console.log(hits ? `\n${hits} posible(s) clave(s). Quítalas antes de publicar.` : `✓ Sin claves en ${files.length} archivos.`);
process.exit(hits ? 1 : 0);
