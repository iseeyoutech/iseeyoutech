/**
 * I SEE YOU TECH — Default Configuration, Categories & Sub-Type Registry
 * NEVER put your service_role key in frontend code!
 */
export const SUPABASE_DEFAULTS = {
  url: 'https://ebahztgwdfslovdqcrbm.supabase.co',
  anonKey: 'sb_publishable_c4eBuZewJBuwxyK7U8-cYg_YLPlDvTp'
};

export const CATEGORIES = [
  { id: 'cameras',         icon: '📹', labelFr: 'Caméras de Surveillance',        labelAr: 'كاميرات المراقبة',            shortFr: 'Caméras',        badge: 'CCTV',     color: '#FD6A02' },
  { id: 'dvr-nvr',         icon: '💾', labelFr: 'DVR / XVR / NVR & Stockage',     labelAr: 'أجهزة التسجيل والتخزين',      shortFr: 'DVR / NVR',      badge: 'STOCKAGE', color: '#2563EB' },
  { id: 'routeurs',        icon: '📡', labelFr: 'Routeurs Wi-Fi & 4G LTE',        labelAr: 'الراوتر و 4G LTE',            shortFr: 'Routeurs',       badge: 'RÉSEAU',   color: '#0891B2' },
  { id: 'switchs',         icon: '🔌', labelFr: 'Switchs Réseau & PoE',           labelAr: 'سويتشات الشبكة و PoE',        shortFr: 'Switchs PoE',    badge: 'PoE',      color: '#4F46E5' },
  { id: 'points-acces',    icon: '📶', labelFr: "Points d'Accès Wi-Fi & Mesh",    labelAr: 'نقاط الوصول و Mesh',          shortFr: "Points d'Accès", badge: 'WI-FI',    color: '#7C3AED' },
  { id: 'antennes-cpe',    icon: '🛰️', labelFr: 'Antennes & CPE Extérieurs',      labelAr: 'هوائيات الربط CPE',           shortFr: 'Antennes CPE',   badge: 'PTP',      color: '#0D9488' },
  { id: 'energie-solaire', icon: '☀️', labelFr: 'Énergie & Pompage Solaire',      labelAr: 'الطاقة والضخ الشمسي',         shortFr: 'Solaire',        badge: 'SOLAIRE',  color: '#D97706' },
  { id: 'alarmes',         icon: '🔐', labelFr: "Alarmes & Contrôle d'Accès",     labelAr: 'الإنذار والتحكم في الدخول',   shortFr: 'Alarmes',        badge: 'SÉCURITÉ', color: '#DC2626' },
  { id: 'cables-coffrets', icon: '🧰', labelFr: 'Câbles, Coffrets & Accessoires', labelAr: 'الكابلات والخزائن والملحقات', shortFr: 'Câbles / Baies', badge: 'MATÉRIEL', color: '#475569' }
];

