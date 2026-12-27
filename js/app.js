/**
 * I SEE YOU TECH — Main SPA Application Controller (ES Module)
 * Security: Admin back-office is strictly gated behind Supabase Email+Password Auth.
 */
import { CATEGORIES, SUBTYPES } from './config.js';
import { store } from './store.js';
import { esc, fmtMoney, todayISO, calcDocTotals, numberToFrenchWords, toast, downloadFile, compressImageFile } from './utils.js';
import { renderPublicPortal } from './views-public.js';
import { renderAdminShell } from './views-admin.js';
import { printCommercialDoc, printTarifSheet, printInvestorDossier } from './print-engine.js';
import {
  getSessionUser,
  subscribeAuthChange,
  saveSupabaseCreds,
  signInSupabase,
  signOutSupabase,
  isSupabaseConfigured
} from './supabase-client.js';

const startInAdmin = location.pathname.endsWith('/admin') || location.hash === '#admin';

const ui = {
  view: startInAdmin ? 'admin' : 'public',
  adminTab: 'dashboard',
  pubCategory: 'cameras',
  pubSubType: 'all',
  pubGroupBy: 'subType',
  pubSortBy: 'custom',
  pubSearch: '',
  pubMenuOpen: false,
  tarifCat: 'cameras',
  tarifSubType: 'all',
  tarifGroupBy: 'subType',
  tarifSortBy: 'custom',
  tarifSearch: '',
  sidebarOpen: false,
  supabaseUser: null,
  authChecking: isSupabaseConfigured(),
  authSubmitting: false,
  authError: '',
  authLastEmail: ''
};

const appEl = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');

function applyDirection() {
  const isAr = store.state.settings.lang === 'ar';
  document.documentElement.lang = isAr ? 'ar' : 'fr';
  document.documentElement.dir = isAr ? 'rtl' : 'ltr';
}

function render() {
  applyDirection();
  const focusId = document.activeElement?.id;
  const selStart = document.activeElement?.selectionStart;

  appEl.innerHTML = ui.view === 'admin'
    ? renderAdminShell(store.state, ui)
    : renderPublicPortal(store.state, ui);

  if (focusId) {
    const el = document.getElementById(focusId);
    if (el) {
      el.focus();
      try { if (typeof selStart === 'number') el.setSelectionRange(selStart, selStart); } catch {}
    }
  }
}

store.subscribe(() => render());

function translateAuthError(err) {
  const msg = String(err?.message || '').toLowerCase();
  const isAr = store.state.settings.lang === 'ar';
  if (msg.includes('invalid login credentials')) {
    return isAr ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' : 'Email ou mot de passe incorrect.';
  }
  if (msg.includes('email not confirmed')) {
    return isAr ? 'يرجى تأكيد البريد الإلكتروني في Supabase أولاً.' : 'Email non confirmé dans Supabase.';
  }
  if (msg.includes('too many requests') || msg.includes('rate limit')) {
    return isAr ? 'محاولات كثيرة جداً، انتظر قليلاً ثم أعد المحاولة.' : 'Trop de tentatives. Réessayez dans un instant.';
  }
  if (msg.includes('failed to fetch') || msg.includes('network')) {
    return isAr ? 'تعذر الاتصال بخادم Supabase. تحقق من الإنترنت.' : 'Impossible de joindre Supabase. Vérifiez la connexion.';
  }
  return err?.message || (isAr ? 'حدث خطأ أثناء تسجيل الدخول.' : 'Erreur de connexion.');
}

function requireAuth() {
  if (!ui.supabaseUser) {
    ui.view = 'admin';
    ui.authError = store.state.settings.lang === 'ar'
      ? 'يرجى تسجيل الدخول أولاً للوصول إلى لوحة الإدارة.'
      : 'Veuillez vous connecter pour accéder à l’administration.';
    render();
    return false;
  }
  return true;
}

// Initial cloud boot (public catalog + verified auth session)
(async () => {
  store.loadPublicCloud();

  if (!isSupabaseConfigured()) {
    ui.authChecking = false;
    render();
    return;
  }

  try {
    const user = await getSessionUser();
    ui.supabaseUser = user;
    if (user) {
      store.setAuthenticated(true);
      try { await store.syncPull(); } catch (e) { console.warn('Initial pull warning:', e.message); }
    } else {
      store.clearPrivateData();
    }
  } catch (e) {
    console.warn('Auth check warning:', e.message);
    ui.supabaseUser = null;
    store.clearPrivateData();
  } finally {
    ui.authChecking = false;
    render();
  }

  try {
    await subscribeAuthChange(async (user, event) => {
      if (event === 'SIGNED_OUT' || !user) {
        ui.supabaseUser = null;
        store.clearPrivateData();
        render();
      } else if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN') {
        ui.supabaseUser = user;
        store.setAuthenticated(true);
        render();
      }
    });
  } catch (e) {
    console.warn('Auth listener warning:', e.message);
  }
})();

/* =========================================================================
   MODAL HELPER
   ========================================================================= */
