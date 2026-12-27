/**
 * Admin Back-Office Views for I SEE YOU TECH (Supabase Auth Protected + Mobile-First)
 */
import { CATEGORIES, CATEGORY_MAP } from './config.js';
import { esc, fmtMoney, fmtDate, marginPercent, statusBadge, whatsappLink } from './utils.js';
import { getSupabaseCreds, isSupabaseConfigured } from './supabase-client.js';

export function renderAdminLogin(state, ui) {
  const { settings } = state;
  const isAr = settings.lang === 'ar';
  const checking = Boolean(ui.authChecking);
  const submitting = Boolean(ui.authSubmitting);
  const errMsg = ui.authError || '';

  return `
  <div class="auth-screen">
    <div class="auth-topbar">
      <button class="btn btn-outline btn-sm auth-back-btn" data-action="go-public">← ${isAr ? 'العودة للموقع' : 'Retour au site'}</button>
      <button class="btn btn-outline btn-sm auth-back-btn" data-action="toggle-lang">${isAr ? 'FR' : 'AR'}</button>
    </div>

    <div class="auth-card">
      <div class="auth-logo-wrap">
        <img src="assets/logo-light.png" alt="I SEE YOU TECH"/>
      </div>
      <div class="auth-lock-pill">🔐 ${isAr ? 'بوابة إدارة محمية بـ Supabase Auth' : 'Accès sécurisé par Supabase Auth'}</div>
      <h1>${isAr ? 'تسجيل دخول الإدارة' : 'Connexion Administration'}</h1>
      <p class="auth-sub">${isAr
        ? 'أدخل البريد الإلكتروني وكلمة المرور المسجلين في حساب Supabase للوصول إلى لوحة التسيير والوثائق.'
        : 'Utilisez votre email et mot de passe Supabase pour accéder à la gestion (Devis, Factures, Tarif, Clients).'}</p>

      ${checking ? `
        <div class="auth-loading">
          <div class="spinner"></div>
          <span>${isAr ? 'جاري التحقق من الجلسة...' : 'Vérification de la session...'}</span>
        </div>
      ` : `
        ${errMsg ? `<div class="auth-error" role="alert">⚠️ ${esc(errMsg)}</div>` : ''}
        <form id="supabase-login-form" class="auth-form" autocomplete="on">
          <div class="field">
            <label for="login-email">${isAr ? 'البريد الإلكتروني (Email)' : 'Email administrateur'}</label>
            <input class="input" id="login-email" dir="ltr" type="email" name="email" autocomplete="username" inputmode="email" required value="${esc(ui.authLastEmail || '')}" placeholder="email@domaine.com"/>
          </div>
          <div class="field">
            <label for="login-password">${isAr ? 'كلمة المرور' : 'Mot de passe'}</label>
            <div class="pwd-wrap">
              <input class="input" id="login-password" type="password" name="password" autocomplete="current-password" required placeholder="••••••••"/>
              <button type="button" class="pwd-toggle" data-action="toggle-pwd" data-target="login-password" aria-label="${isAr ? 'إظهار أو إخفاء كلمة المرور' : 'Afficher / masquer'}">👁️</button>
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-lg" style="width:100%;" ${submitting ? 'disabled' : ''}>
            ${submitting
              ? (isAr ? '⏳ جاري تسجيل الدخول...' : '⏳ Connexion en cours...')
              : (isAr ? '🔓 دخول لوحة التسيير' : '🔓 Se connecter à l’Administration')}
          </button>
        </form>
      `}

      <div class="auth-foot-note">
        🛡️ ${isAr ? 'الجلسة مشفّرة ومحميّة بسياسات RLS على Supabase Cloud.' : 'Session chiffrée & protégée par les règles RLS Supabase Cloud.'}
      </div>
    </div>
  </div>`;
}

