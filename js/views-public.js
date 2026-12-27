/**
 * Public Showcase & Investor/Funder Portal (Mobile-First, Zero Private Data Leak)
 * Supports grouping & sorting catalog prices by Type (Solar/4G, Wi-Fi, Analog, IP...) or Brand.
 */
import { CATEGORIES, CATEGORY_MAP, SUBTYPES, SUBTYPE_MAP } from './config.js';
import { esc, fmtMoney, groupAndSortProducts } from './utils.js';

export function renderPublicPortal(state, ui) {
  const { settings, products } = state;
  const isAr = settings.lang === 'ar';
  const activeCat = ui.pubCategory || 'cameras';
  const activeSub = ui.pubSubType || 'all';
  const groupBy = ui.pubGroupBy || 'subType';
  const sortBy = ui.pubSortBy || 'custom';
  const search = (ui.pubSearch || '').trim().toLowerCase();
  const isAuthed = Boolean(ui.supabaseUser);

  const activeProducts = products.filter(p => p.active !== false);
  const availSubtypes = activeCat === 'all'
    ? []
    : SUBTYPES.filter(s => s.cat === activeCat && activeProducts.some(p => p.subType === s.id));

  // Order sub-type filter chips according to user's saved groupOrder
  const gOrder = Array.isArray(settings.groupOrder) ? settings.groupOrder : [];
  availSubtypes.sort((a, b) => {
    const ia = gOrder.indexOf(a.id); const ib = gOrder.indexOf(b.id);
    return (ia >= 0 ? ia : 999) - (ib >= 0 ? ib : 999);
  });

  const filtered = activeProducts.filter(p => {
    const matchCat = activeCat === 'all' || p.category === activeCat;
    const matchSub = activeSub === 'all' || p.subType === activeSub;
    const matchQ = !search ||
      p.ref.toLowerCase().includes(search) ||
      p.designation.toLowerCase().includes(search) ||
      (p.brand || '').toLowerCase().includes(search) ||
      (p.specs || '').toLowerCase().includes(search) ||
      (SUBTYPE_MAP[p.subType]?.labelAr || '').toLowerCase().includes(search) ||
      (SUBTYPE_MAP[p.subType]?.labelFr || '').toLowerCase().includes(search);
    return matchCat && matchSub && matchQ;
  });

  const groups = groupAndSortProducts(filtered, {
    groupBy: activeCat === 'all' && groupBy === 'subType' && !search ? 'category' : groupBy,
    sortBy,
    groupOrder: settings.groupOrder || [],
    subtypeMap: SUBTYPE_MAP,
    categoryMap: CATEGORY_MAP,
    lang: settings.lang
  });

  return `
  <div class="pub-shell has-mobile-bottom">
    <nav class="pub-nav">
      <div class="pub-nav-inner">
        <a href="#top" class="flex items-center gap-2 pub-brand-link">
          <img src="assets/logo-light.png" alt="I SEE YOU TECH" class="pub-logo"/>
        </a>
        <div class="pub-links">
          <a href="#vision">${isAr ? 'خطة المشروع' : 'Feuille de route'}</a>
          <a href="#catalogue">${isAr ? 'الكتالوج' : 'Catalogue'}</a>
          <a href="#contact">${isAr ? 'طلب عرض سعر' : 'Devis gratuit'}</a>
        </div>
        <div class="flex items-center gap-2 pub-nav-actions">
          <button class="btn btn-outline btn-sm" data-action="toggle-lang" aria-label="Language">${isAr ? 'FR' : 'AR'}</button>
          <button class="btn btn-dark btn-sm pub-admin-btn" data-action="go-admin">
            <span>${isAuthed ? '⚙️' : '🔐'}</span>
            <span class="pub-admin-label">${isAr ? 'الإدارة' : 'Admin'}</span>
          </button>
          <button class="btn btn-outline btn-sm mobile-menu-btn" data-action="toggle-pub-menu" aria-label="Menu">☰</button>
        </div>
      </div>
      <div class="pub-mobile-menu ${ui.pubMenuOpen ? 'open' : ''}">
        <a href="#vision" data-action="close-pub-menu">🗺️ ${isAr ? 'خطة المشروع' : 'Feuille de route'}</a>
        <a href="#catalogue" data-action="close-pub-menu">📦 ${isAr ? 'الكتالوج والأسعار' : 'Catalogue & Tarifs'}</a>
        <a href="#contact" data-action="close-pub-menu">📩 ${isAr ? 'طلب عرض سعر مجاني' : 'Demander un devis gratuit'}</a>
        <button class="btn btn-dark" style="width:100%;margin-top:6px;" data-action="go-admin">${isAuthed ? '⚙️' : '🔐'} ${isAr ? 'دخول لوحة الإدارة' : 'Accéder à l’Espace Gestion'}</button>
      </div>
    </nav>

    <section class="hero" id="top">
      <div class="container hero-grid">
        <div class="hero-copy">
          <div class="hero-pill">● ${esc(settings.city)} • ${esc(settings.region)} — ${isAr ? 'بوابة المستثمر والزبناء' : 'Portail Projet & Investisseurs'}</div>
          <h1>${isAr
            ? 'حلول ذكية في <span>المراقبة، الشبكات</span> والطاقة الشمسية بسوس ماسة'
            : 'Votre partenaire <span>Sécurité, Réseaux</span> &amp; Solaire à Agadir'}</h1>
          <p>${isAr
            ? 'مشروع متعدد الخدمات ينطلق بقوة في كاميرات المراقبة الاحترافية ويتوسع تدريجياً نحو الشبكات، أنظمة الإنذار، والطاقة والضخ الشمسي الفلاحي تحت إدارة تقنية وإدارية منظمة.'
            : 'I SEE YOU TECH démarre avec un cœur de métier rentable en vidéosurveillance (HD/IP/4G solaire) et déploie une offre multi-services évolutive vers les réseaux Wi-Fi Pro, la sécurité électronique et le solaire agricole.'}</p>
          <div class="hero-cta-group">
            <a href="#contact" class="btn btn-primary btn-lg">📩 ${isAr ? 'اطلب Devis مجاني' : 'Demander un devis gratuit'}</a>
            <button class="btn btn-outline btn-lg hero-sec-btn" data-action="${isAuthed ? 'print-investor' : 'go-admin'}">
              ${isAuthed ? '📊' : '🔐'} ${isAr ? (isAuthed ? 'ملف المستثمر PDF' : 'دخول الإدارة المحمية') : (isAuthed ? 'Dossier Investisseur PDF' : 'Espace Admin sécurisé')}
            </button>
          </div>
        </div>
        <div class="hero-card">
          <div class="flex items-center justify-between gap-2">
            <strong class="hero-card-title">${isAr ? 'مؤشرات العرض المباشرة' : 'Offre & Couverture'}</strong>
            <span class="badge badge-orange">${isAr ? 'مباشر' : 'LIVE'}</span>
          </div>
          <div class="hero-stats">
            <div class="hero-stat">
              <strong>${activeProducts.length}</strong>
              <span>${isAr ? 'منتج متوفر' : 'Références'}</span>
            </div>
            <div class="hero-stat">
              <strong>9</strong>
              <span>${isAr ? 'تصنيفات تقنية' : 'Catégories'}</span>
            </div>
            <div class="hero-stat">
              <strong>12 ${isAr ? 'شهراً' : 'mois'}</strong>
              <span>${isAr ? 'ضمان المعدات' : 'Garantie'}</span>
            </div>
            <div class="hero-stat">
              <strong>24/7</strong>
              <span>${isAr ? 'مراقبة بالهاتف' : 'Suivi mobile'}</span>
            </div>
          </div>
          <div class="hero-manager">
            <span>👤 ${esc(settings.managerName)} — ${isAr ? esc(settings.managerRoleAr) : esc(settings.managerRoleFr)}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="pub-section pub-section-alt" id="vision">
      <div class="container">
        <div class="sec-head">
          <div class="sec-kicker">${isAr ? 'للممولين والمستثمرين' : 'Pour les Investisseurs & Partenaires'}</div>
          <h2>${isAr ? 'خارطة طريق النمو والتوسع' : 'Feuille de route en 3 phases'}</h2>
          <p>${isAr ? 'خطة تنفيذية واقعية تُظهر بوضوح كيف يُستثمر رأس المال في كل مرحلة.' : 'Une stratégie claire, mesurable et pilotée numériquement via cette plateforme de gestion.'}</p>
        </div>
        <div class="grid-3 mb-4">
          <div class="roadmap-card">
            <div class="phase">${isAr ? 'المرحلة 1' : 'Phase 1'}</div>
            <h3>${isAr ? 'الانطلاق بالكاميرات والسيولة السريعة' : 'Traction Vidéosurveillance & 4G Solaire'}</h3>
            <ul>
              <li>✓ ${isAr ? 'تركيب كاميرات HD / IP / ColorVu' : 'Installation HD / IP / ColorVu pour commerces & villas'}</li>
              <li>✓ ${isAr ? 'كاميرات 4G شمسية للضيعات والأوراش' : 'Kits 4G solaires pour fermes & chantiers isolés'}</li>
              <li>✓ ${isAr ? 'إصدار Devis و Facture رقمياً وتتبع الأرباح' : 'Gestion digitale devis, factures, stock & marges'}</li>
            </ul>
          </div>
          <div class="roadmap-card" style="border-top-color:#2563EB;">
            <div class="phase" style="color:#2563EB;">${isAr ? 'المرحلة 2' : 'Phase 2'}</div>
            <h3>${isAr ? 'الشبكات والإنذار وعقود الصيانة' : 'Réseaux Pro, Alarmes & Contrats SAV'}</h3>
            <ul>
              <li>✓ ${isAr ? 'تجهيز الفنادق والمقاهي بالواي فاي الاحترافي' : 'Wi-Fi Pro Omada/UniFi pour hôtels, cafés & riads'}</li>
              <li>✓ ${isAr ? 'أنظمة الإنذار والتحكم في الدخول' : 'Alarmes Ajax / AX Pro & contrôle d’accès RFID'}</li>
              <li>✓ ${isAr ? 'عقود صيانة شهرية وسنوية متكررة' : 'Revenus récurrents via contrats de maintenance'}</li>
            </ul>
          </div>
          <div class="roadmap-card" style="border-top-color:#059669;">
            <div class="phase" style="color:#059669;">${isAr ? 'المرحلة 3' : 'Phase 3'}</div>
            <h3>${isAr ? 'الطاقة الشمسية والضخ الفلاحي' : 'Énergie Photovoltaïque & Pompage Solaire'}</h3>
            <ul>
              <li>✓ ${isAr ? 'الألواح والأنفرترات الهجينة والبطاريات' : 'Installations hybrides & stockage lithium'}</li>
              <li>✓ ${isAr ? 'الضخ الشمسي لاشتوكة وتارودانت وتيزنيت' : 'Pompage solaire agricole Souss-Massa'}</li>
              <li>✓ ${isAr ? 'الهدف: التوسع والنمو المستدام في جهة سوس ماسة' : 'Objectif : croissance et expansion durable dans la région Souss-Massa'}</li>
            </ul>
          </div>
        </div>

        <div class="leader-box mt-6">
          <div>
            <div class="leader-avatar">${esc((settings.managerName || 'A').charAt(0).toUpperCase())}</div>
            <h3 style="font-size:22px;font-weight:800;">${esc(settings.managerName)}</h3>
            <div style="color:#FFA25C;font-weight:700;font-size:13.5px;margin-top:3px;">${isAr ? esc(settings.managerRoleAr) : esc(settings.managerRoleFr)}</div>
            <div style="color:#94A3B8;font-size:12.5px;margin-top:8px;">📍 ${esc(settings.serviceZone)}</div>
          </div>
          <div>
            <h4 style="font-size:18px;margin-bottom:10px;">${isAr ? 'إدارة شفافة ومنظمة من اليوم الأول' : 'Une gouvernance transparente & digitale'}</h4>
            <p style="color:#CBD5E1;font-size:14px;margin-bottom:18px;">${isAr
              ? 'يتابع المستثمر أو المموّل أداء المشروع بأرقام حقيقية: الفواتير المؤداة، المصاريف، هامش الربح في كل منتج، وتقدم كل ورش تركيب. لوحة الإدارة محمية بحساب خاص عبر Supabase Auth.'
              : 'Chaque devis, facture, dépense, marge et chantier est tracé en temps réel dans un espace sécurisé par Supabase Auth. Les rapports exécutifs PDF sont réservés à la direction.'}</p>
            <div class="leader-cta-group">
              <button class="btn btn-primary" data-action="go-admin">${isAuthed ? '⚙️' : '🔐'} ${isAr ? (isAuthed ? 'لوحة الإدارة' : 'دخول الإدارة المحمية') : (isAuthed ? 'Espace Admin' : 'Connexion Espace Admin')}</button>
              <a href="#contact" class="btn btn-outline" style="background:transparent;color:#FFF;border-color:#475569;">📩 ${isAr ? 'اطلب الدوسييه الاستثماري' : 'Demander le dossier'}</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="pub-section" id="catalogue">
      <div class="container">
        <div class="sec-head">
          <div class="sec-kicker">${isAr ? 'الكتالوج الحي والأثمنة' : 'Catalogue & Tarifs'}</div>
          <h2>${isAr ? 'المنتجات مرتبة حسب النوع والسعر' : 'Produits classés par type & gamme de prix'}</h2>
          <p>${isAr ? 'اختر الفئة ونوع الكاميرا (شمسي / 4G SIM، Wi-Fi، ملون، IP...) وقارن الأثمنة مباشرة.' : 'Filtrez par type (Solaire 4G, Wi-Fi, ColorVu, IP PoE...) et comparez les tarifs en direct.'}</p>
        </div>

        <div class="cat-pills">
          <button class="cat-pill ${activeCat === 'all' ? 'active' : ''}" data-pub-cat="all">📦 ${isAr ? 'الكل' : 'Tous'} (${activeProducts.length})</button>
          ${CATEGORIES.map(c => `<button class="cat-pill ${activeCat === c.id ? 'active' : ''}" data-pub-cat="${c.id}">${c.icon} ${isAr ? esc(c.labelAr) : esc(c.shortFr)}</button>`).join('')}
        </div>

        ${availSubtypes.length ? `
        <div class="subtype-pills">
          <button class="subtype-pill ${activeSub === 'all' ? 'active' : ''}" data-pub-sub="all">${isAr ? 'كل الأنواع' : 'Tous types'}</button>
          ${availSubtypes.map(st => `<button class="subtype-pill ${activeSub === st.id ? 'active' : ''}" data-pub-sub="${st.id}">${st.icon} ${isAr ? esc(st.labelAr) : esc(st.labelFr)}</button>`).join('')}
        </div>` : ''}

        <div class="catalog-controls">
          <input class="input" id="pub-search-input" type="search" value="${esc(ui.pubSearch || '')}" placeholder="${isAr ? 'ابحث بالاسم أو الماركة أو المرجع...' : 'Rechercher réf., marque, modèle...'}"/>
          <select class="select" id="pub-groupby-select" aria-label="${isAr ? 'التجميع حسب' : 'Grouper par'}">
            <option value="subType" ${groupBy === 'subType' ? 'selected' : ''}>${isAr ? 'تجميع: حسب النوع' : 'Grouper : Par Type'}</option>
            <option value="brand" ${groupBy === 'brand' ? 'selected' : ''}>${isAr ? 'تجميع: حسب الماركة' : 'Grouper : Par Marque'}</option>
            <option value="none" ${groupBy === 'none' ? 'selected' : ''}>${isAr ? 'عرض موحّد' : 'Liste directe'}</option>
          </select>
          <select class="select" id="pub-sortby-select" aria-label="${isAr ? 'الترتيب حسب' : 'Trier par'}">
            <option value="custom" ${sortBy === 'custom' ? 'selected' : ''}>${isAr ? 'الترتيب: المختار' : 'Tri : Personnalisé'}</option>
            <option value="price_asc" ${sortBy === 'price_asc' ? 'selected' : ''}>${isAr ? 'السعر: الأرخص أولاً' : 'Prix : Croissant ↑'}</option>
            <option value="price_desc" ${sortBy === 'price_desc' ? 'selected' : ''}>${isAr ? 'السعر: الأغلى أولاً' : 'Prix : Décroissant ↓'}</option>
            <option value="brand" ${sortBy === 'brand' ? 'selected' : ''}>${isAr ? 'الماركة (أ-ي)' : 'Marque (A–Z)'}</option>
          </select>
        </div>

        ${groups.length ? groups.map(g => `
          <div class="catalog-group">
            ${groupBy !== 'none' ? `
              <div class="catalog-group-head" style="--grp-color:${g.color || '#FD6A02'};">
                <div class="flex items-center gap-2">
                  <span class="grp-icon">${g.icon || '📦'}</span>
                  <strong>${esc(g.label)}</strong>
                </div>
                <div class="flex items-center gap-2">
                  <span class="badge badge-slate ltr-num">${g.items.length}</span>
                  <span class="badge badge-orange ltr-num">${fmtMoney(Math.min(...g.items.map(x => Number(x.sellPrice || 0))), 'DH', false)} – ${fmtMoney(Math.max(...g.items.map(x => Number(x.sellPrice || 0))), 'DH', false)}</span>
                </div>
              </div>` : ''}
            <div class="grid-4 prod-grid-mobile">
              ${g.items.map(p => `
                <div class="pub-prod-card">
                  <div class="pub-prod-img">
                    ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.ref)}" loading="lazy"/>` : '<span class="muted">—</span>'}
                  </div>
                  <div class="pub-prod-body">
                    <div class="pub-prod-ref">${esc(p.brand)} • ${esc(p.ref)}</div>
                    <div class="pub-prod-title">${esc(p.designation)}</div>
                    <div class="muted pub-prod-specs">${esc(p.specs)}</div>
                    <div class="pub-prod-price">${fmtMoney(p.sellPrice)}</div>
                    ${p.marketMin > 0 && p.marketMax > 0 ? `<div class="pub-market-tag">${isAr ? 'السوق:' : 'Marché:'} <span class="ltr-num">${fmtMoney(p.marketMin, '', false)}–${fmtMoney(p.marketMax, 'DH', false)}</span></div>` : ''}
                  </div>
                </div>`).join('')}
            </div>
          </div>`).join('') : `<p class="tc muted mt-4">${isAr ? 'لا توجد نتائج مطابقة.' : 'Aucun produit trouvé.'}</p>`}
      </div>
    </section>

    <section class="pub-section pub-section-alt" id="contact">
      <div class="container" style="max-width:820px;">
        <div class="sec-head">
          <div class="sec-kicker">${isAr ? 'تواصل معنا' : 'Demande de Devis'}</div>
          <h2>${isAr ? 'اطلب معاينة تقنية أو عرض سعر مجاني' : 'Visite technique & devis gratuit'}</h2>
          <p>${isAr ? 'أرسل طلبك ليظهر مباشرة في لوحة تسيير أيوب لمتابعته بسرعة.' : 'Votre demande est enregistrée directement dans Supabase pour une réponse rapide.'}</p>
        </div>
        <div class="card">
          <form id="public-lead-form" class="form-grid">
            <div class="field">
              <label>${isAr ? 'الاسم الكامل / الشركة *' : 'Nom complet / Entreprise *'}</label>
              <input class="input" name="name" required placeholder="${isAr ? 'مثال: متجر الأمل' : 'Ex: Café Atlas Agadir'}"/>
            </div>
            <div class="field">
              <label>${isAr ? 'رقم الهاتف / واتساب *' : 'Téléphone / WhatsApp *'}</label>
              <input class="input" dir="ltr" type="tel" name="phone" required placeholder="+212 6 XX XX XX XX"/>
            </div>
            <div class="field">
              <label>${isAr ? 'المدينة / المنطقة' : 'Ville / Zone'}</label>
              <input class="input" name="city" value="Agadir"/>
            </div>
            <div class="field">
              <label>${isAr ? 'الخدمة المطلوبة' : 'Service souhaité'}</label>
              <select class="select" name="service">
                <option>Vidéosurveillance HD/IP</option>
                <option>Caméras Solaires 4G</option>
                <option>Réseaux & Wi-Fi Pro</option>
                <option>Alarmes & Contrôle d'accès</option>
                <option>Énergie & Pompage Solaire</option>
                <option>Maintenance / SAV</option>
              </select>
            </div>
            <div class="field col-span-full">
              <label>${isAr ? 'نوع المكان' : 'Type de lieu'}</label>
              <select class="select" name="placeType">
                <option>Commerce / Café / Hôtel</option>
                <option>Maison / Villa</option>
                <option>Ferme / Terrain agricole</option>
                <option>Entreprise / Entrepôt</option>
                <option>Immeuble / Bureau</option>
              </select>
            </div>
            <div class="field col-span-full">
              <label>${isAr ? 'تفاصيل الطلب' : 'Détails de votre besoin'}</label>
              <textarea class="textarea" name="message" placeholder="${isAr ? 'عدد الكاميرات التقريبي أو المساحة أو أي ملاحظة...' : 'Ex: Besoin de 6 caméras extérieures + enregistreur...' }"></textarea>
            </div>
            <div class="col-span-full lead-submit-row">
              <span class="muted" style="font-size:13px;">📞 <span class="ltr-num">${esc(settings.phone)}</span> • ${esc(settings.email)}</span>
              <button type="submit" class="btn btn-primary btn-lg">📩 ${isAr ? 'إرسال طلب العرض' : 'Envoyer la demande'}</button>
            </div>
          </form>
        </div>
      </div>
    </section>

    <footer class="pub-footer">
      <div class="container flex justify-between items-center flex-wrap gap-3">
        <div>
          <strong style="color:#FFF;">${esc(settings.companyName)}</strong> — ${isAr ? esc(settings.taglineAr) : esc(settings.taglineFr)}
          <div style="font-size:12px;margin-top:4px;">${esc(settings.address)} • <span class="ltr-num">${esc(settings.phone)}</span></div>
        </div>
        <div style="font-size:12px;">
          <button style="background:none;border:none;color:#FFA25C;cursor:pointer;font-weight:700;" data-action="go-admin">${isAuthed ? '⚙️' : '🔐'} ${isAr ? 'الإدارة' : 'Admin'}</button>
        </div>
      </div>
    </footer>

    <nav class="mobile-bottom-nav no-print" aria-label="Navigation mobile">
      <a href="#top"><span>🏠</span><small>${isAr ? 'الرئيسية' : 'Accueil'}</small></a>
      <a href="#vision"><span>🗺️</span><small>${isAr ? 'الخطة' : 'Plan'}</small></a>
      <a href="#catalogue"><span>📦</span><small>${isAr ? 'الكتالوج' : 'Catalogue'}</small></a>
      <a href="#contact"><span>📩</span><small>${isAr ? 'عرض سعر' : 'Devis'}</small></a>
      <button data-action="go-admin"><span>${isAuthed ? '⚙️' : '🔐'}</span><small>${isAr ? 'الإدارة' : 'Admin'}</small></button>
    </nav>
  </div>`;
}