function openModal(title, bodyHtml, footHtml = '', large = false) {
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal ${large ? 'modal-lg' : ''}">
        <div class="modal-head">
          <h3>${esc(title)}</h3>
          <button class="btn btn-ghost btn-sm" id="modal-close-btn">✕</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footHtml ? `<div class="modal-foot">${footHtml}</div>` : ''}
      </div>
    </div>`;
  document.getElementById('modal-close-btn').onclick = closeModal;
  document.getElementById('modal-backdrop').addEventListener('click', e => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });
}

function closeModal() {
  modalRoot.innerHTML = '';
}

/* =========================================================================
   PRODUCT MODAL (Add / Edit TARIF item + photo upload)
   ========================================================================= */
function openProductModal(prod = null) {
  if (!requireAuth()) return;
  const isEdit = Boolean(prod);
  const defaultCat = ui.tarifCat !== 'all' ? ui.tarifCat : 'cameras';
  const p = prod || { ref: '', brand: '', category: defaultCat, subType: ui.tarifSubType !== 'all' ? ui.tarifSubType : '', sortOrder: 99, designation: '', specs: '', unit: 'u', buyPrice: 0, sellPrice: 0, marketMin: 0, marketMax: 0, stock: 5, minStock: 2, image: '' };
  let tempImage = p.image || '';
  const buildSubtypeOpts = (catId, sel) => SUBTYPES.filter(s => s.cat === catId).map(s => `<option value="${s.id}" ${sel === s.id ? 'selected' : ''}>${s.icon} ${esc(s.labelAr)} — ${esc(s.labelFr)}</option>`).join('');

  openModal(
    isEdit ? `Modifier ${p.ref}` : 'Nouveau Produit — Tarif',
    `<form id="product-form" class="form-grid">
      <div class="field"><label>Référence *</label><input class="input" name="ref" required value="${esc(p.ref)}" placeholder="EX: DS-2CE16D0T"/></div>
      <div class="field"><label>Catégorie *</label>
        <select class="select" name="category" id="prd-cat-sel">
          ${CATEGORIES.map(c => `<option value="${c.id}" ${p.category === c.id ? 'selected' : ''}>${c.icon} ${esc(c.labelFr)}</option>`).join('')}
        </select>
      </div>
      <div class="field col-span-2"><label>Type / Sous-catégorie (Solaire 4G, Wi-Fi, IP PoE...)</label>
        <select class="select" name="subType" id="prd-sub-sel">
          <option value="">— Autre —</option>
          ${buildSubtypeOpts(p.category, p.subType)}
        </select>
      </div>
      <div class="field col-span-2"><label>Désignation *</label><input class="input" name="designation" required value="${esc(p.designation)}" placeholder="Caméra Bullet Hikvision 2MP"/></div>
      <div class="field"><label>Marque</label><input class="input" name="brand" value="${esc(p.brand)}" placeholder="Hikvision, Dahua, TP-Link..."/></div>
      <div class="field"><label>Ordre d'affichage (1, 2, 3...)</label><input class="input" type="number" inputmode="numeric" name="sortOrder" value="${p.sortOrder ?? 99}"/></div>
      <div class="field col-span-2"><label>Spécifications courtes</label><input class="input" name="specs" value="${esc(p.specs)}" placeholder="Full HD • IR 20m • IP67"/></div>
      <div class="field"><label>Prix d'Achat (DH)</label><input class="input" type="number" step="0.01" inputmode="decimal" name="buyPrice" value="${p.buyPrice}"/></div>
      <div class="field"><label>Prix de Vente TTC (DH) *</label><input class="input" type="number" step="0.01" inputmode="decimal" name="sellPrice" required value="${p.sellPrice}"/></div>
      <div class="field"><label>Marché Min (DH)</label><input class="input" type="number" step="1" inputmode="numeric" name="marketMin" value="${p.marketMin || 0}"/></div>
      <div class="field"><label>Marché Max (DH)</label><input class="input" type="number" step="1" inputmode="numeric" name="marketMax" value="${p.marketMax || 0}"/></div>
      <div class="field"><label>Stock actuel</label><input class="input" type="number" inputmode="numeric" name="stock" value="${p.stock}"/></div>
      <div class="field"><label>Seuil alerte stock</label><input class="input" type="number" inputmode="numeric" name="minStock" value="${p.minStock ?? 2}"/></div>
      <input type="hidden" name="unit" value="${esc(p.unit || 'u')}"/>
      <div class="field col-span-full">
        <label>Image produit (URL ou téléverser un fichier)</label>
        <div class="flex gap-3 items-center flex-wrap">
          <img id="prd-img-preview" src="${esc(tempImage)}" alt="" style="width:64px;height:64px;object-fit:contain;border:1px solid var(--border);border-radius:8px;padding:4px;background:#FFF;${tempImage ? '' : 'display:none;'}"/>
          <input class="input" name="image" id="prd-img-url" value="${esc(tempImage)}" placeholder="assets/products/... ou https://..." style="flex:1;min-width:180px;"/>
          <label class="btn btn-outline btn-sm" style="cursor:pointer;">
            📷 Choisir une photo
            <input type="file" id="prd-img-file" accept="image/*" class="hidden"/>
          </label>
        </div>
      </div>
      <div class="col-span-full" id="prd-margin-preview" style="font-size:13px;padding:8px 12px;background:#F8FAFC;border-radius:8px;border:1px solid var(--border);"></div>
    </form>`,
    `<button class="btn btn-outline" id="mdl-cancel">Annuler</button>
     <button class="btn btn-primary" id="mdl-save-product">💾 Enregistrer</button>`
  );

  const form = document.getElementById('product-form');
  const catSel = document.getElementById('prd-cat-sel');
  const subSel = document.getElementById('prd-sub-sel');
  if (catSel && subSel) {
    catSel.addEventListener('change', () => {
      subSel.innerHTML = `<option value="">— Autre —</option>${buildSubtypeOpts(catSel.value, '')}`;
    });
  }
  const updateMargin = () => {
    const b = Number(form.buyPrice.value || 0);
    const s = Number(form.sellPrice.value || 0);
    const prof = s - b;
    const pct = s > 0 ? (prof / s) * 100 : 0;
    document.getElementById('prd-margin-preview').innerHTML =
      `Marge estimée : <strong style="color:${prof >= 0 ? '#059669' : '#DC2626'};">${fmtMoney(prof)}</strong> (<strong>${pct.toFixed(1)}%</strong> du prix de vente)`;
  };
  form.buyPrice.addEventListener('input', updateMargin);
  form.sellPrice.addEventListener('input', updateMargin);
  updateMargin();

  document.getElementById('prd-img-file').addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      tempImage = await compressImageFile(file, 360);
      document.getElementById('prd-img-url').value = tempImage;
      const pv = document.getElementById('prd-img-preview');
      pv.src = tempImage; pv.style.display = 'block';
    } catch { toast('Impossible de lire cette image.', 'error'); }
  });
  document.getElementById('prd-img-url').addEventListener('input', e => {
    const pv = document.getElementById('prd-img-preview');
    pv.src = e.target.value; pv.style.display = e.target.value ? 'block' : 'none';
  });

  document.getElementById('mdl-cancel').onclick = closeModal;
  document.getElementById('mdl-save-product').onclick = () => {
    if (!form.reportValidity()) return;
    store.saveProduct({
      id: prod?.id,
      ref: form.ref.value,
      category: form.category.value,
      subType: form.subType.value,
      sortOrder: Number(form.sortOrder.value || 0),
      designation: form.designation.value,
      brand: form.brand.value,
      unit: form.unit.value,
      specs: form.specs.value,
      buyPrice: form.buyPrice.value,
      sellPrice: form.sellPrice.value,
      marketMin: Number(form.marketMin.value || 0),
      marketMax: Number(form.marketMax.value || 0),
      stock: form.stock.value,
      minStock: form.minStock.value,
      image: form.image.value
    });
    toast(isEdit ? 'Produit mis à jour ✅' : 'Produit ajouté au Tarif ✅', 'success');
    closeModal();
  };
}

function openBulkPriceModal() {
  if (!requireAuth()) return;
  openModal(
    'Ajuster les prix par pourcentage (%)',
    `<form id="bulk-form" class="flex" style="flex-direction:column;gap:14px;">
      <div class="field"><label>Catégorie concernée</label>
        <select class="select" name="category">
          <option value="all">Toutes les catégories (${store.state.products.length} produits)</option>
          ${CATEGORIES.map(c => `<option value="${c.id}" ${ui.tarifCat === c.id ? 'selected' : ''}>${esc(c.labelFr)}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Variation en % (ex: 5 pour +5%, -10 pour -10%)</label>
        <input class="input" type="number" step="0.5" inputmode="decimal" name="percent" value="5" required/>
      </div>
    </form>`,
    `<button class="btn btn-outline" id="mdl-cancel">Annuler</button>
     <button class="btn btn-primary" id="mdl-bulk-apply">Appliquer</button>`
  );
  document.getElementById('mdl-cancel').onclick = closeModal;
  document.getElementById('mdl-bulk-apply').onclick = () => {
    const f = document.getElementById('bulk-form');
    const pct = Number(f.percent.value);
    if (!pct) return toast('Entrez un pourcentage non nul.', 'error');
    const n = store.bulkAdjustPrices(f.category.value, pct);
    toast(`${n} produits ajustés (${pct > 0 ? '+' : ''}${pct}%) ✅`, 'success');
    closeModal();
  };
}