export function renderAdminShell(state, ui) {
  // HARD AUTH GUARD: never render admin cockpit without a verified Supabase session
  if (!ui.supabaseUser) {
    return renderAdminLogin(state, ui);
  }

  const { settings, products, documents, leads } = state;
  const isAr = settings.lang === 'ar';
  const tab = ui.adminTab || 'dashboard';
  const newLeads = leads.filter(l => l.status === 'nouveau').length;
  const devisCount = documents.filter(d => d.docType === 'devis').length;
  const facCount = documents.filter(d => d.docType === 'facture').length;
  const userEmail = ui.supabaseUser.email || '';

  const navItems = [
    { sec: isAr ? 'النظرة العامة' : 'Vue globale' },
    { id: 'dashboard', icon: '📊', fr: 'Tableau de bord', ar: 'لوحة القيادة' },
    { id: 'investor',  icon: '💼', fr: 'Dossier Investisseur', ar: 'ملف المستثمر' },
    { sec: isAr ? 'التسعيرة والوثائق' : 'Tarif & Documents' },
    { id: 'tarif',     icon: '🏷️', fr: 'Tarif & Stock', ar: 'التسعيرة والمخزون', count: products.length },
    { id: 'devis',     icon: '📝', fr: 'Devis', ar: 'عروض الأسعار (Devis)', count: devisCount },
    { id: 'factures',  icon: '🧾', fr: 'Factures', ar: 'الفواتير (Factures)', count: facCount },
    { id: 'bl',        icon: '📦', fr: 'BL & Interventions', ar: 'التسليم والتدخل' },
    { sec: isAr ? 'العمليات والزبناء' : 'Opérations & CRM' },
    { id: 'clients',   icon: '👥', fr: 'Clients & Fournisseurs', ar: 'الزبناء والموردون' },
    { id: 'projects',  icon: '🏗️', fr: 'Chantiers / Projets', ar: 'المشاريع والأوراش' },
    { id: 'expenses',  icon: '💸', fr: 'Dépenses / Caisse', ar: 'المصاريف والصندوق' },
    { id: 'leads',     icon: '📩', fr: 'Demandes Devis', ar: 'طلبات الزبناء', count: newLeads || '' },
    { sec: isAr ? 'النظام' : 'Système' },
    { id: 'settings',  icon: '⚙️', fr: 'Paramètres & Supabase', ar: 'الإعدادات والسحابة' }
  ];

  const titles = {
    dashboard: isAr ? 'لوحة القيادة' : 'Tableau de bord',
    investor:  isAr ? 'ملف المستثمر والمموّل' : 'Dossier Investisseur',
    tarif:     isAr ? 'التسعيرة والمخزون' : 'Tarif & Stock',
    devis:     isAr ? 'عروض الأسعار (Devis)' : 'Devis',
    factures:  isAr ? 'الفواتير (Factures)' : 'Factures',
    bl:        isAr ? 'التسليم والتدخلات' : 'BL & Interventions',
    clients:   isAr ? 'الزبناء والموردون' : 'Clients & Fournisseurs',
    projects:  isAr ? 'المشاريع والأوراش' : 'Chantiers & Projets',
    expenses:  isAr ? 'المصاريف والصندوق' : 'Dépenses & Caisse',
    leads:     isAr ? 'طلبات الزبناء' : 'Demandes Devis',
    settings:  isAr ? 'الإعدادات و Supabase' : 'Paramètres & Cloud'
  };

  let bodyHtml = '';
  if (tab === 'dashboard') bodyHtml = renderDashboard(state, isAr);
  else if (tab === 'investor') bodyHtml = renderInvestorTab(state, isAr);
  else if (tab === 'tarif') bodyHtml = renderTarifTab(state, ui, isAr);
  else if (tab === 'devis') bodyHtml = renderDocsTab(state, ui, 'devis', isAr);
  else if (tab === 'factures') bodyHtml = renderDocsTab(state, ui, 'facture', isAr);
  else if (tab === 'bl') bodyHtml = renderBlTab(state, ui, isAr);
  else if (tab === 'clients') bodyHtml = renderClientsTab(state, ui, isAr);
  else if (tab === 'projects') bodyHtml = renderProjectsTab(state, isAr);
  else if (tab === 'expenses') bodyHtml = renderExpensesTab(state, isAr);
  else if (tab === 'leads') bodyHtml = renderLeadsTab(state, isAr);
  else if (tab === 'settings') bodyHtml = renderSettingsTab(state, ui, isAr);

  return `
  <div class="admin-shell has-mobile-bottom">
    <div class="sidebar-backdrop ${ui.sidebarOpen ? 'open' : ''}" data-action="close-sidebar"></div>

    <aside class="sidebar ${ui.sidebarOpen ? 'open' : ''}" id="admin-sidebar">
      <div class="sb-brand">
        <img src="assets/logo-light.png" alt="I SEE YOU TECH" style="background:#FFF;padding:4px 8px;border-radius:6px;height:32px;"/>
        <button class="btn btn-ghost btn-sm mobile-menu-btn" style="color:#FFF;" data-action="close-sidebar" aria-label="Fermer">✕</button>
      </div>
      <nav class="sb-nav">
        ${navItems.map(n => n.sec
          ? `<div class="sb-section">${esc(n.sec)}</div>`
          : `<button class="sb-link ${tab === n.id ? 'active' : ''}" data-admin-tab="${n.id}">
              <span>${n.icon}</span>
              <span>${isAr ? n.ar : n.fr}</span>
              ${n.count !== undefined && n.count !== '' ? `<span class="sb-count">${n.count}</span>` : ''}
            </button>`
        ).join('')}
      </nav>
      <div class="sb-footer">
        <div class="sb-user">
          <span class="status-dot-on"></span>
          <span class="sb-user-email" title="${esc(userEmail)}">${esc(userEmail)}</span>
        </div>
        <div class="flex gap-2" style="margin-bottom:8px;">
          <button class="btn btn-outline btn-sm" style="flex:1;background:transparent;color:#E2E8F0;border-color:#334155;" data-action="sync-pull">↓ ${isAr ? 'تحديث' : 'Sync'}</button>
          <button class="btn btn-danger btn-sm" style="flex:1;" data-action="sb-logout">🚪 ${isAr ? 'خروج' : 'Sortir'}</button>
        </div>
        <button class="btn btn-outline btn-sm" style="width:100%;background:transparent;color:#E2E8F0;border-color:#334155;" data-action="go-public">← ${isAr ? 'الواجهة العامة' : 'Portail Public'}</button>
      </div>
    </aside>

    <div class="admin-main">
      <header class="admin-topbar">
        <div class="flex items-center gap-2 topbar-left">
          <button class="btn btn-outline btn-sm mobile-menu-btn" data-action="open-sidebar" aria-label="Menu">☰</button>
          <h1>${titles[tab] || 'Dashboard'}</h1>
        </div>
        <div class="flex items-center gap-2 topbar-actions">
          <button class="btn btn-outline btn-sm" data-action="toggle-lang">${isAr ? 'FR' : 'AR'}</button>
          <button class="btn btn-outline btn-sm hide-xs" data-action="new-doc" data-doc-type="devis">+ Devis</button>
          <button class="btn btn-primary btn-sm" data-action="new-doc" data-doc-type="facture">+ <span class="hide-xxs">${isAr ? 'فاتورة' : 'Facture'}</span></button>
          <button class="btn btn-ghost btn-sm hide-xs" data-action="sb-logout" title="${isAr ? 'تسجيل الخروج' : 'Déconnexion'}">🚪</button>
        </div>
      </header>
      <main class="admin-content">${bodyHtml}</main>
    </div>

    <nav class="mobile-bottom-nav admin-bottom-nav no-print" aria-label="Navigation admin mobile">
      <button class="${tab === 'dashboard' ? 'active' : ''}" data-admin-tab="dashboard"><span>📊</span><small>${isAr ? 'الرئيسية' : 'Accueil'}</small></button>
      <button class="${tab === 'tarif' ? 'active' : ''}" data-admin-tab="tarif"><span>🏷️</span><small>${isAr ? 'التسعيرة' : 'Tarif'}</small></button>
      <button class="${tab === 'devis' ? 'active' : ''}" data-admin-tab="devis"><span>📝</span><small>Devis</small></button>
      <button class="${tab === 'factures' ? 'active' : ''}" data-admin-tab="factures"><span>🧾</span><small>${isAr ? 'الفواتير' : 'Factures'}</small></button>
      <button class="${ui.sidebarOpen ? 'active' : ''}" data-action="open-sidebar"><span>☰</span><small>${isAr ? 'المزيد' : 'Plus'}</small></button>
    </nav>
  </div>`;
}

