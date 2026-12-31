const $ = (id) => document.getElementById(id);
const bytes = (b64) => Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));

async function decrypt(payload, password) {
  const base = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password.trim().normalize('NFC')), 'PBKDF2', false, ['deriveKey'],
  );
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: bytes(payload.salt), iterations: payload.iterations },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt'],
  );
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(payload.iv) }, key, bytes(payload.data));
  return JSON.parse(new TextDecoder().decode(plain));
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function render({ title, quotes }) {
  document.title = title;
  $('title').textContent = title;
  const speakers = [...new Set(quotes.map((q) => q.by))].sort();
  $('list').replaceChildren(...quotes.map((q, i) => {
    const item = el('li', `house tone-${speakers.indexOf(q.by) % 2}`);
    const number = el('span', 'plate number', String(i + 1));
    number.setAttribute('aria-hidden', 'true');
    const sign = el('figure', 'plate sign');
    const quote = el('blockquote', 'quote', q.text);
    sign.append(quote);
    if (q.note) sign.append(el('p', 'note', q.note));
    sign.append(el('figcaption', 'by', q.by));
    item.append(number, sign);
    return item;
  }));
  $('gate').remove();
  $('wall').hidden = false;
  $('title').focus();
}

$('show').addEventListener('change', (e) => {
  $('password').type = e.target.checked ? 'text' : 'password';
});

$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const status = $('status');
  $('submit').disabled = true;
  status.textContent = 'Đang mở…';
  try {
    const res = await fetch('payload.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    render(await decrypt(await res.json(), $('password').value));
  } catch (err) {
    // AES-GCM báo OperationError khi khoá sai.
    status.textContent = err.name === 'OperationError'
      ? 'Sai mật khẩu. Nhập lại được ngay, không giới hạn số lần.'
      : 'Không tải được nội dung. Kiểm tra mạng rồi bấm Mở cửa lại.';
    $('submit').disabled = false;
    $('password').select();
  }
});