/* =========================================================================
   DOCUMENT BUILDER MODAL (Devis / Facture / BL / Intervention)
   ========================================================================= */
function openDocModal(docType = 'devis', existing = null, prefill = null) {
  if (!requireAuth()) return;
  const settings = store.state.settings;
  const clients = store.state.clients;
  const products = store.state.products;
  const isEdit = Boolean(existing);
  const items = existing ? existing.items.map(x => ({ ...x })) : (prefill?.items || []);
  const doc = existing || {
    docType,
    docNumber: store.nextDocNumber(docType),
    clientId: prefill?.clientId || (clients[0]?.id || ''),
    issueDate: todayISO(),
    validityDays: 30,
    discount: 0,
    tvaRate: settings.defaultTva ?? 20,
    paidAmount: 0,
    paymentMethod: 'Espèces / Virement',
    notes: prefill?.notes || settings.warrantyNote
  };

  const titleMap = { devis: 'Devis', facture: 'Facture', bl: 'Bon de Livraison', intervention: "Fiche d'Intervention" };
  openModal(
    `${isEdit ? 'Modifier' : 'Nouveau'} ${titleMap[doc.docType] || 'Document'} — ${doc.docNumber}`,
    `<form id="doc-form">
      <div class="form-grid-3 mb-3">
        <div class="field"><label>N° Document</label><input class="input" name="docNumber" value="${esc(doc.docNumber)}" required/></div>
        <div class="field"><label>Date</label><input class="input" type="date" name="issueDate" value="${esc(doc.issueDate)}" required/></div>
        <div class="field"><label>Client</label>
          <select class="select" name="clientId">
            <option value="">— Client Comptoir —</option>
            ${clients.map(c => `<option value="${c.id}" ${doc.clientId === c.id ? 'selected' : ''}>${esc(c.name)} (${esc(c.city)})</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="card" style="padding:12px;background:#F8FAFC;margin-bottom:12px;">
        <div class="flex gap-2 flex-wrap items-center">
          <select class="select" id="pick-product" style="flex:1;min-width:200px;">
            <option value="">+ Choisir un article du Tarif...</option>
            ${CATEGORIES.map(c => `
              <optgroup label="${esc(c.labelFr)}">
                ${products.filter(p => p.category === c.id).map(p => `<option value="${p.id}">${esc(p.ref)} — ${esc(p.designation)} (${p.sellPrice} DH)</option>`).join('')}
              </optgroup>`).join('')}
          </select>
          <button type="button" class="btn btn-dark btn-sm" id="add-picked-btn">+ Ajouter</button>
          <button type="button" class="btn btn-outline btn-sm" id="add-mo-btn">+ Main d'œuvre</button>
        </div>
      </div>

      <div class="table-wrap">
        <table class="doc-lines-table">
          <thead><tr><th style="width:16%;">Réf.</th><th>Désignation</th><th style="width:11%;">Qté</th><th style="width:17%;">P.U. HT</th><th style="width:14%;" class="tr">Total HT</th><th style="width:42px;"></th></tr></thead>
          <tbody id="doc-lines-body"></tbody>
        </table>
      </div>

      <div class="form-grid mt-4" style="align-items:start;">
        <div>
          <div class="field"><label>Notes / Conditions</label><textarea class="textarea" name="notes">${esc(doc.notes || '')}</textarea></div>
          <div class="form-grid mt-2">
            <div class="field"><label>Mode de paiement</label><input class="input" name="paymentMethod" value="${esc(doc.paymentMethod || 'Espèces / Virement')}"/></div>
            ${doc.docType === 'devis'
              ? `<div class="field"><label>Validité (jours)</label><input class="input" type="number" name="validityDays" value="${doc.validityDays || 30}"/></div>`
              : doc.docType === 'facture'
              ? `<div class="field"><label>Avance / Payé (DH)</label><input class="input" type="number" step="0.01" inputmode="decimal" name="paidAmount" value="${doc.paidAmount || 0}"/></div>`
              : `<div></div>`}
          </div>
        </div>
        <div class="card" style="padding:14px;">
          <div class="form-grid mb-3">
            <div class="field"><label>Remise HT (DH)</label><input class="input" type="number" step="0.01" inputmode="decimal" name="discount" value="${doc.discount || 0}"/></div>
            <div class="field"><label>TVA (%)</label>
              <select class="select" name="tvaRate">
                <option value="20" ${Number(doc.tvaRate) === 20 ? 'selected' : ''}>20% (Standard Maroc)</option>
                <option value="14" ${Number(doc.tvaRate) === 14 ? 'selected' : ''}>14%</option>
                <option value="10" ${Number(doc.tvaRate) === 10 ? 'selected' : ''}>10%</option>
                <option value="0" ${Number(doc.tvaRate) === 0 ? 'selected' : ''}>0% (Exonéré)</option>
              </select>
            </div>
          </div>
          <div id="doc-totals-preview" style="font-size:13.5px;line-height:1.7;"></div>
        </div>
      </div>
    </form>`,
    `<button class="btn btn-outline" id="mdl-cancel">Annuler</button>
     <button class="btn btn-dark" id="mdl-save-print">💾 PDF</button>
     <button class="btn btn-primary" id="mdl-save-doc">💾 Enregistrer</button>`,
    true
  );

  const form = document.getElementById('doc-form');
  const tbody = document.getElementById('doc-lines-body');

  function refreshTotals() {
    const t = calcDocTotals(items, form.discount.value, form.tvaRate.value);
    document.getElementById('doc-totals-preview').innerHTML = `
      <div class="flex justify-between"><span>Total HT</span><strong>${fmtMoney(t.subtotalHt)}</strong></div>
      <div class="flex justify-between"><span>TVA (${t.tvaRate}%)</span><strong>${fmtMoney(t.tvaAmount)}</strong></div>
      <div class="flex justify-between" style="font-size:17px;color:var(--brand);border-top:1px solid var(--border);padding-top:6px;margin-top:6px;">
        <strong>TOTAL TTC</strong><strong>${fmtMoney(t.totalTtc)}</strong>
      </div>
      <div class="muted" style="font-size:11px;margin-top:6px;font-style:italic;">${esc(numberToFrenchWords(t.totalTtc))} TTC.</div>`;
  }

  function renderLines() {
    tbody.innerHTML = items.map((it, idx) => `
      <tr>
        <td><input class="input" data-lidx="${idx}" data-lfield="ref" value="${esc(it.ref)}"/></td>
        <td><input class="input" data-lidx="${idx}" data-lfield="designation" value="${esc(it.designation)}"/></td>
        <td><input class="input" type="number" step="1" min="0" inputmode="numeric" data-lidx="${idx}" data-lfield="qty" value="${it.qty}"/></td>
        <td><input class="input" type="number" step="0.01" inputmode="decimal" data-lidx="${idx}" data-lfield="unitPrice" value="${it.unitPrice}"/></td>
        <td class="tr"><strong>${fmtMoney(Number(it.qty) * Number(it.unitPrice), '', false)}</strong></td>
        <td class="tc"><button type="button" class="btn btn-danger btn-sm" data-ldel="${idx}">✕</button></td>
      </tr>`).join('') || `<tr><td colspan="6" class="tc muted" style="padding:18px;">Ajoutez au moins une ligne ci-dessus</td></tr>`;

    tbody.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', () => {
        const i = Number(inp.dataset.lidx);
        const f = inp.dataset.lfield;
        items[i][f] = (f === 'qty' || f === 'unitPrice') ? Number(inp.value || 0) : inp.value;
        const rowTotal = inp.closest('tr').querySelector('td:nth-child(5) strong');
        if (rowTotal) rowTotal.textContent = fmtMoney(Number(items[i].qty) * Number(items[i].unitPrice), '', false);
        refreshTotals();
      });
    });
    tbody.querySelectorAll('[data-ldel]').forEach(btn => {
      btn.addEventListener('click', () => {
        items.splice(Number(btn.dataset.ldel), 1);
        renderLines();
      });
    });
    refreshTotals();
  }

  document.getElementById('add-picked-btn').onclick = () => {
    const pid = document.getElementById('pick-product').value;
    if (!pid) return;
    const p = products.find(x => x.id === pid);
    if (!p) return;
    items.push({ productId: p.id, ref: p.ref, designation: p.designation, unit: p.unit || 'u', qty: 1, unitPrice: p.sellPrice, image: p.image });
    renderLines();
  };
  document.getElementById('add-mo-btn').onclick = () => {
    items.push({ productId: '', ref: 'MAIN-OEUVRE', designation: 'Installation, câblage & configuration mobile', unit: 'forfait', qty: 1, unitPrice: 1200, image: '' });
    renderLines();
  };
  form.discount.addEventListener('input', refreshTotals);
  form.tvaRate.addEventListener('change', refreshTotals);

  const save = (andPrint) => {
    if (!items.length) return toast('Ajoutez au moins un article.', 'error');
    const paidVal = form.paidAmount ? Number(form.paidAmount.value || 0) : 0;
    const totals = calcDocTotals(items, form.discount.value, form.tvaRate.value);
    let nextStatus = existing?.status;
    if (doc.docType === 'facture') {
      if (paidVal >= totals.totalTtc && totals.totalTtc > 0) nextStatus = 'payee';
      else if (paidVal > 0) nextStatus = 'partielle';
      else nextStatus = existing?.status === 'en_retard' ? 'en_retard' : 'en_attente';
    }
    const saved = store.saveDocument({
      id: existing?.id,
      docType: doc.docType,
      docNumber: form.docNumber.value,
      clientId: form.clientId.value || null,
      issueDate: form.issueDate.value,
      validityDays: form.validityDays ? Number(form.validityDays.value || 30) : 30,
      status: nextStatus,
      items,
      discount: Number(form.discount.value || 0),
      tvaRate: Number(form.tvaRate.value),
      paidAmount: paidVal,
      paymentMethod: form.paymentMethod.value,
      notes: form.notes.value
    });
    closeModal();
    toast(`${saved.docNumber} enregistré ✅`, 'success');
    if (andPrint) printCommercialDoc(saved, store.state.settings);
  };

  document.getElementById('mdl-cancel').onclick = closeModal;
  document.getElementById('mdl-save-doc').onclick = () => save(false);
  document.getElementById('mdl-save-print').onclick = () => save(true);
  renderLines();
}

/* =========================================================================
   CLIENT / PROJECT / EXPENSE MODALS
   ========================================================================= */
function openClientModal(cli = null) {
  if (!requireAuth()) return;
  const c = cli || { type: 'entreprise', name: '', phone: '', email: '', city: 'Agadir', address: '', ice: '', notes: '' };
  openModal(
    cli ? 'Modifier Client' : 'Nouveau Client / Fournisseur',
    `<form id="cli-form" class="form-grid">
      <div class="field col-span-2"><label>Nom / Raison sociale *</label><input class="input" name="name" required value="${esc(c.name)}"/></div>
      <div class="field"><label>Type</label>
        <select class="select" name="type">
          ${['particulier','entreprise','ferme','fournisseur'].map(t => `<option value="${t}" ${c.type === t ? 'selected' : ''}>${t}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Téléphone / WhatsApp</label><input class="input" dir="ltr" type="tel" name="phone" value="${esc(c.phone)}"/></div>
      <div class="field"><label>Ville</label><input class="input" name="city" value="${esc(c.city)}"/></div>
      <div class="field"><label>Email</label><input class="input" type="email" name="email" value="${esc(c.email)}"/></div>
      <div class="field"><label>ICE (si société)</label><input class="input" name="ice" value="${esc(c.ice)}"/></div>
      <div class="field"><label>Adresse</label><input class="input" name="address" value="${esc(c.address)}"/></div>
      <div class="field col-span-full"><label>Notes</label><textarea class="textarea" name="notes">${esc(c.notes)}</textarea></div>
    </form>`,
    `<button class="btn btn-outline" id="mdl-cancel">Annuler</button><button class="btn btn-primary" id="mdl-save">💾 Enregistrer</button>`
  );
  document.getElementById('mdl-cancel').onclick = closeModal;
  document.getElementById('mdl-save').onclick = () => {
    const f = document.getElementById('cli-form');
    if (!f.reportValidity()) return;
    store.saveClient({ id: cli?.id, type: f.type.value, name: f.name.value, phone: f.phone.value, email: f.email.value, city: f.city.value, address: f.address.value, ice: f.ice.value, notes: f.notes.value });
    toast('Client enregistré ✅', 'success');
    closeModal();
  };
}

function openProjectModal(prj = null) {
  if (!requireAuth()) return;
  const p = prj || { title: '', clientId: store.state.clients[0]?.id || '', city: 'Agadir', category: 'cameras', status: 'planifie', budget: 0, progress: 0, technician: store.state.settings.managerName, notes: '' };
  openModal(
    prj ? 'Modifier Chantier' : 'Nouveau Chantier / Projet',
    `<form id="prj-form" class="form-grid">
      <div class="field col-span-2"><label>Titre du projet *</label><input class="input" name="title" required value="${esc(p.title)}"/></div>
      <div class="field"><label>Client</label>
        <select class="select" name="clientId">
          <option value="">— Sélectionner —</option>
          ${store.state.clients.map(c => `<option value="${c.id}" ${p.clientId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Ville</label><input class="input" name="city" value="${esc(p.city)}"/></div>
      <div class="field"><label>Statut</label>
        <select class="select" name="status">
          ${[['planifie','Planifié'],['en_cours','En cours'],['termine','Terminé'],['pause','En pause']].map(([v, l]) => `<option value="${v}" ${p.status === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
      </div>
      <div class="field"><label>Budget TTC (DH)</label><input class="input" type="number" inputmode="decimal" name="budget" value="${p.budget}"/></div>
      <div class="field"><label>Avancement (%)</label><input class="input" type="number" min="0" max="100" inputmode="numeric" name="progress" value="${p.progress}"/></div>
      <div class="field"><label>Responsable / Technicien</label><input class="input" name="technician" value="${esc(p.technician)}"/></div>
      <div class="field col-span-full"><label>Notes</label><textarea class="textarea" name="notes">${esc(p.notes)}</textarea></div>
    </form>`,
    `<button class="btn btn-outline" id="mdl-cancel">Annuler</button><button class="btn btn-primary" id="mdl-save">💾 Enregistrer</button>`
  );
  document.getElementById('mdl-cancel').onclick = closeModal;
  document.getElementById('mdl-save').onclick = () => {
    const f = document.getElementById('prj-form');
    if (!f.reportValidity()) return;
    store.saveProject({ id: prj?.id, title: f.title.value, clientId: f.clientId.value, city: f.city.value, status: f.status.value, budget: f.budget.value, progress: f.progress.value, technician: f.technician.value, notes: f.notes.value });
    toast('Chantier enregistré ✅', 'success');
    closeModal();
  };
}

function openExpenseModal() {
  if (!requireAuth()) return;
  openModal(
    'Nouvelle Dépense / Sortie Caisse',
    `<form id="exp-form" class="form-grid">
      <div class="field"><label>Date</label><input class="input" type="date" name="date" value="${todayISO()}" required/></div>
      <div class="field"><label>Catégorie</label>
        <select class="select" name="category">
          <option value="materiel">Matériel / Stock</option>
          <option value="transport">Transport / Déplacement</option>
          <option value="main_oeuvre">Main d'œuvre</option>
          <option value="marketing">Marketing / Pub</option>
          <option value="loyer_charges">Charges / Divers</option>
        </select>
      </div>
      <div class="field col-span-2"><label>Libellé *</label><input class="input" name="label" required placeholder="Ex: Achat câbles Cat6 & chevilles"/></div>
      <div class="field"><label>Montant (DH) *</label><input class="input" type="number" step="0.01" inputmode="decimal" name="amount" required/></div>
      <div class="field"><label>Mode de paiement</label>
        <select class="select" name="paymentMethod"><option>Espèces</option><option>Virement</option><option>Chèque</option><option>Carte</option></select>
      </div>
      <div class="field col-span-2"><label>Lié à un chantier (optionnel)</label>
        <select class="select" name="projectId">
          <option value="">Dépense générale</option>
          ${store.state.projects.map(p => `<option value="${p.id}">${esc(p.title)}</option>`).join('')}
        </select>
      </div>
    </form>`,
    `<button class="btn btn-outline" id="mdl-cancel">Annuler</button><button class="btn btn-primary" id="mdl-save">💾 Enregistrer</button>`
  );
  document.getElementById('mdl-cancel').onclick = closeModal;
  document.getElementById('mdl-save').onclick = () => {
    const f = document.getElementById('exp-form');
    if (!f.reportValidity()) return;
    store.saveExpense({ date: f.date.value, category: f.category.value, label: f.label.value, amount: f.amount.value, paymentMethod: f.paymentMethod.value, projectId: f.projectId.value });
    toast('Dépense enregistrée ✅', 'success');
    closeModal();
  };
}

/* =========================================================================
   DELEGATED EVENTS
   ========================================================================= */
document.addEventListener('click', async e => {
  const pubCatBtn = e.target.closest('[data-pub-cat]');
  if (pubCatBtn) { ui.pubCategory = pubCatBtn.dataset.pubCat; ui.pubSubType = 'all'; render(); return; }

  const pubSubBtn = e.target.closest('[data-pub-sub]');
  if (pubSubBtn) { ui.pubSubType = pubSubBtn.dataset.pubSub; render(); return; }

  const tabBtn = e.target.closest('[data-admin-tab]');
  if (tabBtn) {
    if (!requireAuth()) return;
    ui.view = 'admin'; ui.adminTab = tabBtn.dataset.adminTab; ui.sidebarOpen = false;
    render(); window.scrollTo(0, 0); return;
  }

  const actBtn = e.target.closest('[data-action]');
  if (!actBtn) return;
  const act = actBtn.dataset.action;
  const id = actBtn.dataset.id;

  // Public actions
  if (act === 'toggle-lang') { store.setLang(store.state.settings.lang === 'ar' ? 'fr' : 'ar'); return; }
  if (act === 'go-admin') { ui.view = 'admin'; ui.pubMenuOpen = false; ui.authError = ''; render(); window.scrollTo(0, 0); return; }
  if (act === 'go-public') { ui.view = 'public'; ui.sidebarOpen = false; ui.pubMenuOpen = false; render(); window.scrollTo(0, 0); return; }
  if (act === 'toggle-pub-menu') { ui.pubMenuOpen = !ui.pubMenuOpen; render(); return; }
  if (act === 'close-pub-menu') { ui.pubMenuOpen = false; render(); return; }
  if (act === 'open-sidebar') { ui.sidebarOpen = true; render(); return; }
  if (act === 'close-sidebar') { ui.sidebarOpen = false; render(); return; }
  if (act === 'toggle-pwd') {
    const inp = document.getElementById(actBtn.dataset.target);
    if (inp) {
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      actBtn.textContent = show ? '🙈' : '👁️';
    }
    return;
  }
  if (act === 'sb-logout') {
    try { await signOutSupabase(); } catch {}
    ui.supabaseUser = null;
    ui.sidebarOpen = false;
    ui.authError = '';
    store.clearPrivateData();
    toast(store.state.settings.lang === 'ar' ? 'تم تسجيل الخروج بنجاح' : 'Déconnecté');
    render();
    return;
  }

  // Protected admin actions (strict auth check)
  if (!requireAuth()) return;

  if (act === 'new-product') openProductModal();
  else if (act === 'edit-product') openProductModal(store.state.products.find(p => p.id === id));
  else if (act === 'delete-product') { if (confirm('Supprimer ce produit du Tarif ?')) { store.deleteProduct(id); toast('Produit supprimé'); } }
  else if (act === 'bulk-price') openBulkPriceModal();

  else if (act === 'new-doc') openDocModal(actBtn.dataset.docType || 'devis');
  else if (act === 'edit-doc') { const d = store.state.documents.find(x => x.id === id); if (d) openDocModal(d.docType, d); }
  else if (act === 'delete-doc') { if (confirm('Supprimer ce document ?')) { store.deleteDocument(id); toast('Document supprimé'); } }
  else if (act === 'print-doc') { const d = store.state.documents.find(x => x.id === id); if (d) printCommercialDoc(d, store.state.settings); }
  else if (act === 'convert-doc') {
    const target = actBtn.dataset.target;
    const created = store.convertDocument(id, target);
    if (created) {
      toast(`Converti en ${created.docNumber} ✅`, 'success');
      ui.adminTab = target === 'facture' ? 'factures' : 'bl';
      render();
    }
  }

  else if (act === 'move-group') {
    const dir = Number(actBtn.dataset.dir || 0);
    const gid = actBtn.dataset.gid;
    const gOrderIds = (actBtn.dataset.gorder || '').split(',').filter(Boolean);
    store.moveGroupOrder(gid, dir, gOrderIds);
    toast(store.state.settings.lang === 'ar' ? 'تم تحديث ترتيب الأنواع ✅' : 'Ordre des types mis à jour ✅', 'success');
  }
  else if (act === 'move-product') {
    const dir = Number(actBtn.dataset.dir || 0);
    const scopeIds = (actBtn.dataset.scope || '').split(',').filter(Boolean);
    store.moveProductOrder(id, dir, scopeIds);
  }
  else if (act === 'print-tarif') printTarifSheet(store.state.products, actBtn.dataset.cat || 'all', store.state.settings, {
    subTypeId: ui.tarifSubType || 'all',
    groupBy: ui.tarifGroupBy || 'subType',
    sortBy: ui.tarifSortBy || 'custom'
  });
  else if (act === 'print-investor') printInvestorDossier(store.state);

  else if (act === 'new-client') openClientModal();
  else if (act === 'edit-client') openClientModal(store.state.clients.find(c => c.id === id));
  else if (act === 'delete-client') { if (confirm('Supprimer ce client ?')) { store.deleteClient(id); toast('Client supprimé'); } }

  else if (act === 'new-project') openProjectModal();
  else if (act === 'edit-project') openProjectModal(store.state.projects.find(p => p.id === id));
  else if (act === 'delete-project') { if (confirm('Supprimer ce chantier ?')) { store.deleteProject(id); toast('Chantier supprimé'); } }

  else if (act === 'new-expense') openExpenseModal();
  else if (act === 'delete-expense') { if (confirm('Supprimer cette dépense ?')) { store.deleteExpense(id); toast('Dépense supprimée'); } }

  else if (act === 'delete-lead') { if (confirm('Supprimer cette demande ?')) { store.deleteLead(id); toast('Demande supprimée'); } }
  else if (act === 'lead-to-devis') {
    const lead = store.state.leads.find(l => l.id === id);
    if (lead) {
      const cli = store.saveClient({ type: 'particulier', name: lead.name, phone: lead.phone, city: lead.city, notes: `${lead.service} — ${lead.placeType}` });
      store.updateLeadStatus(id, 'converti');
      ui.adminTab = 'devis';
      render();
      openDocModal('devis', null, { clientId: cli.id, notes: lead.message });
    }
  }

  else if (act === 'export-json') {
    downloadFile(`iseeyoutech-backup-${todayISO()}.json`, store.exportJson());
    toast('Sauvegarde JSON téléchargée ✅', 'success');
  }
  else if (act === 'sync-push') {
    try { await store.syncPush(); toast('Synchronisation vers Supabase réussie ☁️✅', 'success'); }
    catch (err) { toast(`Erreur sync : ${err.message}`, 'error'); }
  }
  else if (act === 'sync-pull') {
    try { await store.syncPull(); toast('Données chargées depuis Supabase ☁️✅', 'success'); }
    catch (err) { toast(`Erreur chargement : ${err.message}`, 'error'); }
  }
});

document.addEventListener('input', e => {
  if (e.target.id === 'pub-search-input') { ui.pubSearch = e.target.value; render(); }
  else if (e.target.id === 'tarif-search-input') { ui.tarifSearch = e.target.value; render(); }
});

document.addEventListener('change', async e => {
  if (e.target.id === 'tarif-cat-filter') { ui.tarifCat = e.target.value; ui.tarifSubType = 'all'; render(); }
  else if (e.target.id === 'tarif-sub-filter') { ui.tarifSubType = e.target.value; render(); }
  else if (e.target.id === 'tarif-groupby-select') { ui.tarifGroupBy = e.target.value; render(); }
  else if (e.target.id === 'tarif-sortby-select') { ui.tarifSortBy = e.target.value; render(); }
  else if (e.target.id === 'pub-groupby-select') { ui.pubGroupBy = e.target.value; render(); }
  else if (e.target.id === 'pub-sortby-select') { ui.pubSortBy = e.target.value; render(); }
  else if (e.target.dataset.action === 'doc-status') {
    if (!requireAuth()) return;
    const d = store.state.documents.find(x => x.id === e.target.dataset.id);
    if (d) { d.status = e.target.value; if (d.docType === 'facture' && d.status === 'payee') d.paidAmount = d.totalTtc; store.emit(); toast('Statut mis à jour ✅', 'success'); }
  }
  else if (e.target.dataset.action === 'lead-status') {
    if (!requireAuth()) return;
    store.updateLeadStatus(e.target.dataset.id, e.target.value);
    toast('Statut demande mis à jour ✅', 'success');
  }
  else if (e.target.id === 'import-json-input') {
    if (!requireAuth()) return;
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      store.importJson(txt);
      toast('Sauvegarde restaurée ✅', 'success');
    } catch (err) { toast(`Erreur import : ${err.message}`, 'error'); }
  }
});

document.addEventListener('submit', async e => {
  if (e.target.id === 'public-lead-form') {
    e.preventDefault();
    const f = e.target;
    const btn = f.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    try {
      await store.addLead({
        name: f.name.value, phone: f.phone.value, city: f.city.value,
        service: f.service.value, placeType: f.placeType.value, message: f.message.value
      });
      f.reset();
      toast(store.state.settings.lang === 'ar' ? 'تم إرسال طلبك بنجاح! سنتواصل معك قريباً.' : 'Demande envoyée avec succès ! Merci.', 'success');
    } catch (err) {
      toast(store.state.settings.lang === 'ar' ? 'تعذر إرسال الطلب حالياً. حاول لاحقاً.' : `Erreur envoi : ${err.message}`, 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  }
  else if (e.target.id === 'supabase-login-form') {
    e.preventDefault();
    const email = e.target.email.value.trim();
    const password = e.target.password.value;
    ui.authLastEmail = email;
    ui.authSubmitting = true;
    ui.authError = '';
    render();
    try {
      const user = await signInSupabase(email, password);
      ui.supabaseUser = user;
      ui.view = 'admin';
      ui.adminTab = 'dashboard';
      ui.authError = '';
      store.setAuthenticated(true);
      await store.syncPull();
      toast(store.state.settings.lang === 'ar' ? `مرحباً ${user.email}` : `Connecté : ${user.email} ✅`, 'success');
    } catch (err) {
      ui.authError = translateAuthError(err);
      ui.supabaseUser = null;
      store.setAuthenticated(false);
    } finally {
      ui.authSubmitting = false;
      render();
    }
  }
  else if (e.target.id === 'settings-form') {
    e.preventDefault();
    if (!requireAuth()) return;
    const fd = new FormData(e.target);
    const patch = Object.fromEntries(fd.entries());
    patch.defaultTva = Number(patch.defaultTva || 0);
    patch.investorGoalDh = Number(patch.investorGoalDh || 0);
    store.updateSettings(patch);
    toast('Paramètres enregistrés ✅', 'success');
  }
  else if (e.target.id === 'supabase-config-form') {
    e.preventDefault();
    if (!requireAuth()) return;
    saveSupabaseCreds(e.target.url.value, e.target.anonKey.value);
    toast('Configuration Supabase enregistrée ✅', 'success');
    render();
  }
});

// Initial render
render();