function renderDashboard(state, isAr) {
  const { products, documents, projects, expenses, leads, settings } = state;
  const factures = documents.filter(d => d.docType === 'facture');
  const devis = documents.filter(d => d.docType === 'devis');
  const caFacture = factures.reduce((s, d) => s + Number(d.totalTtc || 0), 0);
  const encaisse = factures.reduce((s, d) => s + Number(d.paidAmount || 0), 0);
  const totalExp = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const netCash = encaisse - totalExp;
  const reste = Math.max(0, caFacture - encaisse);
  const pipeline = devis.filter(d => d.status === 'envoye' || d.status === 'accepte').reduce((s, d) => s + Number(d.totalTtc || 0), 0);
  const lowStock = products.filter(p => Number(p.stock) <= Number(p.minStock ?? 2));
  const avgMargin = products.length
    ? products.reduce((s, p) => s + marginPercent(p.buyPrice, p.sellPrice), 0) / products.length
    : 0;

  const catCounts = CATEGORIES.map(c => ({
    label: isAr ? c.labelAr : c.shortFr,
    count: products.filter(p => p.category === c.id).length,
    color: c.color
  }));
  const maxCat = Math.max(1, ...catCounts.map(x => x.count));

  const recentDocs = [...documents].slice(0, 6);

  return `
  <div class="kpi-grid">
    <div class="kpi-card" style="--kpi-color:#FD6A02;">
      <div class="kpi-label">${isAr ? 'رقم المعاملات (الفواتير)' : 'CA Facturé (TTC)'}</div>
      <div class="kpi-val">${fmtMoney(caFacture, 'DH', false)}</div>
      <div class="kpi-sub">${factures.length} ${isAr ? 'فاتورة' : 'factures'} • ${isAr ? 'متبقي:' : 'Reste:'} <span class="ltr-num">${fmtMoney(reste, 'DH', false)}</span></div>
    </div>
    <div class="kpi-card" style="--kpi-color:#059669;">
      <div class="kpi-label">${isAr ? 'المقبوضات الفعلية' : 'Encaissé'}</div>
      <div class="kpi-val text-success">${fmtMoney(encaisse, 'DH', false)}</div>
      <div class="kpi-sub">${isAr ? 'الصافي بالصندوق:' : 'Solde net:'} <strong class="ltr-num">${fmtMoney(netCash, 'DH', false)}</strong></div>
    </div>
    <div class="kpi-card" style="--kpi-color:#2563EB;">
      <div class="kpi-label">${isAr ? 'عروض الأسعار النشطة' : 'Pipeline Devis'}</div>
      <div class="kpi-val">${fmtMoney(pipeline, 'DH', false)}</div>
      <div class="kpi-sub">${devis.length} devis • ${leads.filter(l => l.status === 'nouveau').length} ${isAr ? 'طلبات جديدة' : 'nouveaux'}</div>
    </div>
    <div class="kpi-card" style="--kpi-color:#DC2626;">
      <div class="kpi-label">${isAr ? 'المصاريف المسجلة' : 'Dépenses Totales'}</div>
      <div class="kpi-val text-danger">${fmtMoney(totalExp, 'DH', false)}</div>
      <div class="kpi-sub">${isAr ? 'متوسط الهامش:' : 'Marge moy.:'} <strong>${avgMargin.toFixed(1)}%</strong></div>
    </div>
  </div>

  <div class="quick-actions-grid mb-4">
    <button class="btn btn-primary" data-action="new-doc" data-doc-type="devis">+ ${isAr ? 'Devis جديد' : 'Nouveau Devis'}</button>
    <button class="btn btn-dark" data-action="new-doc" data-doc-type="facture">+ ${isAr ? 'Facture جديدة' : 'Nouvelle Facture'}</button>
    <button class="btn btn-outline" data-action="new-product">+ ${isAr ? 'منتج في Tarif' : 'Ajouter au Tarif'}</button>
    <button class="btn btn-outline" data-action="print-tarif" data-cat="cameras">🖨️ ${isAr ? 'Tarif الكاميرات' : 'Tarif Caméras'}</button>
    <button class="btn btn-outline" data-action="print-investor">💼 ${isAr ? 'ملف المستثمر' : 'Dossier Investisseur'}</button>
  </div>

  <div class="form-grid" style="align-items:start;">
    <div class="card">
      <div class="card-title">
        <span>${isAr ? 'آخر الوثائق التجارية' : 'Derniers Documents'}</span>
        <button class="btn btn-ghost btn-sm" data-admin-tab="factures">${isAr ? 'عرض الكل' : 'Tout voir →'}</button>
      </div>
      <div class="table-wrap mobile-cards-wrap" style="border:none;">
        <table class="data-table mobile-cards" style="min-width:440px;">
          <thead><tr><th>N°</th><th>Client</th><th>Total</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            ${recentDocs.map(d => `
              <tr>
                <td data-label="${isAr ? 'الرقم' : 'N°'}"><strong class="ltr-num">${esc(d.docNumber)}</strong><div class="muted" style="font-size:11px;">${fmtDate(d.issueDate)}</div></td>
                <td data-label="Client">${esc(d.clientSnapshot?.name || '—')}</td>
                <td data-label="Total"><strong class="ltr-num">${fmtMoney(d.totalTtc, 'DH', false)}</strong></td>
                <td data-label="Statut">${statusBadge(d.status, settings.lang)}</td>
                <td data-label="Action" class="tr card-actions"><button class="btn btn-outline btn-sm" data-action="print-doc" data-id="${d.id}">🖨️ PDF</button></td>
              </tr>`).join('') || `<tr><td colspan="5" class="tc muted" style="padding:18px;">${isAr ? 'لا توجد وثائق بعد' : 'Aucun document'}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-title"><span>${isAr ? 'توزيع منتجات التسعيرة' : 'Catalogue par Catégorie'}</span><span class="badge badge-orange">${products.length} réf.</span></div>
      <div class="bar-chart">
        ${catCounts.map(c => `
          <div class="bar-row">
            <span style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.label)}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.round((c.count / maxCat) * 100)}%;background:${c.color};"></div></div>
            <span class="tr muted"><strong>${c.count}</strong></span>
          </div>`).join('')}
      </div>
      ${lowStock.length ? `
      <div style="margin-top:16px;padding:10px 12px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:8px;font-size:12.5px;">
        <strong>⚠️ ${isAr ? `تنبيه مخزون منخفض (${lowStock.length})` : `Stock faible (${lowStock.length})`} :</strong>
        ${lowStock.slice(0, 4).map(p => esc(p.ref)).join(', ')}${lowStock.length > 4 ? '...' : ''}
      </div>` : ''}
    </div>
  </div>

  <div class="card mt-4">
    <div class="card-title">
      <span>${isAr ? 'تقدم المشاريع الحالية' : 'Avancement des Chantiers'}</span>
      <button class="btn btn-ghost btn-sm" data-admin-tab="projects">${isAr ? 'إدارة المشاريع' : 'Gérer →'}</button>
    </div>
    <div class="grid-3">
      ${projects.slice(0, 3).map(p => `
        <div style="border:1px solid var(--border);border-radius:10px;padding:14px;">
          <div class="flex justify-between items-center gap-2 mb-3">
            ${statusBadge(p.status, settings.lang)}
            <strong style="font-size:13px;">${fmtMoney(p.budget, 'DH', false)}</strong>
          </div>
          <div style="font-weight:700;font-size:14px;">${esc(p.title)}</div>
          <div class="muted" style="font-size:12px;margin:3px 0 10px;">📍 ${esc(p.city)} • ${esc(p.clientName)}</div>
          <div class="progress"><span style="width:${p.progress}%;"></span></div>
          <div class="muted mt-2" style="font-size:11.5px;">${p.progress}% ${isAr ? 'مكتمل' : 'complété'}</div>
        </div>`).join('')}
    </div>
  </div>`;
}

function renderTarifTab(state, ui, isAr) {
  const { products } = state;
  const cat = ui.tarifCat || 'all';
  const q = (ui.tarifSearch || '').trim().toLowerCase();
  const filtered = products.filter(p => {
    const mc = cat === 'all' || p.category === cat;
    const mq = !q || p.ref.toLowerCase().includes(q) || p.designation.toLowerCase().includes(q) || (p.brand || '').toLowerCase().includes(q);
    return mc && mq;
  });

  return `
  <div class="card mb-4">
    <div class="toolbar-stack">
      <div class="toolbar-filters">
        <select class="select" id="tarif-cat-filter">
          <option value="all" ${cat === 'all' ? 'selected' : ''}>${isAr ? 'جميع الفئات' : 'Toutes catégories'} (${products.length})</option>
          ${CATEGORIES.map(c => `<option value="${c.id}" ${cat === c.id ? 'selected' : ''}>${isAr ? c.labelAr : c.labelFr} (${products.filter(p => p.category === c.id).length})</option>`).join('')}
        </select>
        <input class="input" id="tarif-search-input" type="search" value="${esc(ui.tarifSearch || '')}" placeholder="${isAr ? 'بحث بالمرجع أو الاسم أو الماركة...' : 'Rechercher réf., désignation, marque...'}"/>
      </div>
      <div class="toolbar-btns">
        <button class="btn btn-outline btn-sm" data-action="bulk-price">±% ${isAr ? 'تعديل بالجملة' : 'Ajuster (%)'}</button>
        <button class="btn btn-dark btn-sm" data-action="print-tarif" data-cat="${esc(cat)}">🖨️ ${isAr ? 'Tarif PDF' : 'Tarif PDF'}</button>
        <button class="btn btn-primary btn-sm" data-action="new-product">+ ${isAr ? 'منتج جديد' : 'Nouveau'}</button>
      </div>
    </div>
  </div>

  <div class="table-wrap mobile-cards-wrap">
    <table class="data-table mobile-cards">
      <thead>
        <tr>
          <th style="width:62px;">Photo</th>
          <th>Référence</th>
          <th>Désignation &amp; Catégorie</th>
          <th class="tr">Prix Achat</th>
          <th class="tr">Prix Vente</th>
          <th class="tc">Marge</th>
          <th class="tc">Stock</th>
          <th class="tr">Actions</th>
        </tr>
      </thead>
      <tbody>
        ${filtered.map(p => {
          const mg = marginPercent(p.buyPrice, p.sellPrice);
          const profit = Number(p.sellPrice || 0) - Number(p.buyPrice || 0);
          const catInfo = CATEGORY_MAP[p.category];
          const low = Number(p.stock) <= Number(p.minStock ?? 2);
          return `
            <tr>
              <td data-label="Photo" class="card-img-cell">${p.image ? `<img src="${esc(p.image)}" class="prod-thumb" alt="${esc(p.ref)}" loading="lazy"/>` : '<div class="prod-thumb flex items-center justify-center muted">—</div>'}</td>
              <td data-label="${isAr ? 'المرجع' : 'Réf.'}"><strong>${esc(p.ref)}</strong><div class="muted" style="font-size:11px;">${esc(p.brand)}</div></td>
              <td data-label="${isAr ? 'المنتج' : 'Produit'}">
                <div style="font-weight:700;">${esc(p.designation)}</div>
                <div class="muted" style="font-size:11.5px;">${esc(p.specs)}</div>
                <span class="badge badge-slate" style="margin-top:4px;font-size:10px;">${esc(catInfo ? (isAr ? catInfo.labelAr : catInfo.shortFr) : p.category)}</span>
              </td>
              <td data-label="${isAr ? 'الشراء' : 'Achat'}" class="tr muted">${fmtMoney(p.buyPrice, 'DH', false)}</td>
              <td data-label="${isAr ? 'البيع' : 'Vente'}" class="tr"><strong style="color:var(--brand);font-size:14.5px;">${fmtMoney(p.sellPrice, 'DH', false)}</strong></td>
              <td data-label="${isAr ? 'الهامش' : 'Marge'}" class="tc">
                <span class="badge ${mg >= 20 ? 'badge-green' : 'badge-amber'}">${mg.toFixed(0)}%</span>
                <div class="muted" style="font-size:10.5px;">+${fmtMoney(profit, '', false)} DH</div>
              </td>
              <td data-label="${isAr ? 'المخزون' : 'Stock'}" class="tc"><span class="badge ${low ? 'badge-red' : 'badge-slate'}">${p.stock}</span></td>
              <td data-label="${isAr ? 'إجراءات' : 'Actions'}" class="tr card-actions">
                <button class="btn btn-outline btn-sm" data-action="edit-product" data-id="${p.id}">✏️</button>
                <button class="btn btn-danger btn-sm" data-action="delete-product" data-id="${p.id}">🗑️</button>
              </td>
            </tr>`;
        }).join('') || `<tr><td colspan="8" class="tc muted" style="padding:32px;">${isAr ? 'لا توجد منتجات مطابقة' : 'Aucun produit trouvé'}</td></tr>`}
      </tbody>
    </table>
  </div>`;
}

function renderDocsTab(state, ui, docType, isAr) {
  const { documents } = state;
  const list = documents.filter(d => d.docType === docType);
  const label = docType === 'facture' ? 'Facture' : 'Devis';

  return `
  <div class="flex justify-between items-center flex-wrap gap-3 mb-4">
    <p class="muted" style="font-size:13.5px;">
      ${docType === 'devis'
        ? (isAr ? 'أنشئ عروض الأسعار انطلاقاً من كتالوج Tarif وحوّلها إلى Facture بضغطة واحدة.' : 'Créez des devis liés à votre Tarif et convertissez-les en Facture en un clic.')
        : (isAr ? 'فواتير رسمية بالمبلغ بالحروف ومعرّفات ICE/RC/IF.' : 'Factures conformes Maroc (ICE, TVA 20%/0%, Montant en lettres).')}
    </p>
    <button class="btn btn-primary" data-action="new-doc" data-doc-type="${docType}">+ ${isAr ? `إنشاء ${label}` : `Nouveau ${label}`}</button>
  </div>

  <div class="table-wrap mobile-cards-wrap">
    <table class="data-table mobile-cards">
      <thead>
        <tr>
          <th>N°</th>
          <th>Date</th>
          <th>Client</th>
          <th class="tr">Total TTC</th>
          ${docType === 'facture' ? `<th class="tr">Payé / Reste</th>` : ''}
          <th>Statut</th>
          <th class="tr">Actions</th>
        </tr>
      </thead>
      <tbody>
        ${list.map(d => {
          const rem = Math.max(0, Number(d.totalTtc || 0) - Number(d.paidAmount || 0));
          return `
            <tr>
              <td data-label="${isAr ? 'الرقم' : 'N°'}"><strong>${esc(d.docNumber)}</strong><div class="muted" style="font-size:11px;">${d.items.length} ligne(s)</div></td>
              <td data-label="${isAr ? 'التاريخ' : 'Date'}">${fmtDate(d.issueDate)}</td>
              <td data-label="${isAr ? 'الزبون' : 'Client'}"><strong>${esc(d.clientSnapshot?.name || '—')}</strong><div class="muted" style="font-size:11.5px;">${esc(d.clientSnapshot?.city || '')}</div></td>
              <td data-label="Total" class="tr"><strong class="ltr-num">${fmtMoney(d.totalTtc)}</strong></td>
              ${docType === 'facture' ? `<td data-label="${isAr ? 'المدفوع' : 'Payé / Reste'}" class="tr"><span class="text-success" style="font-weight:700;">${fmtMoney(d.paidAmount, '', false)}</span><div class="muted" style="font-size:11px;">Reste: ${fmtMoney(rem, 'DH', false)}</div></td>` : ''}
              <td data-label="${isAr ? 'الحالة' : 'Statut'}">
                <select class="select" style="padding:5px 8px;font-size:12.5px;width:auto;" data-action="doc-status" data-id="${d.id}">
                  ${(docType === 'devis'
                    ? [['brouillon','Brouillon'],['envoye','Envoyé'],['accepte','Accepté'],['refuse','Refusé']]
                    : [['en_attente','En attente'],['partielle','Partielle'],['payee','Payée'],['en_retard','En retard']]
                  ).map(([v, l]) => `<option value="${v}" ${d.status === v ? 'selected' : ''}>${l}</option>`).join('')}
                </select>
              </td>
              <td data-label="${isAr ? 'إجراءات' : 'Actions'}" class="tr card-actions">
                <button class="btn btn-dark btn-sm" data-action="print-doc" data-id="${d.id}" title="PDF">🖨️ PDF</button>
                ${docType === 'devis' ? `<button class="btn btn-success btn-sm" data-action="convert-doc" data-id="${d.id}" data-target="facture">→ Facture</button>` : ''}
                <button class="btn btn-outline btn-sm" data-action="convert-doc" data-id="${d.id}" data-target="bl">→ BL</button>
                <button class="btn btn-outline btn-sm" data-action="edit-doc" data-id="${d.id}">✏️</button>
                <button class="btn btn-danger btn-sm" data-action="delete-doc" data-id="${d.id}">🗑️</button>
              </td>
            </tr>`;
        }).join('') || `<tr><td colspan="7" class="tc muted" style="padding:32px;">${isAr ? 'لا توجد وثائق بعد' : 'Aucun document enregistré.'}</td></tr>`}
      </tbody>
    </table>
  </div>`;
}

function renderBlTab(state, ui, isAr) {
  const list = state.documents.filter(d => d.docType === 'bl' || d.docType === 'intervention');
  return `
  <div class="flex justify-between items-center flex-wrap gap-3 mb-4">
    <p class="muted" style="font-size:13.5px;">${isAr ? 'وصولات تسليم المعدات (BL) واستمارات التدخل والمعاينة التقنية.' : 'Bons de livraison matériel & fiches d’intervention / visite technique.'}</p>
    <div class="flex gap-2 flex-wrap">
      <button class="btn btn-primary btn-sm" data-action="new-doc" data-doc-type="bl">+ Bon de Livraison</button>
      <button class="btn btn-dark btn-sm" data-action="new-doc" data-doc-type="intervention">+ Fiche Intervention</button>
    </div>
  </div>
  <div class="table-wrap mobile-cards-wrap">
    <table class="data-table mobile-cards">
      <thead><tr><th>N°</th><th>Type</th><th>Date</th><th>Client</th><th>Articles</th><th class="tr">Actions</th></tr></thead>
      <tbody>
        ${list.map(d => `
          <tr>
            <td data-label="${isAr ? 'الرقم' : 'N°'}"><strong>${esc(d.docNumber)}</strong></td>
            <td data-label="Type"><span class="badge ${d.docType === 'bl' ? 'badge-green' : 'badge-blue'}">${d.docType === 'bl' ? 'BL' : 'Intervention'}</span></td>
            <td data-label="${isAr ? 'التاريخ' : 'Date'}">${fmtDate(d.issueDate)}</td>
            <td data-label="${isAr ? 'الزبون' : 'Client'}">${esc(d.clientSnapshot?.name || '—')}</td>
            <td data-label="${isAr ? 'المواد' : 'Articles'}">${d.items.length} ligne(s)</td>
            <td data-label="${isAr ? 'إجراءات' : 'Actions'}" class="tr card-actions">
              <button class="btn btn-dark btn-sm" data-action="print-doc" data-id="${d.id}">🖨️ PDF</button>
              <button class="btn btn-outline btn-sm" data-action="edit-doc" data-id="${d.id}">✏️</button>
              <button class="btn btn-danger btn-sm" data-action="delete-doc" data-id="${d.id}">🗑️</button>
            </td>
          </tr>`).join('') || `<tr><td colspan="6" class="tc muted" style="padding:30px;">Aucun bon enregistré.</td></tr>`}
      </tbody>
    </table>
  </div>`;
}

function renderClientsTab(state, ui, isAr) {
  const { clients } = state;
  return `
  <div class="flex justify-between items-center flex-wrap gap-3 mb-4">
    <p class="muted" style="font-size:13.5px;">${isAr ? 'قاعدة بيانات الزبناء والموردين مع معرّفات ICE وروابط واتساب.' : 'Base CRM clients & fournisseurs avec ICE et raccourci WhatsApp.'}</p>
    <button class="btn btn-primary" data-action="new-client">+ ${isAr ? 'إضافة زبون / مورد' : 'Nouveau Client'}</button>
  </div>
  <div class="table-wrap mobile-cards-wrap">
    <table class="data-table mobile-cards">
      <thead><tr><th>Nom / Société</th><th>Type</th><th>Téléphone</th><th>Ville</th><th>ICE</th><th class="tr">Actions</th></tr></thead>
      <tbody>
        ${clients.map(c => `
          <tr>
            <td data-label="${isAr ? 'الاسم' : 'Nom'}"><strong>${esc(c.name)}</strong>${c.notes ? `<div class="muted" style="font-size:11.5px;">${esc(c.notes)}</div>` : ''}</td>
            <td data-label="${isAr ? 'النوع' : 'Type'}"><span class="badge badge-slate">${esc(c.type)}</span></td>
            <td data-label="${isAr ? 'الهاتف' : 'Tél.'}"><span class="ltr-num">${esc(c.phone || '—')}</span></td>
            <td data-label="${isAr ? 'المدينة' : 'Ville'}">${esc(c.city || '—')}</td>
            <td data-label="ICE" style="font-size:12px;">${esc(c.ice || '—')}</td>
            <td data-label="${isAr ? 'إجراءات' : 'Actions'}" class="tr card-actions">
              ${c.phone ? `<a class="btn btn-success btn-sm" href="${whatsappLink(c.phone)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
              <button class="btn btn-outline btn-sm" data-action="edit-client" data-id="${c.id}">✏️</button>
              <button class="btn btn-danger btn-sm" data-action="delete-client" data-id="${c.id}">🗑️</button>
            </td>
          </tr>`).join('') || `<tr><td colspan="6" class="tc muted" style="padding:30px;">${isAr ? 'لا يوجد زبناء بعد' : 'Aucun client enregistré.'}</td></tr>`}
      </tbody>
    </table>
  </div>`;
}

function renderProjectsTab(state, isAr) {
  const { projects, expenses, settings } = state;
  return `
  <div class="flex justify-between items-center flex-wrap gap-3 mb-4">
    <p class="muted" style="font-size:13.5px;">${isAr ? 'متابعة الأوراش ونسبة الإنجاز والمصاريف والربح الصافي لكل مشروع.' : 'Suivi des chantiers, avancement, dépenses liées et marge nette réelle.'}</p>
    <button class="btn btn-primary" data-action="new-project">+ ${isAr ? 'مشروع جديد' : 'Nouveau Chantier'}</button>
  </div>
  <div class="grid-3">
    ${projects.map(p => {
      const pExp = expenses.filter(e => e.projectId === p.id).reduce((s, e) => s + Number(e.amount || 0), 0);
      const margin = Number(p.budget || 0) - pExp;
      return `
        <div class="card">
          <div class="flex justify-between items-center mb-3">
            ${statusBadge(p.status, settings.lang)}
            <div class="flex gap-2">
              <button class="btn btn-outline btn-sm" data-action="edit-project" data-id="${p.id}">✏️</button>
              <button class="btn btn-danger btn-sm" data-action="delete-project" data-id="${p.id}">🗑️</button>
            </div>
          </div>
          <h3 style="font-size:15.5px;margin-bottom:4px;">${esc(p.title)}</h3>
          <div class="muted" style="font-size:12.5px;margin-bottom:10px;">👤 ${esc(p.clientName)} • 📍 ${esc(p.city)}</div>
          <div class="progress mb-3"><span style="width:${p.progress}%;"></span></div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font-size:12px;border-top:1px solid var(--border);padding-top:10px;">
            <div><span class="muted">Budget</span><br/><strong>${fmtMoney(p.budget, '', false)}</strong></div>
            <div><span class="muted">Dépenses</span><br/><strong class="text-danger">${fmtMoney(pExp, '', false)}</strong></div>
            <div><span class="muted">Marge</span><br/><strong class="${margin >= 0 ? 'text-success' : 'text-danger'}">${fmtMoney(margin, '', false)}</strong></div>
          </div>
          ${p.notes ? `<div class="muted mt-2" style="font-size:12px;">${esc(p.notes)}</div>` : ''}
        </div>`;
    }).join('') || `<div class="card tc muted">${isAr ? 'لا توجد مشاريع بعد' : 'Aucun chantier enregistré.'}</div>`}
  </div>`;
}

function renderExpensesTab(state, isAr) {
  const { expenses, projects } = state;
  const total = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const pMap = Object.fromEntries(projects.map(p => [p.id, p.title]));
  return `
  <div class="flex justify-between items-center flex-wrap gap-3 mb-4">
    <div><strong>${isAr ? 'إجمالي المصاريف:' : 'Total dépenses:'}</strong> <span class="text-danger" style="font-size:18px;font-weight:800;">${fmtMoney(total)}</span></div>
    <button class="btn btn-primary" data-action="new-expense">+ ${isAr ? 'تسجيل مصروف' : 'Ajouter Dépense'}</button>
  </div>
  <div class="table-wrap mobile-cards-wrap">
    <table class="data-table mobile-cards">
      <thead><tr><th>Date</th><th>Catégorie</th><th>Libellé</th><th>Chantier</th><th>Paiement</th><th class="tr">Montant</th><th class="tr"></th></tr></thead>
      <tbody>
        ${expenses.map(e => `
          <tr>
            <td data-label="${isAr ? 'التاريخ' : 'Date'}">${fmtDate(e.date)}</td>
            <td data-label="${isAr ? 'الفئة' : 'Catégorie'}"><span class="badge badge-slate">${esc(e.category)}</span></td>
            <td data-label="${isAr ? 'الوصف' : 'Libellé'}"><strong>${esc(e.label)}</strong>${e.notes ? `<div class="muted" style="font-size:11px;">${esc(e.notes)}</div>` : ''}</td>
            <td data-label="${isAr ? 'المشروع' : 'Chantier'}" style="font-size:12px;">${esc(pMap[e.projectId] || 'Général')}</td>
            <td data-label="${isAr ? 'الدفع' : 'Paiement'}">${esc(e.paymentMethod)}</td>
            <td data-label="${isAr ? 'المبلغ' : 'Montant'}" class="tr"><strong class="text-danger">${fmtMoney(e.amount)}</strong></td>
            <td data-label="" class="tr card-actions"><button class="btn btn-danger btn-sm" data-action="delete-expense" data-id="${e.id}">🗑️</button></td>
          </tr>`).join('') || `<tr><td colspan="7" class="tc muted" style="padding:30px;">${isAr ? 'لا توجد مصاريف بعد' : 'Aucune dépense.'}</td></tr>`}
      </tbody>
    </table>
  </div>`;
}

function renderLeadsTab(state, isAr) {
  const { leads } = state;
  return `
  <div class="card mb-4">
    <p class="muted" style="font-size:13.5px;">${isAr ? 'جميع الطلبات المرسلة من نموذج الموقع العام تصل مباشرة إلى Supabase وتظهر هنا.' : 'Toutes les demandes envoyées depuis le portail public arrivent ici via Supabase.'}</p>
  </div>
  <div class="table-wrap mobile-cards-wrap">
    <table class="data-table mobile-cards">
      <thead><tr><th>Date</th><th>Nom / Contact</th><th>Ville</th><th>Service</th><th>Message</th><th>Statut</th><th class="tr">Actions</th></tr></thead>
      <tbody>
        ${leads.map(l => `
          <tr>
            <td data-label="${isAr ? 'التاريخ' : 'Date'}">${fmtDate((l.createdAt || '').slice(0, 10))}</td>
            <td data-label="${isAr ? 'الاسم' : 'Contact'}"><strong>${esc(l.name)}</strong><div class="muted ltr-num" style="font-size:12px;">${esc(l.phone)}</div></td>
            <td data-label="${isAr ? 'المدينة' : 'Ville'}">${esc(l.city)}</td>
            <td data-label="${isAr ? 'الخدمة' : 'Service'}"><span class="badge badge-orange">${esc(l.service)}</span><div class="muted" style="font-size:11px;">${esc(l.placeType)}</div></td>
            <td data-label="${isAr ? 'الرسالة' : 'Message'}" style="font-size:12.5px;">${esc(l.message)}</td>
            <td data-label="${isAr ? 'الحالة' : 'Statut'}">
              <select class="select" style="padding:5px 8px;font-size:12.5px;width:auto;" data-action="lead-status" data-id="${l.id}">
                ${[['nouveau','Nouveau'],['contacte','Contacté'],['converti','Converti'],['archive','Archivé']].map(([v, lbl]) => `<option value="${v}" ${l.status === v ? 'selected' : ''}>${lbl}</option>`).join('')}
              </select>
            </td>
            <td data-label="${isAr ? 'إجراءات' : 'Actions'}" class="tr card-actions">
              <a class="btn btn-success btn-sm" href="${whatsappLink(l.phone)}" target="_blank" rel="noopener">WA</a>
              <button class="btn btn-primary btn-sm" data-action="lead-to-devis" data-id="${l.id}">→ Devis</button>
              <button class="btn btn-danger btn-sm" data-action="delete-lead" data-id="${l.id}">🗑️</button>
            </td>
          </tr>`).join('') || `<tr><td colspan="7" class="tc muted" style="padding:30px;">Aucune demande pour le moment.</td></tr>`}
      </tbody>
    </table>
  </div>`;
}

function renderInvestorTab(state, isAr) {
  const { settings, products, clients, documents, projects, expenses } = state;
  const factures = documents.filter(d => d.docType === 'facture');
  const devis = documents.filter(d => d.docType === 'devis');
  const totalInvoiced = factures.reduce((s, d) => s + Number(d.totalTtc || 0), 0);
  const totalPaid = factures.reduce((s, d) => s + Number(d.paidAmount || 0), 0);
  const totalExp = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const stockBuy = products.reduce((s, p) => s + Number(p.buyPrice || 0) * Number(p.stock || 0), 0);
  const stockSell = products.reduce((s, p) => s + Number(p.sellPrice || 0) * Number(p.stock || 0), 0);
  const goalPct = Math.min(100, Math.round((totalInvoiced / Math.max(1, Number(settings.investorGoalDh || 1))) * 100));

  return `
  <div class="leader-box mb-4">
    <div>
      <div class="leader-avatar">${esc((settings.managerName || 'A').charAt(0).toUpperCase())}</div>
      <h2 style="font-size:22px;">${esc(settings.companyName)} — ${esc(settings.managerName)}</h2>
      <div style="color:#FFA25C;font-weight:700;margin-top:4px;">${isAr ? esc(settings.managerRoleAr) : esc(settings.managerRoleFr)}</div>
    </div>
    <div>
      <p style="color:#CBD5E1;font-size:14px;margin-bottom:16px;">${isAr
        ? 'هذا الملف التنفيذي يجمع الأرقام الحقيقية من نظام الإدارة (المداخيل، المصاريف، قيمة المخزون، خطة التوسع) لعرضها بوضوح وثقة أمام أي مموّل أو مستثمر.'
        : 'Rapport exécutif temps réel prêt à être présenté et imprimé en PDF pour tout investisseur, partenaire ou organisme de financement.'}</p>
      <button class="btn btn-primary btn-lg" data-action="print-investor">🖨️ ${isAr ? 'استخراج الدوسييه التنفيذي PDF' : 'Imprimer Dossier Investisseur PDF'}</button>
    </div>
  </div>

  <div class="kpi-grid">
    <div class="kpi-card" style="--kpi-color:#FD6A02;">
      <div class="kpi-label">Objectif Financement</div>
      <div class="kpi-val">${fmtMoney(settings.investorGoalDh, 'DH', false)}</div>
      <div class="progress mt-2"><span style="width:${goalPct}%;"></span></div>
      <div class="kpi-sub mt-2">${goalPct}% atteint en CA facturé</div>
    </div>
    <div class="kpi-card" style="--kpi-color:#059669;">
      <div class="kpi-label">Solde Net</div>
      <div class="kpi-val text-success">${fmtMoney(totalPaid - totalExp, 'DH', false)}</div>
      <div class="kpi-sub">Encaissé − Dépenses</div>
    </div>
    <div class="kpi-card" style="--kpi-color:#2563EB;">
      <div class="kpi-label">Valeur Stock (Achat)</div>
      <div class="kpi-val">${fmtMoney(stockBuy, 'DH', false)}</div>
      <div class="kpi-sub">Potentiel vente : ${fmtMoney(stockSell, 'DH', false)}</div>
    </div>
    <div class="kpi-card" style="--kpi-color:#7C3AED;">
      <div class="kpi-label">Clients &amp; Projets</div>
      <div class="kpi-val">${clients.length} / ${projects.length}</div>
      <div class="kpi-sub">${devis.length} devis émis</div>
    </div>
  </div>`;
}

function renderSettingsTab(state, ui, isAr) {
  const s = state.settings;
  const creds = getSupabaseCreds();
  const user = ui.supabaseUser;

  return `
  <div class="form-grid" style="align-items:start;">
    <div class="card">
      <div class="card-title"><span>${isAr ? 'معلومات الشركة والوثائق الرسمية' : 'Informations Entreprise & Mentions Légales (Maroc)'}</span></div>
      <form id="settings-form" class="form-grid">
        <div class="field"><label>Nom de la marque</label><input class="input" name="companyName" value="${esc(s.companyName)}"/></div>
        <div class="field"><label>Gestionnaire / Expert</label><input class="input" name="managerName" value="${esc(s.managerName)}"/></div>
        <div class="field"><label>Tél / WhatsApp</label><input class="input" dir="ltr" name="phone" value="${esc(s.phone)}"/></div>
        <div class="field"><label>Email</label><input class="input" name="email" value="${esc(s.email)}"/></div>
        <div class="field"><label>Ville</label><input class="input" name="city" value="${esc(s.city)}"/></div>
        <div class="field"><label>Site web</label><input class="input" name="website" value="${esc(s.website)}"/></div>
        <div class="field col-span-full"><label>Adresse complète</label><input class="input" name="address" value="${esc(s.address)}"/></div>
        <div class="field"><label>ICE (15 chiffres)</label><input class="input" name="ice" value="${esc(s.ice)}"/></div>
        <div class="field"><label>Identifiant Fiscal (IF)</label><input class="input" name="ifId" value="${esc(s.ifId)}"/></div>
        <div class="field"><label>RC</label><input class="input" name="rc" value="${esc(s.rc)}"/></div>
        <div class="field"><label>Taxe Professionnelle (TP)</label><input class="input" name="patente" value="${esc(s.patente)}"/></div>
        <div class="field"><label>Banque</label><input class="input" name="bankName" value="${esc(s.bankName)}"/></div>
        <div class="field"><label>RIB</label><input class="input" name="rib" value="${esc(s.rib)}"/></div>
        <div class="field"><label>TVA par défaut (%)</label><input class="input" type="number" name="defaultTva" value="${esc(s.defaultTva)}" min="0" max="30"/></div>
        <div class="field"><label>Objectif Investisseur (DH)</label><input class="input" type="number" name="investorGoalDh" value="${esc(s.investorGoalDh)}"/></div>
        <div class="field col-span-full"><label>Note de garantie (bas de page Devis/Facture)</label><textarea class="textarea" name="warrantyNote">${esc(s.warrantyNote)}</textarea></div>
        <div class="col-span-full tr"><button type="submit" class="btn btn-primary">💾 ${isAr ? 'حفظ الإعدادات' : 'Enregistrer les paramètres'}</button></div>
      </form>
    </div>

    <div style="display:flex;flex-direction:column;gap:16px;">
      <div class="card">
        <div class="card-title">
          <span>☁️ Supabase Cloud &amp; ${isAr ? 'الحماية' : 'Sécurité'}</span>
          <span class="badge badge-green">🔒 ${isAr ? 'متصل' : 'Connecté'}</span>
        </div>
        <div style="font-size:13.5px;margin-bottom:12px;">
          ✅ ${isAr ? 'مسجّل الدخول بحساب:' : 'Connecté en tant que :'}<br/>
          <strong class="ltr-num">${esc(user.email)}</strong>
        </div>
        <div class="flex flex-wrap gap-2">
          <button class="btn btn-primary btn-sm" data-action="sync-push">↑ ${isAr ? 'رفع للسحابة' : 'Envoyer vers Cloud'}</button>
          <button class="btn btn-outline btn-sm" data-action="sync-pull">↓ ${isAr ? 'جلب من السحابة' : 'Charger depuis Cloud'}</button>
          <button class="btn btn-danger btn-sm" data-action="sb-logout">🚪 ${isAr ? 'تسجيل الخروج' : 'Déconnexion'}</button>
        </div>
        ${state.lastSync ? `<div class="muted mt-2" style="font-size:11.5px;">${isAr ? 'آخر مزامنة:' : 'Dernière sync :'} ${esc(new Date(state.lastSync).toLocaleString('fr-FR'))}</div>` : ''}

        <details style="margin-top:16px;border-top:1px solid var(--border);padding-top:12px;">
          <summary style="cursor:pointer;font-size:12.5px;font-weight:700;color:var(--muted);">⚙️ ${isAr ? 'إعدادات تقنية متقدمة (URL / Key)' : 'Configuration technique avancée (URL / Key)'}</summary>
          <form id="supabase-config-form" class="flex mt-3" style="flex-direction:column;gap:10px;">
            <div class="field"><label>Supabase Project URL</label><input class="input" name="url" placeholder="https://xxxx.supabase.co" value="${esc(creds.url)}"/></div>
            <div class="field"><label>Supabase Publishable / Anon Key</label><input class="input" name="anonKey" placeholder="sb_publishable_..." value="${esc(creds.anonKey)}"/></div>
            <button type="submit" class="btn btn-dark btn-sm">🔗 ${isAr ? 'تحديث الربط' : 'Mettre à jour'}</button>
          </form>
        </details>
      </div>

      <div class="card">
        <div class="card-title"><span>💾 ${isAr ? 'النسخ الاحتياطي والاستعادة (JSON)' : 'Sauvegarde & Restauration (JSON)'}</span></div>
        <div class="flex flex-wrap gap-2">
          <button class="btn btn-outline btn-sm" data-action="export-json">⬇️ ${isAr ? 'تحميل نسخة JSON' : 'Exporter Backup JSON'}</button>
          <label class="btn btn-outline btn-sm" style="cursor:pointer;">
            ⬆️ ${isAr ? 'استيراد JSON' : 'Importer JSON'}
            <input type="file" id="import-json-input" accept=".json" class="hidden"/>
          </label>
        </div>
      </div>
    </div>
  </div>`;
}
