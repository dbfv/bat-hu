// Mã hoá quotes.json bằng mật khẩu trong .password, ghi ra docs/payload.json.
// Chạy: node tools/encrypt.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as c } from 'node:crypto';

const root = new URL('../', import.meta.url);
const ITERATIONS = 600_000;
const password = readFileSync(new URL('.password', root), 'utf8').trim().normalize('NFC');
if (password.length < 12) throw new Error('Mật khẩu cần ít nhất 12 ký tự: bản mã công khai nên có thể bị dò offline.');
const data = JSON.stringify(JSON.parse(readFileSync(new URL('quotes.json', root), 'utf8')));

const enc = new TextEncoder();
const salt = c.getRandomValues(new Uint8Array(16));
const iv = c.getRandomValues(new Uint8Array(12));
const base = await c.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await c.subtle.deriveKey(
  { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
  base, { name: 'AES-GCM', length: 256 }, false, ['encrypt'],
);
const ct = await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(data));
const b64 = (b) => Buffer.from(b).toString('base64');
writeFileSync(
  new URL('docs/payload.json', root),
  JSON.stringify({ iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(ct) }) + '\n',
);
console.log('Đã ghi docs/payload.json');
