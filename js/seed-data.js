/**
 * Pre-seeded Moroccan / Agadir Catalog (ALL 80 real products with real photos!)
 * + Realistic starter Agadir clients, devis, factures, projects & expenses so the
 * investor portal & admin dashboard are impressive on first launch.
 */
import { DEFAULT_SETTINGS } from './config.js';
import { calcDocTotals } from './utils.js';

function makeProducts() {
  const raw = [
    // 1. CAMERAS (16 real products)
    ['cameras', 'DS-2CE16D0T-EXIF',  'Hikvision', 'Caméra Bullet Hikvision 2MP',         'Full HD • IR 20m • Extérieur IP67',          130, 180,  18, 'DS-2CE16D0T-EXIF.jpg'],
    ['cameras', 'DS-2CE76D0T-EXIMF', 'Hikvision', 'Caméra Dôme Hikvision 2MP',           'Full HD • IR 20m • Intérieur / Extérieur',   122, 170,  14, 'DS-2CE76D0T-EXIMF.jpg'],
    ['cameras', 'DS-2CE10DF0T-F',    'Hikvision', 'Caméra Bullet Hikvision ColorVu 2MP', 'Vision nocturne couleur 24/7 • IP67',        185, 250,  10, 'DS-2CE10DF0T-F.jpg'],
    ['cameras', 'HAC-B2A21P',        'Dahua',     'Caméra Bullet Dahua Cooper 2MP',      'HDCVI • IR 20m • Extérieur IP67',            135, 185,  15, 'HAC-B2A21P.png'],
    ['cameras', 'HAC-T2A21P',        'Dahua',     'Caméra Dôme Dahua Cooper 2MP',        'Eyeball • IR 20m • Intérieur / Extérieur',   142, 195,  12, 'HAC-T2A21P.jpg'],
    ['cameras', 'HAC-HFW1200CMP',    'Dahua',     'Caméra Bullet Dahua 2MP Pro',         'Full HD • Smart IR 30m • Métal IP67',        160, 220,   8, 'HAC-HFW1200CMP.jpg'],
    ['cameras', 'HILOOK-5MP-CV',     'HiLook',    'Caméra HiLook ColorVu 5MP / 3K',      'Haute définition • Couleur nuit 24/7',       350, 480,   6, 'HILOOK-5MP-CV.jpg'],
    ['cameras', 'DS-2CD1023G2-LIU',  'Hikvision', 'Caméra IP Bullet Hikvision 2MP',      'Réseau RJ45 PoE • Micro intégré • IA',       310, 420,   9, 'DS-2CD1023G2-LIU.jpg'],
    ['cameras', 'IPC-HFW1230S1-S5',  'Dahua',     'Caméra IP Bullet Dahua 2MP',          'Réseau RJ45 PoE • Compression H.265+',       335, 450,   7, 'IPC-HFW1230S1-S5.jpg'],
    ['cameras', 'TAPO-C200',         'TP-Link',   'Caméra Wi-Fi TP-Link Tapo C200',      'Intérieur • 360° • 1080p • Audio 2 voies',   225, 299,  11, 'TAPO-C200.png'],
    ['cameras', 'IMOU-RANGER-2',     'IMOU',      'Caméra Wi-Fi IMOU Ranger 2',          'Intérieur • 360° • 2K • Suivi auto',         260, 350,   9, 'IMOU-RANGER-2.png'],
    ['cameras', 'EZVIZ-C6N',         'EZVIZ',     'Caméra Wi-Fi EZVIZ C6N',              'Intérieur • 360° • Full HD • Audio 2 voies', 365, 490,   5, 'EZVIZ-C6N.jpg'],
    ['cameras', 'IMOU-CRUISER',      'IMOU',      'Caméra Extérieure Wi-Fi IMOU Cruiser','PTZ 360° • 3MP/5MP • Couleur nuit',          440, 590,   4, 'IMOU-CRUISER.png'],
    ['cameras', 'EZVIZ-H8C-2K',      'EZVIZ',     'Caméra Extérieure Wi-Fi EZVIZ H8c',   'PTZ 360° • 2K • Détection IA',               480, 650,   4, 'EZVIZ-H8C-2K.jpg'],
    ['cameras', 'EZVIZ-EB8-4G',      'EZVIZ',     'Caméra 4G Extérieure EZVIZ EB8',      'Carte SIM 4G • Sans Wi-Fi • PTZ 360°',       720, 950,   3, 'EZVIZ-EB8-4G.jpg'],
    ['cameras', 'IMOU-CELL-PT-4G',   'IMOU',      'Kit Caméra Solaire 4G IMOU Cell PT',  'Panneau solaire + batterie • Fermes & sites',960, 1250,  2, 'IMOU-CELL-PT-4G.jpg'],

    // 2. DVR / NVR (8)
    ['dvr-nvr', 'DS-7104HGHI-M1',  'Hikvision', 'DVR Hikvision 4 Canaux',          'Turbo HD • 1080p Lite • H.265 Pro+',     330, 450,  6, 'DS-7104HGHI-M1.jpg'],
    ['dvr-nvr', 'XVR1B08-I',       'Dahua',     'XVR Dahua 8 Canaux 5-en-1',       'HDCVI / TVI / AHD / IP • WizSense',      580, 780,  4, 'XVR1B08-I.jpg'],
    ['dvr-nvr', 'DS-7116HGHI-K1',  'Hikvision', 'DVR Hikvision 16 Canaux',         'Turbo HD • 1080p Lite • H.265+',         950, 1250, 2, 'DS-7116HGHI-K1.jpg'],
    ['dvr-nvr', 'DS-7104NI-Q1-4P', 'Hikvision', 'NVR Hikvision 4 Canaux IP (PoE)', '4 ports PoE intégrés • 4MP / H.265+',    810, 1050, 3, 'DS-7104NI-Q1-4P.jpg'],
    ['dvr-nvr', 'DS-7608NI-Q2-8P', 'Hikvision', 'NVR Hikvision 8 Canaux IP (PoE)', '8 ports PoE intégrés • 4K • 2 SATA',    1220, 1590, 2, 'DS-7608NI-Q2-8P.jpg'],
    ['dvr-nvr', 'NVR2116HS-S3',    'Dahua',     'NVR Dahua 16 Canaux IP 4K',       'Smart H.265+ • Accès mobile 24/7',      1980, 2590, 1, 'NVR2116HS-S3.jpg'],
    ['dvr-nvr', 'WD10PURZ',        'WD Purple', 'Disque Dur WD Purple 1 To',       'Spécial vidéosurveillance 24/7 • SATA',  560, 720,  7, 'WD10PURZ.jpg'],
    ['dvr-nvr', 'WD20PURZ',        'WD Purple', 'Disque Dur WD Purple 2 To',       'Spécial vidéosurveillance 24/7 • SATA',  820, 1050, 5, 'WD20PURZ.jpg'],

    // 3. ROUTEURS (8)
    ['routeurs', 'MW306R',       'Mercusys', 'Routeur Wi-Fi Mercusys MW306R',        'Wi-Fi N 300Mbps • 3 antennes • Multi-mode', 120, 175,  10, 'MW306R.jpg'],
    ['routeurs', 'TL-WR840N',    'TP-Link',  'Routeur Wi-Fi TP-Link TL-WR840N',      'Wi-Fi N 300Mbps • 4 ports LAN • Mode AP',   170, 240,  12, 'TL-WR840N.jpg'],
    ['routeurs', 'MR30G',        'Mercusys', 'Routeur Gigabit Mercusys MR30G',       'AC1200 Dual-Band • Ports Gigabit • MU-MIMO',255, 350,   6, 'MR30G.jpg'],
    ['routeurs', 'ARCHER-C6',    'TP-Link',  'Routeur TP-Link Archer C6',            'AC1200 Dual-Band • Gigabit • 4 antennes',   310, 420,   5, 'ARCHER-C6.jpg'],
    ['routeurs', 'ARCHER-C80',   'TP-Link',  'Routeur TP-Link Archer C80',           'AC1900 MU-MIMO • Haute couverture',         445, 590,   3, 'ARCHER-C80.jpg'],
    ['routeurs', 'MR70X',        'Mercusys', 'Routeur Wi-Fi 6 Mercusys MR70X',       'AX1800 • Wi-Fi 6 rapide • Ports Gigabit',   485, 650,   3, 'MR70X.jpg'],
    ['routeurs', 'ARCHER-MR200', 'TP-Link',  'Modem Routeur 4G LTE TP-Link MR200',   'Carte SIM 4G • AC750 Dual-Band',            990, 1290,  2, 'ARCHER-MR200.jpg'],
    ['routeurs', 'ARCHER-MR600', 'TP-Link',  'Modem Routeur 4G+ Cat6 Archer MR600',  'Carte SIM 4G+ • AC1200 • Gigabit',         1850, 2350,  1, 'ARCHER-MR600.png'],

    // 4. SWITCHS (8)
    ['switchs', 'TL-SG1005D',   'TP-Link',   'Switch 5 Ports Gigabit TP-Link',       '10/100/1000 Mbps • Non-PoE • Bureau',        78, 110,  14, 'TL-SG1005D.jpg'],
    ['switchs', 'TL-SG1008D',   'TP-Link',   'Switch 8 Ports Gigabit TP-Link',       '10/100/1000 Mbps • Plug & Play',            115, 160,  10, 'TL-SG1008D.jpg'],
    ['switchs', 'TL-LS105LP',   'TP-Link',   'Switch PoE 5 Ports TP-Link LS105LP',   '4 ports PoE (41W) + 1 Uplink • 250m',       260, 350,   7, 'TL-LS105LP.jpg'],
    ['switchs', 'DS-3E0105P-E', 'Hikvision', 'Switch PoE 4 Ports Hikvision',         '4 ports PoE + 1 Uplink • Extend 250m',      290, 390,   8, 'DS-3E0105P-E.png'],
    ['switchs', 'PFS3009-8ET',  'Dahua',     'Switch PoE 8 Ports Dahua',             '8 ports PoE + Uplink • Caméras IP',         430, 580,   5, 'PFS3009-8ET.jpg'],
    ['switchs', 'TL-SG1210P',   'TP-Link',   'Switch Gigabit 8 Ports PoE+ TP-Link',  '8 PoE+ + 2 Uplink/SFP • Rack Pro',          760, 990,   3, 'TL-SG1210P.jpg'],
    ['switchs', 'DS-3E0318P-E', 'Hikvision', 'Switch PoE 16 Ports Hikvision',        '16 PoE + 2 Uplink Gigabit • Rack 19"',     1150, 1490,  2, 'DS-3E0318P-E.jpg'],
    ['switchs', 'DS-3E0326P-E', 'Hikvision', 'Switch PoE 24 Ports Hikvision',        '24 PoE + 2 Uplink Gigabit/SFP • Pro',      1780, 2290,  1, 'DS-3E0326P-E.jpg'],

    // 5. POINTS D'ACCES (8)
    ['points-acces', 'EAP110',        'TP-Link',  "Point d'Accès TP-Link EAP110",         'Plafonnier • Wi-Fi N 300Mbps • PoE',       255, 350,  6, 'EAP110.jpg'],
    ['points-acces', 'EAP110-OUT',    'TP-Link',  "Point d'Accès TP-Link EAP110-Outdoor", 'Extérieur IP65 • 300Mbps • Longue portée', 290, 390,  5, 'EAP110-OUT.jpg'],
    ['points-acces', 'RG-RAP2200',    'Ruijie',   "Point d'Accès Ruijie Reyee RAP2200",   'Plafond • AC1300 Dual-Band • Cloud',       620, 820,  4, 'RG-RAP2200.jpg'],
    ['points-acces', 'DECO-M4-2P',    'TP-Link',  'Système Mesh TP-Link Deco M4 (2/3P)',  'AC1200 • Maison & villa • Roaming',        720, 950,  3, 'DECO-M4-2P.png'],
    ['points-acces', 'EAP225',        'TP-Link',  "Point d'Accès TP-Link Omada EAP225",   'Plafond • AC1350 Dual-Band • Gigabit',     760, 990,  4, 'EAP225.png'],
    ['points-acces', 'EAP225-OUT',    'TP-Link',  "Point d'Accès TP-Link EAP225-Outdoor", 'Extérieur IP65 • AC1200 • Longue portée',  840, 1090, 3, 'EAP225-OUT.png'],
    ['points-acces', 'EAP245',        'TP-Link',  "Point d'Accès TP-Link Omada EAP245",   'Plafond • AC1750 MU-MIMO • Haute densité',1150, 1490, 2, 'EAP245.jpg'],
    ['points-acces', 'UNIFI-U6-LITE', 'Ubiquiti', "Point d'Accès Ubiquiti UniFi U6 Lite", 'Wi-Fi 6 AX1500 • PoE 802.3af',            1290, 1650, 2, 'UNIFI-U6-LITE.png'],

    // 6. ANTENNES / CPE (8)
    ['antennes-cpe', 'CPE210',       'TP-Link',  'TP-Link Pharos CPE210 (2.4GHz)',   '9dBi • 300Mbps • Extérieur IPX5',       540, 720,  4, 'CPE210.png'],
    ['antennes-cpe', 'CPE510',       'TP-Link',  'TP-Link Pharos CPE510 (5GHz)',     '13dBi • 300Mbps • Longue portée',       680, 890,  4, 'CPE510.png'],
    ['antennes-cpe', 'LOCO-M2',      'Ubiquiti', 'Ubiquiti NanoStation Loco M2',     '2.4GHz • airMAX • Compacte',            610, 790,  3, 'LOCO-M2.png'],
    ['antennes-cpe', 'LOCO-M5',      'Ubiquiti', 'Ubiquiti NanoStation Loco M5',     '5GHz • airMAX • Point-à-point',         650, 850,  4, 'LOCO-M5.png'],
    ['antennes-cpe', 'LBE-M5-23',    'Ubiquiti', 'Ubiquiti LiteBeam M5 (23dBi)',     '5GHz • Longue distance • airMAX',       730, 950,  3, 'LBE-M5-23.png'],
    ['antennes-cpe', 'LBE-5AC-GEN2', 'Ubiquiti', 'Ubiquiti LiteBeam 5AC Gen2',       '5GHz AC • 450+ Mbps • 23dBi',           890, 1150, 2, 'LBE-5AC-GEN2.jpg'],
    ['antennes-cpe', 'NSM5',         'Ubiquiti', 'Ubiquiti NanoStation M5 (NSM5)',   '5GHz • 16dBi • Double port Ethernet',   990, 1290, 2, 'NSM5.png'],
    ['antennes-cpe', 'SXT-SQ-LITE5', 'MikroTik', 'MikroTik SXTsq Lite5 (5GHz)',      '16dBi • Compacte • Liaison stable',     690, 890,  3, 'SXT-SQ-LITE5.png'],

    // 7. ENERGIE SOLAIRE (8)
    ['energie-solaire', 'PV-450W-MONO',  'Tier-1',   'Panneau Solaire 450Wc Mono PERC',     'Haut rendement • Garantie 25 ans',         740,   920,  20, 'PV-450W-MONO.jpg'],
    ['energie-solaire', 'PV-550W-NTYPE', 'Tier-1',   'Panneau Solaire 550Wc TOPCon',        'N-Type Bifacial • Pro & fermes',           840,  1050,  16, 'PV-550W-NTYPE.jpg'],
    ['energie-solaire', 'OND-HYB-5KW',   'Deye/Must','Onduleur Hybride 5kW Monophasé',      'Panneaux + Réseau + Batterie',            9200, 11500,   2, 'OND-HYB-5KW.jpg'],
    ['energie-solaire', 'OND-HYB-8KW',   'Deye/Must','Onduleur Hybride 8kW / 10kW Pro',     'Villas, hôtels & entreprises',           14200, 17500,   1, 'OND-HYB-8KW.jpg'],
    ['energie-solaire', 'BAT-LI-5KWH',   'Dyness',   'Batterie Lithium 5.12 kWh 48V',       'Stockage longue durée • LiFePO4',         9800, 12200,   2, 'BAT-LI-5KWH.jpg'],
    ['energie-solaire', 'KIT-POMPE-1CV', 'Solaire',  'Kit Pompage Solaire 1 CV',            'Pompe + variateur • Jardins & puits',     5900,  7500,   2, 'KIT-POMPE-1CV.jpg'],
    ['energie-solaire', 'KIT-POMPE-3CV', 'Solaire',  'Kit Pompage Solaire 3 CV',            'Irrigation fermes 1–2 ha • Souss-Massa', 14800, 18500,   1, 'KIT-POMPE-3CV.jpg'],
    ['energie-solaire', 'LAMP-SOL-200W', 'LED Pro',  'Projecteur Solaire LED 200W',         'Éclairage ext. + panneau + télécom.',      310,   450,  12, 'LAMP-SOL-200W.jpg'],

    // 8. ALARMES & CONTROLE D'ACCES (8)
    ['alarmes', 'AJAX-STARTER',  'Ajax',      'Kit Alarme sans fil Ajax StarterKit', 'Hub + PIR + Contact + Télécommande',    3150, 3950, 2, 'AJAX-STARTER.jpg'],
    ['alarmes', 'AX-PRO-KIT',    'Hikvision', 'Kit Alarme Hikvision AX Pro',         'Centrale + capteurs + app mobile',      1750, 2250, 3, 'AX-PRO-KIT.jpg'],
    ['alarmes', 'PIR-AX-PRO',    'Hikvision', 'Détecteur de mouvement PIR sans fil', 'Intérieur • Immunité animaux',           310,  420, 8, 'PIR-AX-PRO.jpg'],
    ['alarmes', 'STREETSIREN',   'Hikvision', 'Sirène extérieure sans fil flash',    'LED + alarme puissante IP65',            980, 1290, 3, 'STREETSIREN.jpg'],
    ['alarmes', 'DS-KIS602',     'Hikvision', 'Kit Visiophone IP Hikvision 7"',      'Écran tactile + platine + PoE / App',   2250, 2850, 2, 'DS-KIS602.jpg'],
    ['alarmes', 'INTERPH-AUDIO', 'BPT/Pro',   'Interphone audio filaire',            'Combiné intérieur maison / bureau',      440,  590, 5, 'INTERPH-AUDIO.jpg'],
    ['alarmes', 'CTRL-RFID-KIT', 'ZKTeco',    "Kit Contrôle d'Accès RFID",           'Clavier code + badge + ventouse',       1250, 1650, 3, 'CTRL-RFID-KIT.jpg'],
    ['alarmes', 'BADGE-RFID-10', 'RFID',      'Lot de 10 badges RFID 125kHz',        'Cartes / porte-clés sans contact',        55,  100, 15, 'BADGE-RFID-10.jpg'],

    // 9. CABLES & COFFRETS (8)
    ['cables-coffrets', 'CAT6-305M',     'Pro',   'Bobine Câble Réseau Cat6 (305m)',     'RJ45 • Haute stabilité • Int/Ext',      510,  680,  6, 'CAT6-305M.jpg'],
    ['cables-coffrets', 'KX6-100M',      'Pro',   'Bobine Câble Coaxial KX6 + Alim',     '100m • Spécial caméras HD + 12V',       240,  320,  8, 'KX6-100M.jpg'],
    ['cables-coffrets', 'COFFRET-6U',    '19"',   'Coffret Mural 19" 6U (+ étagère)',    'Porte vitrée + serrure',                340,  450,  5, 'COFFRET-6U.jpg'],
    ['cables-coffrets', 'COFFRET-9U',    '19"',   'Coffret Mural 19" 9U',                'Profondeur 450–600mm • Pro',            630,  820,  3, 'COFFRET-9U.jpg'],
    ['cables-coffrets', 'COFFRET-12U',   '19"',   'Coffret Mural 19" 12U Pro',           'Grande capacité • Baie réseau & NVR',   960, 1250,  2, 'COFFRET-12U.jpg'],
    ['cables-coffrets', 'BALUN-HD-PAIR', 'HD',    'Paire Vidéo Balun HD (2MP/5MP)',      'HDCVI / TVI / AHD / CVBS',               18,   35, 35, 'BALUN-HD-PAIR.jpg'],
    ['cables-coffrets', 'ALIM-12V-10A',  'CCTV',  'Alimentation Centrale 12V 10A',       'Boîtier métal • Protection 9 canaux',   125,  180,  9, 'ALIM-12V-10A.jpg'],
    ['cables-coffrets', 'RJ45-LOT-100',  'Cat6',  'Connecteurs RJ45 Cat6 (100 pcs)',     'Pass-Through • Plaqué or',               60,   95, 12, 'RJ45-LOT-100.jpg']
  ];

  return raw.map(([category, ref, brand, designation, specs, buyPrice, sellPrice, stock, file], i) => ({
    id: `prd_${i + 1}`,
    ref,
    category,
    brand,
    designation,
    specs,
    unit: 'u',
    buyPrice,
    sellPrice,
    stock,
    minStock: 2,
    image: `assets/products/${category}/${file}`,
    active: true
  }));
}