export const SUBTYPES = [
  // Cameras sub-types (ordered intuitively — user can reorder freely!)
  { id: 'solaire-4g',   cat: 'cameras', icon: '☀️', labelFr: 'Caméras Solaires & 4G SIM',      labelAr: 'كاميرات شمسية و 4G SIM',         color: '#D97706' },
  { id: 'wifi-ext',     cat: 'cameras', icon: '🌦️', labelFr: 'Caméras Wi-Fi Extérieures & Dual', labelAr: 'كاميرات Wi-Fi خارجية وعدستين',   color: '#0891B2' },
  { id: 'wifi-int',     cat: 'cameras', icon: '🏠', labelFr: 'Caméras Wi-Fi Intérieures 360°', labelAr: 'كاميرات Wi-Fi داخلية 360°',       color: '#10B981' },
  { id: 'colorvu',      cat: 'cameras', icon: '🎨', labelFr: 'ColorVu / Full-Color (Nuit)',    labelAr: 'رؤية ليلية ملونة ColorVu',       color: '#FD6A02' },
  { id: 'analog-hd',    cat: 'cameras', icon: '📹', labelFr: 'Filaires Analog HD (DVR)',       labelAr: 'سلكية Analog HD (DVR)',          color: '#64748B' },
  { id: 'ip-poe',       cat: 'cameras', icon: '🌐', labelFr: 'IP PoE Réseau (NVR)',            labelAr: 'شبكية IP PoE (NVR)',             color: '#2563EB' },
  { id: 'ip-ai',        cat: 'cameras', icon: '🧠', labelFr: 'IP AI & Dissuasion TiOC',        labelAr: 'ذكاء اصطناعي AI / TiOC',         color: '#7C3AED' },
  { id: 'ptz-pro',      cat: 'cameras', icon: '🔄', labelFr: 'PTZ Pro & TandemVu',             labelAr: 'متحركة PTZ و TandemVu',          color: '#DC2626' },
  { id: 'ampoule-mini', cat: 'cameras', icon: '💡', labelFr: 'Ampoule E27 & Mini Wi-Fi',       labelAr: 'مصباح E27 و Mini Wi-Fi',         color: '#475569' },

  // DVR / NVR
  { id: 'dvr-xvr',  cat: 'dvr-nvr', icon: '📼', labelFr: 'DVR / XVR Analogique',        labelAr: 'أجهزة DVR / XVR سلكية',       color: '#2563EB' },
  { id: 'nvr-poe',  cat: 'dvr-nvr', icon: '🖥️', labelFr: 'NVR IP & PoE',                labelAr: 'أجهزة NVR شبكية PoE',         color: '#4F46E5' },
  { id: 'stockage', cat: 'dvr-nvr', icon: '💾', labelFr: 'Disques Durs & MicroSD',      labelAr: 'أقراص التخزين WD Purple',     color: '#0891B2' },

  // Routeurs
  { id: 'wifi-home', cat: 'routeurs', icon: '🏠', labelFr: 'Routeurs Wi-Fi (N / AC)',     labelAr: 'راوتر Wi-Fi منزلي',           color: '#0891B2' },
  { id: 'wifi-6',    cat: 'routeurs', icon: '⚡', labelFr: 'Routeurs Wi-Fi 6 & Pro',      labelAr: 'راوتر Wi-Fi 6 احترافي',       color: '#2563EB' },
  { id: 'sim-4g',    cat: 'routeurs', icon: '📶', labelFr: 'Routeurs 4G / 4G+ SIM',       labelAr: 'راوتر 4G / 4G+ بشريحة SIM',   color: '#FD6A02' },

  // Switchs
  { id: 'sw-std',     cat: 'switchs', icon: '🔌', labelFr: 'Switchs Non-PoE Gigabit',     labelAr: 'سويتشات عادية Gigabit',       color: '#64748B' },
  { id: 'sw-poe-sm',  cat: 'switchs', icon: '⚡', labelFr: 'Switchs PoE (4–8 ports)',     labelAr: 'سويتشات PoE صغيرة (4–8)',     color: '#4F46E5' },
  { id: 'sw-poe-pro', cat: 'switchs', icon: '🏢', labelFr: 'Switchs PoE Pro (16–24 ports)', labelAr: 'سويتشات PoE كبيرة (16–24)', color: '#2563EB' },

  // Points d'acces
  { id: 'ap-int',  cat: 'points-acces', icon: '🏠', labelFr: 'Plafond / Intérieur',         labelAr: 'داخلية للسقف والجدار',        color: '#7C3AED' },
  { id: 'ap-ext',  cat: 'points-acces', icon: '🌦️', labelFr: 'Extérieur IP65',              labelAr: 'خارجية IP65',                 color: '#0D9488' },
  { id: 'ap-mesh', cat: 'points-acces', icon: '🕸️', labelFr: 'Systèmes Mesh',               labelAr: 'أنظمة Mesh للمنازل',          color: '#2563EB' },

  // Antennes / CPE
  { id: 'cpe-ptp', cat: 'antennes-cpe', icon: '📡', labelFr: 'CPE 2.4GHz / 5GHz',          labelAr: 'هوائيات CPE للربط عن بُعد',   color: '#0D9488' },
  { id: 'cpe-pro', cat: 'antennes-cpe', icon: '🛰️', labelFr: 'Longue portée AC / airMAX', labelAr: 'مدى طويل AC / airMAX',        color: '#2563EB' },

  // Solaire
  { id: 'pv-panel',  cat: 'energie-solaire', icon: '☀️', labelFr: 'Panneaux Solaires',       labelAr: 'الألواح الشمسية',             color: '#D97706' },
  { id: 'pv-inv',    cat: 'energie-solaire', icon: '⚙️', labelFr: 'Onduleurs Hybrides',      labelAr: 'المحولات الهجينة',            color: '#FD6A02' },
  { id: 'pv-bat',    cat: 'energie-solaire', icon: '🔋', labelFr: 'Batteries Lithium',       labelAr: 'بطاريات الليثيوم',            color: '#059669' },
  { id: 'pv-pump',   cat: 'energie-solaire', icon: '💧', labelFr: 'Pompage Solaire',         labelAr: 'الضخ الشمسي الفلاحي',         color: '#0891B2' },
  { id: 'pv-light',  cat: 'energie-solaire', icon: '💡', labelFr: 'Éclairage LED Solaire',   labelAr: 'الإنارة الشمسية LED',         color: '#F59E0B' },

  // Alarmes
  { id: 'alm-kit',   cat: 'alarmes', icon: '🚨', labelFr: 'Kits & Détecteurs Alarme',    labelAr: 'أنظمة الإنذار والكواشف',      color: '#DC2626' },
  { id: 'alm-inter', cat: 'alarmes', icon: '📞', labelFr: 'Visiophones & Interphones',   labelAr: 'الفيزيوفون والإنترفون',       color: '#2563EB' },
  { id: 'alm-acc',   cat: 'alarmes', icon: '🪪', labelFr: "Contrôle d'Accès & Badges",   labelAr: 'التحكم في الدخول والبطاقات',  color: '#4F46E5' },

  // Cables / Coffrets
  { id: 'cab-cable', cat: 'cables-coffrets', icon: '🧵', labelFr: 'Câbles Cat6 & Coaxial',    labelAr: 'الكابلات Cat6 و Coaxial',     color: '#475569' },
  { id: 'cab-rack',  cat: 'cables-coffrets', icon: '🗄️', labelFr: 'Coffrets & Baies 19"',     labelAr: 'الخزائن والشبكات 19"',        color: '#1E293B' },
  { id: 'cab-acc',   cat: 'cables-coffrets', icon: '🔧', labelFr: 'Alimentations & Connecteurs', labelAr: 'المحولات والموصلات',       color: '#64748B' }
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));
export const SUBTYPE_MAP = Object.fromEntries(SUBTYPES.map(s => [s.id, s]));

