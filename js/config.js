/**
 * I SEE YOU TECH — Default Configuration & Category Registry
 * Optional: put your FREE Supabase Project URL & Anon Public Key below
 * (or configure them directly inside Admin → Paramètres → Supabase Cloud).
 * NEVER put your service_role key in frontend code!
 */
export const SUPABASE_DEFAULTS = {
  url: 'https://ebahztgwdfslovdqcrbm.supabase.co',
  anonKey: 'sb_publishable_c4eBuZewJBuwxyK7U8-cYg_YLPlDvTp'
};

export const CATEGORIES = [
  { id: 'cameras',         labelFr: 'Caméras de Surveillance',     labelAr: 'كاميرات المراقبة',            shortFr: 'Caméras',         badge: 'CCTV',     color: '#FD6A02' },
  { id: 'dvr-nvr',         labelFr: 'DVR / XVR / NVR & Stockage',  labelAr: 'أجهزة التسجيل والتخزين',      shortFr: 'DVR / NVR',       badge: 'STOCKAGE', color: '#2563EB' },
  { id: 'routeurs',        labelFr: 'Routeurs Wi-Fi & 4G LTE',     labelAr: 'أجهزة الراوتر و 4G',          shortFr: 'Routeurs',        badge: 'RÉSEAU',   color: '#0891B2' },
  { id: 'switchs',         labelFr: 'Switchs Réseau & PoE',        labelAr: 'سويتشات الشبكة و PoE',        shortFr: 'Switchs PoE',     badge: 'PoE',      color: '#4F46E5' },
  { id: 'points-acces',    labelFr: "Points d'Accès Wi-Fi & Mesh", labelAr: 'نقاط الوصول والواي فاي',      shortFr: "Points d'Accès",  badge: 'WI-FI',    color: '#7C3AED' },
  { id: 'antennes-cpe',    labelFr: 'Antennes & CPE Extérieurs',   labelAr: 'هوائيات الربط عن بُعد CPE',   shortFr: 'Antennes / CPE',  badge: 'PTP',      color: '#0D9488' },
  { id: 'energie-solaire', labelFr: 'Énergie & Pompage Solaire',   labelAr: 'الطاقة والضخ الشمسي',         shortFr: 'Énergie Solaire', badge: 'SOLAIRE',  color: '#D97706' },
  { id: 'alarmes',         labelFr: "Alarmes & Contrôle d'Accès",  labelAr: 'الإنذار والتحكم في الدخول',   shortFr: 'Alarmes / Accès', badge: 'SÉCURITÉ', color: '#DC2626' },
  { id: 'cables-coffrets', labelFr: 'Câbles, Coffrets & Accessoires', labelAr: 'الكابلات والخزائن والملحقات', shortFr: 'Câbles / Baies',  badge: 'MATÉRIEL', color: '#475569' }
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

export const DEFAULT_SETTINGS = {
  companyName: 'I SEE YOU TECH',
  taglineFr: 'Vidéosurveillance • Sécurité Électronique • Réseaux • Énergie Solaire',
  taglineAr: 'كاميرات المراقبة • أنظمة الحماية • الشبكات • الطاقة الشمسية',
  managerName: 'Ayoub',
  managerRoleFr: 'Accompagnateur Expert & Gestionnaire de Projet',
  managerRoleAr: 'مرافق خبير ومسيّر للمشروع',
  phone: '+212 6 XX XX XX XX',
  whatsapp: '+212 6 XX XX XX XX',
  email: 'contact@iseeyoutech.ma',
  website: 'www.iseeyoutech.ma',
  city: 'Agadir',
  region: 'Souss-Massa',
  address: 'Agadir, Région Souss-Massa, Maroc',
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
  lang: 'fr'
};
