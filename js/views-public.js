/**
 * Public Showcase & Investor/Funder Portal (Mobile-First, Zero Private Data Leak)
 */
import { CATEGORIES } from './config.js';
import { esc, fmtMoney } from './utils.js';

export function renderPublicPortal(state, ui) {
  const { settings, products } = state;
  const isAr = settings.lang === 'ar';
  const activeCat = ui.pubCategory || 'cameras';
  const search = (ui.pubSearch || '').trim().toLowerCase();
  const isAuthed = Boolean(ui.supabaseUser);

  const activeProducts = products.filter(p => p.active !== false);
  const shown = activeProducts.filter(p => {
    const matchCat = activeCat === 'all' || p.category === activeCat;
    const matchQ = !search || p.ref.toLowerCase().includes(search) || p.designation.toLowerCase().includes(search) || (p.brand || '').toLowerCase().includes(search);
    return matchCat && matchQ;
  }).slice(0, search || activeCat !== 'all' ? 40 : 12);

  const services = [
    { icon: '📹', tFr: 'Vidéosurveillance HD / IP / 4K', tAr: 'كاميرات المراقبة HD و IP و 4K', dFr: 'Installation Hikvision, Dahua & HiLook avec vision nocturne couleur (ColorVu) et accès smartphone 24/7.', dAr: 'تركيب كاميرات هيكفيجن وداهوا مع رؤية ليلية ملونة ومتابعة مباشرة عبر الهاتف 24/7.' },
    { icon: '📡', tFr: 'Caméras Solaires & 4G Autonomes', tAr: 'كاميرات شمسية و 4G للمناطق المعزولة', dFr: 'Solutions autonomes sans électricité ni Wi-Fi pour fermes agricoles, chantiers et terrains à Souss-Massa.', dAr: 'حلول مستقلة بدون كهرباء أو واي فاي للضيعات الفلاحية والأوراش بسوس ماسة.' },
    { icon: '🌐', tFr: 'Réseaux, Wi-Fi Pro & CPE', tAr: 'الشبكات والواي فاي الاحترافي و CPE', dFr: 'Routeurs, switchs PoE, points d’accès Omada/UniFi et liaisons sans fil point-à-point longue portée.', dAr: 'أجهزة راوتر، سويتشات PoE، نقاط وصول وهوائيات الربط عن بُعد للمنازل والمقاولات.' },
    { icon: '🔐', tFr: "Alarmes & Contrôle d'Accès", tAr: 'الإنذار والتحكم في الدخول والإنترفون', dFr: 'Alarmes Ajax / Hikvision AX Pro, visiophones IP, lecteurs de badges RFID et interphonie.', dAr: 'أنظمة إنذار ذكية، فيزيوفون IP، أجهزة البصمة والبطاقة RFID.' },
    { icon: '☀️', tFr: 'Énergie & Pompage Solaire', tAr: 'الطاقة الشمسية والضخ الفلاحي', dFr: 'Panneaux photovoltaïques, onduleurs hybrides, batteries lithium et pompage solaire pour l’agriculture.', dAr: 'ألواح شمسية، محولات هجينة، بطاريات ليثيوم وأنظمة ضخ شمسي للضيعات.' },
    { icon: '🛠️', tFr: 'Câblage, Maintenance & SAV', tAr: 'الكابلات والصيانة وخدمة ما بعد البيع', dFr: 'Baies 19", câblage Cat6/coaxial propre, visites techniques gratuites et contrats de maintenance.', dAr: 'خزائن شبكات، تمديد احترافي، معاينات مجانية وعقود صيانة دورية.' }
  ];

  return `
  <div class="pub-shell has-mobile-bottom">
    <nav class="pub-nav">
      <div class="pub-nav-inner">
        <a href="#top" class="flex items-center gap-2 pub-brand-link">
          <img src="assets/logo-light.png" alt="I SEE YOU TECH" class="pub-logo"/>
        </a>
        <div class="pub-links">
          <a href="#services">${isAr ? 'الخدمات' : 'Services'}</a>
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
        <a href="#services" data-action="close-pub-menu">🛠️ ${isAr ? 'الخدمات' : 'Services'}</a>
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
              <span>${isAr ? 'مرجع ومنتج متوفر' : 'Références catalogue'}</span>
            </div>
            <div class="hero-stat">
              <strong>9</strong>
              <span>${isAr ? 'أقطاب وتصنيفات تقنية' : 'Catégories techniques'}</span>
            </div>
            <div class="hero-stat">
              <strong>12 ${isAr ? 'شهراً' : 'mois'}</strong>
              <span>${isAr ? 'ضمان على المعدات' : 'Garantie matériel'}</span>
            </div>
            <div class="hero-stat">
              <strong>24/7</strong>
              <span>${isAr ? 'مراقبة عبر الهاتف' : 'Suivi smartphone'}</span>
            </div>
          </div>
          <div class="hero-manager">
            <span>👤 ${esc(settings.managerName)} — ${isAr ? esc(settings.managerRoleAr) : esc(settings.managerRoleFr)}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="pub-section" id="services">
      <div class="container">
        <div class="sec-head">
          <div class="sec-kicker">${isAr ? 'ماذا نقدّم؟' : 'Nos Pôles d’Expertise'}</div>
          <h2>${isAr ? 'خدمات متكاملة مطلوبة بقوة في أكادير والنواحي' : 'Une offre multi-services adaptée au marché Souss-Massa'}</h2>
          <p>${isAr ? 'بنية تجارية واضحة تضمن تدفقاً مالياً سريعاً عبر الكاميرات وتوسعاً مدروساً نحو الطاقة والحلول الذكية.' : 'Modèle inspiré des intégrateurs leaders de la région : rentabilité rapide sur la vidéosurveillance et montée en gamme progressive.'}</p>
        </div>
        <div class="grid-3">
          ${services.map(s => `
            <div class="service-card">
              <div class="service-icon">${s.icon}</div>
              <h3>${isAr ? s.tAr : s.tFr}</h3>
              <p>${isAr ? s.dAr : s.dFr}</p>
            </div>`).join('')}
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
            <div class="phase">${isAr ? 'المرحلة 1 • الأشهر 1 - 6' : 'Phase 1 • Mois 1 – 6'}</div>
            <h3>${isAr ? 'الانطلاق بالكاميرات والسيولة السريعة' : 'Traction Vidéosurveillance & 4G Solaire'}</h3>
            <ul>
              <li>✓ ${isAr ? 'تركيب كاميرات HD / IP / ColorVu' : 'Installation HD / IP / ColorVu pour commerces & villas'}</li>
              <li>✓ ${isAr ? 'كاميرات 4G شمسية للضيعات والأوراش' : 'Kits 4G solaires pour fermes & chantiers isolés'}</li>
              <li>✓ ${isAr ? 'إصدار Devis و Facture رقمياً وتتبع الأرباح' : 'Gestion digitale devis, factures, stock & marges'}</li>
            </ul>
          </div>
          <div class="roadmap-card" style="border-top-color:#2563EB;">
            <div class="phase" style="color:#2563EB;">${isAr ? 'المرحلة 2 • الأشهر 6 - 12' : 'Phase 2 • Mois 6 – 12'}</div>
            <h3>${isAr ? 'الشبكات والإنذار وعقود الصيانة' : 'Réseaux Pro, Alarmes & Contrats SAV'}</h3>
            <ul>
              <li>✓ ${isAr ? 'تجهيز الفنادق والمقاهي بالواي فاي الاحترافي' : 'Wi-Fi Pro Omada/UniFi pour hôtels, cafés & riads'}</li>
              <li>✓ ${isAr ? 'أنظمة الإنذار والتحكم في الدخول' : 'Alarmes Ajax / AX Pro & contrôle d’accès RFID'}</li>
              <li>✓ ${isAr ? 'عقود صيانة شهرية وسنوية متكررة' : 'Revenus récurrents via contrats de maintenance'}</li>
            </ul>
          </div>
          <div class="roadmap-card" style="border-top-color:#059669;">
            <div class="phase" style="color:#059669;">${isAr ? 'المرحلة 3 • السنة الثانية +' : 'Phase 3 • Année 2+'}</div>
            <h3>${isAr ? 'الطاقة الشمسية والضخ الفلاحي' : 'Énergie Photovoltaïque & Pompage Solaire'}</h3>
            <ul>
              <li>✓ ${isAr ? 'الألواح والأنفرترات الهجينة والبطاريات' : 'Installations hybrides & stockage lithium'}</li>
              <li>✓ ${isAr ? 'الضخ الشمسي لاشتوكة وتارودانت وتيزنيت' : 'Pompage solaire agricole Souss-Massa'}</li>
              <li>✓ ${isAr ? 'هدف النمو: ' : 'Objectif d’investissement : '}<strong>${fmtMoney(settings.investorGoalDh, 'DH', false)}</strong></li>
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
          <div class="sec-kicker">${isAr ? 'الكتالوج الحي' : 'Catalogue Public'}</div>
          <h2>${isAr ? 'أبرز التجهيزات المتوفرة وأسعارها المرجعية' : 'Équipements disponibles & tarifs indicatifs'}</h2>
          <p>${isAr ? 'مرتبط مباشرة بقاعدة بيانات التسعيرة — أي تعديل من لوحة الإدارة يظهر هنا فوراً.' : 'Synchronisé en direct avec la base Supabase Cloud.'}</p>
        </div>

        <div class="cat-pills">
          <button class="cat-pill ${activeCat === 'all' ? 'active' : ''}" data-pub-cat="all">${isAr ? 'الكل' : 'Tous'} (${activeProducts.length})</button>
          ${CATEGORIES.map(c => `<button class="cat-pill ${activeCat === c.id ? 'active' : ''}" data-pub-cat="${c.id}">${isAr ? esc(c.labelAr) : esc(c.shortFr)}</button>`).join('')}
        </div>

        <div class="pub-search-wrap">
          <input class="input" id="pub-search-input" type="search" value="${esc(ui.pubSearch || '')}" placeholder="${isAr ? 'ابحث بالاسم أو الماركة أو المرجع...' : 'Rechercher réf., marque, modèle...'}"/>
        </div>

        <div class="grid-4 prod-grid-mobile">
          ${shown.map(p => `
            <div class="pub-prod-card">
              <div class="pub-prod-img">
                ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.ref)}" loading="lazy"/>` : '<span class="muted">No image</span>'}
              </div>
              <div class="pub-prod-body">
                <div class="pub-prod-ref">${esc(p.brand)} • ${esc(p.ref)}</div>
                <div class="pub-prod-title">${esc(p.designation)}</div>
                <div class="muted pub-prod-specs">${esc(p.specs)}</div>
                <div class="pub-prod-price">${fmtMoney(p.sellPrice)}</div>
              </div>
            </div>`).join('')}
        </div>
        ${shown.length === 0 ? `<p class="tc muted mt-4">${isAr ? 'لا توجد نتائج مطابقة.' : 'Aucun produit trouvé.'}</p>` : ''}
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
          ${isAr ? 'مُستضاف مجاناً على Cloudflare + Supabase' : 'Propulsé par Cloudflare + Supabase'} • <button style="background:none;border:none;color:#FFA25C;cursor:pointer;font-weight:700;" data-action="go-admin">${isAuthed ? '⚙️' : '🔐'} ${isAr ? 'الإدارة' : 'Admin'}</button>
        </div>
      </div>
    </footer>

    <nav class="mobile-bottom-nav no-print" aria-label="Navigation mobile">
      <a href="#top"><span>🏠</span><small>${isAr ? 'الرئيسية' : 'Accueil'}</small></a>
      <a href="#services"><span>🛠️</span><small>${isAr ? 'الخدمات' : 'Services'}</small></a>
      <a href="#catalogue"><span>📦</span><small>${isAr ? 'الكتالوج' : 'Catalogue'}</small></a>
      <a href="#contact"><span>📩</span><small>${isAr ? 'عرض سعر' : 'Devis'}</small></a>
      <button data-action="go-admin"><span>${isAuthed ? '⚙️' : '🔐'}</span><small>${isAr ? 'الإدارة' : 'Admin'}</small></button>
    </nav>
  </div>`;
}