export const DEFAULT_SETTINGS = {
  companyName: 'I SEE YOU TECH',
  taglineFr: 'Systèmes de sécurité électronique • Vidéosurveillance (CCTV) • Vente matériel informatique • Solutions réseau',
  taglineAr: 'أنظمة الحماية الإلكترونية • كاميرات المراقبة (CCTV) • بيع معدات المعلوميات • حلول الشبكات',
  managerName: 'Ayoub Lachghr',
  investorName: 'Hassan Abjaou',
  managerRoleFr: 'Gérant & Accompagnateur Expert',
  managerRoleAr: 'مسيّر ومرافق خبير للمشروع',
  phone: '+212 5 38 82 17 79',
  whatsapp: '+212 6 49 55 39 16',
  email: 'iseeyoutech.ma@gmail.com',
  website: 'www.iseeyoutech.ma',
  instagram: 'https://www.instagram.com/iseeyoutech.ma/',
  facebook: 'https://www.facebook.com/profile.php?id=61598137106139',
  city: 'Aït Melloul',
  region: 'Souss-Massa',
  address: 'Rue 13, Bloc C, Hay Agdal, N° 1, Aït Melloul (زنقة 13، بلوك س، حي أكدال، رقم 1، أيت ملول)',
  serviceZone: 'Agadir • Inezgane • Aït Melloul • Taghazout • Chtouka Aït Baha • Taroudant • Tiznit',
  ice: '000000000000000',
  rc: '—',
  ifId: '—',
  patente: '—',
  cnss: '—',
  rib: '—',
  bankName: '—',
  defaultTva: 20,
  currency: 'DH',
  warrantyNote: 'Garantie matériel 12 mois (hors foudre, surtension et mauvaise manipulation). Visite technique & devis gratuit.',
  invoiceFooter: 'En cas de retard de paiement, des pénalités pourront s’appliquer conformément à la réglementation en vigueur au Maroc.',
  investorGoalDh: 250000,
  groupOrder: SUBTYPES.map(s => s.id),
  lang: 'fr'
};
