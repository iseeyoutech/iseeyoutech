/**
 * Shared utility helpers (formatting, French Montant en lettres, escaping, CSV, image resize)
 */
export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function fmtMoney(val, currency = 'DH', showDecimals = true) {
  const n = Number(val || 0);
  const fixed = showDecimals ? n.toFixed(2) : Math.round(n).toString();
  const [intPart, decPart] = fixed.split('.');
  const spaced = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${spaced}${decPart !== undefined ? ',' + decPart : ''}${currency ? ' ' + currency : ''}`;
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function marginPercent(buy, sell) {
  const b = Number(buy || 0);
  const s = Number(sell || 0);
  if (s <= 0) return 0;
  return ((s - b) / s) * 100;
}

export function whatsappLink(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits || digits.length < 8) return '#';
  return `https://wa.me/${digits}`;
}

export function calcDocTotals(items = [], discount = 0, tvaRate = 20) {
  const rawHt = items.reduce((sum, it) => sum + (Number(it.qty || 0) * Number(it.unitPrice || 0)), 0);
  const disc = Math.max(0, Number(discount || 0));
  const subtotalHt = Math.max(0, rawHt - disc);
  const tva = Number(tvaRate || 0);
  const tvaAmount = subtotalHt * (tva / 100);
  const totalTtc = subtotalHt + tvaAmount;
  return { rawHt, discount: disc, subtotalHt, tvaRate: tva, tvaAmount, totalTtc };
}

/**
 * Convert numeric amount to official French words for Moroccan invoices (Montant en lettres)
 * Example: 1250.50 -> "Mille deux cent cinquante dirhams et cinquante centimes"
 */
export function numberToFrenchWords(amount) {
  const n = Math.max(0, Number(amount || 0));
  const dirhams = Math.floor(n);
  const centimes = Math.round((n - dirhams) * 100);

  const units = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
    'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
  const tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

  function under100(x) {
    if (x < 20) return units[x];
    const t = Math.floor(x / 10);
    const u = x % 10;
    if (t === 7 || t === 9) {
      const rem = 10 + u;
      return `${tens[t]}${u === 1 && t === 7 ? '-et-' : '-'}${units[rem]}`;
    }
    if (t === 8) {
      return u === 0 ? 'quatre-vingts' : `quatre-vingt-${units[u]}`;
    }
    if (u === 0) return tens[t];
    if (u === 1) return `${tens[t]}-et-un`;
    return `${tens[t]}-${units[u]}`;
  }

  function under1000(x) {
    const h = Math.floor(x / 100);
    const r = x % 100;
    if (h === 0) return under100(r);
    if (h === 1) return r === 0 ? 'cent' : `cent ${under100(r)}`;
    return r === 0 ? `${units[h]} cents` : `${units[h]} cent ${under100(r)}`;
  }

  function convertInt(x) {
    if (x === 0) return 'zéro';
    const parts = [];
    const millions = Math.floor(x / 1_000_000);
    if (millions > 0) {
      parts.push(millions === 1 ? 'un million' : `${under1000(millions)} millions`);
    }
    const thousands = Math.floor((x % 1_000_000) / 1000);
    if (thousands > 0) {
      parts.push(thousands === 1 ? 'mille' : `${under1000(thousands).replace(/cents$/, 'cent').replace(/vingts$/, 'vingt')} mille`);
    }
    const rest = x % 1000;
    if (rest > 0) parts.push(under1000(rest));
    return parts.join(' ');
  }

  const dLabel = dirhams <= 1 ? 'dirham' : 'dirhams';
  let result = `${convertInt(dirhams)} ${dLabel}`;
  if (centimes > 0) {
    result += ` et ${convertInt(centimes)} ${centimes === 1 ? 'centime' : 'centimes'}`;
  }
  return result.charAt(0).toUpperCase() + result.slice(1);
}

export function toast(msg, type = 'info') {
  let wrap = document.getElementById('toast-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = msg;
  wrap.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

export function downloadFile(filename, content, mime = 'application/json;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Resize an uploaded image file to a clean lightweight Data URL (max 360px)
 */
export function compressImageFile(file, maxSize = 360) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const sc = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * sc));
        const h = Math.max(1, Math.round(img.height * sc));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function statusBadge(status, lang = 'fr') {
  const map = {
    brouillon:  { fr: 'Brouillon',  ar: 'مسودة',       cls: 'badge-slate' },
    envoye:     { fr: 'Envoyé',     ar: 'مُرسَل',       cls: 'badge-blue' },
    accepte:    { fr: 'Accepté',    ar: 'مقبول',       cls: 'badge-green' },
    refuse:     { fr: 'Refusé',     ar: 'مرفوض',       cls: 'badge-red' },
    en_attente: { fr: 'En attente', ar: 'في الانتظار', cls: 'badge-amber' },
    partielle:  { fr: 'Partielle',  ar: 'دفع جزئي',    cls: 'badge-blue' },
    payee:      { fr: 'Payée',      ar: 'مؤداة',       cls: 'badge-green' },
    en_retard:  { fr: 'En retard',  ar: 'متأخرة',      cls: 'badge-red' },
    livree:     { fr: 'Livrée',     ar: 'مُسلَّمة',     cls: 'badge-green' },
    planifie:   { fr: 'Planifié',   ar: 'مخطط',        cls: 'badge-slate' },
    en_cours:   { fr: 'En cours',   ar: 'قيد الإنجاز', cls: 'badge-orange' },
    termine:    { fr: 'Terminé',    ar: 'مكتمل',       cls: 'badge-green' },
    pause:      { fr: 'En pause',   ar: 'متوقف',       cls: 'badge-amber' },
    nouveau:    { fr: 'Nouveau',    ar: 'جديد',        cls: 'badge-orange' },
    contacte:   { fr: 'Contacté',   ar: 'تم التواصل',  cls: 'badge-blue' },
    converti:   { fr: 'Converti',   ar: 'تحوّل لزبون', cls: 'badge-green' },
    archive:    { fr: 'Archivé',    ar: 'مؤرشف',       cls: 'badge-slate' }
  };
  const info = map[status] || { fr: status, ar: status, cls: 'badge-slate' };
  return `<span class="badge ${info.cls}">${esc(info[lang] || info.fr)}</span>`;
}