export function getSeedState() {
  const products = makeProducts();
  const findP = ref => products.find(p => p.ref === ref) || { id: '', ref, designation: ref, sellPrice: 0, image: '' };

  const clients = [
    { id: 'cli_1', type: 'entreprise', name: 'Café & Restaurant Marina Vista', phone: '+212 6 61 00 11 22', email: 'contact@marinavista.ma', city: 'Agadir', address: 'Marina d’Agadir, Front de Mer', ice: '002451892000041', notes: 'Installation 8 caméras + Wi-Fi terrasse', createdAt: '2026-10-12T10:00:00Z' },
    { id: 'cli_2', type: 'ferme',      name: 'Domaine Agricole Souss Bio',     phone: '+212 6 70 22 33 44', email: 'direction@souss-bio.ma', city: 'Chtouka Aït Baha', address: 'Route de Biougra, Km 12', ice: '001984320000088', notes: 'Projet caméras solaires 4G + étude pompage 3CV', createdAt: '2026-11-02T09:30:00Z' },
    { id: 'cli_3', type: 'particulier',name: 'Villa M. Karim Benali',          phone: '+212 6 55 44 55 66', email: '', city: 'Taghazout', address: 'Lotissement Océan, Taghazout', ice: '', notes: 'ColorVu + visiophone IP', createdAt: '2026-11-18T14:20:00Z' },
    { id: 'cli_4', type: 'entreprise', name: 'Pharmacie Al Amal Inezgane',     phone: '+212 5 28 83 10 20', email: 'alamal.pharma@gmail.com', city: 'Inezgane', address: 'Av. Hassan II, Centre', ice: '003112045000019', notes: 'Alarme AX Pro + 4 caméras', createdAt: '2026-12-01T11:00:00Z' }
  ];

  const makeDoc = (id, docType, docNumber, client, issueDate, status, rawItems, discount, tvaRate, paidAmount, notes) => {
    const items = rawItems.map(([ref, qty, overridePrice, customLabel]) => {
      if (ref === 'MO') return { productId: '', ref: 'MAIN-OEUVRE', designation: customLabel, unit: 'forfait', qty, unitPrice: overridePrice, image: '' };
      const p = findP(ref);
      return { productId: p.id, ref: p.ref, designation: customLabel || p.designation, unit: 'u', qty, unitPrice: overridePrice ?? p.sellPrice, image: p.image };
    });
    const t = calcDocTotals(items, discount, tvaRate);
    return {
      id, docType, docNumber, clientId: client.id,
      clientSnapshot: { name: client.name, phone: client.phone, email: client.email, city: client.city, address: client.address, ice: client.ice },
      issueDate, dueDate: '', validityDays: 30, status, items,
      discount: t.discount, tvaRate: t.tvaRate, subtotalHt: t.subtotalHt, tvaAmount: t.tvaAmount, totalTtc: t.totalTtc,
      paidAmount, paymentMethod: 'Virement / Espèces', sourceDocId: null, notes,
      createdAt: issueDate + 'T10:00:00Z'
    };
  };

  const documents = [
    makeDoc('doc_1', 'facture', 'FAC-2026-001', clients[0], '2026-10-20', 'payee', [
      ['DS-2CD1023G2-LIU', 8, 420],
      ['DS-7608NI-Q2-8P', 1, 1590],
      ['WD20PURZ', 1, 1050],
      ['CAT6-305M', 1, 680],
      ['COFFRET-9U', 1, 820],
      ['EAP225', 2, 990],
      ['MO', 1, 2200, 'Installation, câblage, configuration mobile & Wi-Fi pro']
    ], 500, 20, 13416, 'Garantie 12 mois incluse. Paiement soldé par virement bancaire.'),
    makeDoc('doc_2', 'facture', 'FAC-2026-002', clients[2], '2026-11-24', 'partielle', [
      ['DS-2CE10DF0T-F', 4, 250],
      ['DS-7104HGHI-M1', 1, 450],
      ['WD10PURZ', 1, 720],
      ['DS-KIS602', 1, 2850],
      ['KX6-100M', 1, 320],
      ['ALIM-12V-10A', 1, 180],
      ['MO', 1, 1200, 'Pose caméras ColorVu + visiophone IP & paramétrage']
    ], 0, 20, 5000, 'Avance reçue : 5 000,00 DH. Solde à la réception finale.'),
    makeDoc('doc_3', 'devis', 'DEV-2026-001', clients[1], '2026-12-10', 'envoye', [
      ['IMOU-CELL-PT-4G', 3, 1250],
      ['KIT-POMPE-3CV', 1, 18500],
      ['LBE-5AC-GEN2', 2, 1150],
      ['MO', 1, 3500, 'Installation sur site agricole, mise en service 4G & formation']
    ], 1000, 20, 0, 'Devis valable 30 jours. Visite technique effectuée à Biougra.'),
    makeDoc('doc_4', 'devis', 'DEV-2026-002', clients[3], '2026-12-18', 'accepte', [
      ['DS-2CE76D0T-EXIMF', 4, 170],
      ['DS-7104HGHI-M1', 1, 450],
      ['WD10PURZ', 1, 720],
      ['AX-PRO-KIT', 1, 2250],
      ['STREETSIREN', 1, 1290],
      ['MO', 1, 950, 'Installation discrète pharmacie + configuration alertes smartphone']
    ], 0, 20, 0, 'Début d’installation planifié cette semaine.'),
    makeDoc('doc_5', 'bl', 'BL-2026-001', clients[0], '2026-10-18', 'livree', [
      ['DS-2CD1023G2-LIU', 8, 420],
      ['DS-7608NI-Q2-8P', 1, 1590],
      ['WD20PURZ', 1, 1050],
      ['COFFRET-9U', 1, 820]
    ], 0, 20, 0, 'Matériel livré neuf en carton scellé à la Marina d’Agadir.')
  ];

  const projects = [
    { id: 'prj_1', title: 'Vidéosurveillance IP & Wi-Fi — Marina Vista', clientId: 'cli_1', clientName: clients[0].name, city: 'Agadir', category: 'cameras', status: 'termine', startDate: '2026-10-15', endDate: '2026-10-20', budget: 13416, progress: 100, technician: 'Ayoub', notes: 'Client satisfait — contrat maintenance annuelle proposé.' },
    { id: 'prj_2', title: 'ColorVu + Visiophone IP — Villa Taghazout', clientId: 'cli_3', clientName: clients[2].name, city: 'Taghazout', category: 'alarmes', status: 'en_cours', startDate: '2026-11-22', endDate: '2026-12-28', budget: 8064, progress: 75, technician: 'Ayoub', notes: 'Attente finalisation portail électrique pour raccordement visiophone.' },
    { id: 'prj_3', title: 'Caméras Solaires 4G & Pompage — Souss Bio', clientId: 'cli_2', clientName: clients[1].name, city: 'Chtouka Aït Baha', category: 'energie-solaire', status: 'planifie', startDate: '2027-01-05', endDate: '2027-01-12', budget: 32460, progress: 15, technician: 'Ayoub', notes: 'Devis envoyé au client — validation financement en cours.' }
  ];

  const expenses = [
    { id: 'exp_1', date: '2026-10-16', category: 'materiel',  label: 'Achat lot caméras Hikvision & NVR (Marina)', amount: 6420, projectId: 'prj_1', paymentMethod: 'Virement', notes: 'Grossiste Agadir' },
    { id: 'exp_2', date: '2026-10-18', category: 'transport', label: 'Déplacement & consommables fixation',         amount: 380,  projectId: 'prj_1', paymentMethod: 'Espèces',  notes: 'Chevilles, goulottes' },
    { id: 'exp_3', date: '2026-11-22', category: 'materiel',  label: 'Achat kit visiophone & caméras ColorVu',     amount: 3980, projectId: 'prj_2', paymentMethod: 'Espèces',  notes: '' },
    { id: 'exp_4', date: '2026-12-05', category: 'marketing', label: 'Cartes de visite & sponsorisation Facebook',  amount: 450,  projectId: '',      paymentMethod: 'Carte',    notes: 'Lancement page I SEE YOU TECH' }
  ];

  const leads = [
    { id: 'lead_1', name: 'Hassan Oubella', phone: '+212 6 62 11 44 88', city: 'Aït Melloul', service: 'Vidéosurveillance', placeType: 'Entrepôt', message: 'Besoin de 6 caméras extérieures + enregistreur pour dépôt industriel.', status: 'nouveau', createdAt: '2026-12-24T15:30:00Z' },
    { id: 'lead_2', name: 'Coopérative Argan Tiznit', phone: '+212 6 68 90 12 34', city: 'Tiznit', service: 'Caméras Solaires 4G', placeType: 'Ferme / Terrain', message: 'Terrain agricole sans électricité, souhaitons 2 caméras solaires 4G.', status: 'contacte', createdAt: '2026-12-22T09:10:00Z' }
  ];

  return {
    settings: { ...DEFAULT_SETTINGS },
    products,
    clients,
    documents,
    projects,
    expenses,
    leads,
    lastSync: null
  };
}
