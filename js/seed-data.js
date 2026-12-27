/**
 * Pre-seeded Moroccan / Agadir Catalog — ALL 111 Real Products with Real Photos!
 * - 47 Cameras imported from demande-prix-cameras-fournisseur.html (organized by subType:
 *   solaire-4g, wifi-ext, wifi-int, colorvu, analog-hd, ip-poe, ip-ai, ptz-pro, ampoule-mini)
 * - 64 Products across DVR/NVR, Routeurs, Switchs, Points d'Accès, Antennes CPE, Solaire, Alarmes, Câbles/Coffrets
 * Every product carries Moroccan market range (marketMin / marketMax in DH) & custom sortOrder.
 */
import { DEFAULT_SETTINGS } from './config.js';
import { calcDocTotals } from './utils.js';

function makeProducts() {
  // Format: [id, category, subType, ref, brand, designation, specs, buyPrice, sellPrice, marketMin, marketMax, stock, imagePath]
  const raw = [
    // =========================================================================
    // 1. CAMERAS — ALL 47 MODELS FROM ICY RFQ (Real extracted photos!)
    // =========================================================================
    // 1A. Solaire & 4G SIM (كاميرات شمسية و 4G SIM)
    ['cam_40', 'cameras', 'solaire-4g', 'IMOU-CELL-PT-4G',   'IMOU',          'Kit Solaire 4G IMOU Cell PT',       'SIM 4G • Batterie 15000mAh • Panneau solaire', 950,  1290, 1150, 1400, 3, 'assets/products/cameras-rfq/cam-40-cell-pt-4g-kit-solaire.jpg'],
    ['cam_41', 'cameras', 'solaire-4g', 'IMOU-AOV-PT-4G',    'IMOU',          'IMOU AOV PT 4G / Wi-Fi 4K Solaire', 'Solaire autonome • Enregistrement continu',    1100, 1450, 1300, 1600, 2, 'assets/products/cameras-rfq/cam-41-aov-pt-4g-wi-fi-4k.jpg'],
    ['cam_42', 'cameras', 'solaire-4g', 'EZVIZ-EB8-4G',      'EZVIZ',         'EZVIZ EB8 / HB8 4G Solaire',        'SIM 4G • PTZ 360° • Batterie / Panneau',       1150, 1650, 1400, 2000, 3, 'assets/products/cameras-rfq/cam-42-eb8-hb8-4g-solaire.jpg'],
    ['cam_43', 'cameras', 'solaire-4g', 'REOLINK-SOLAR-4G',  'Reolink',       'Reolink Argus / Go 4G Solaire',     'Batterie + Panneau solaire • Premium',         1050, 1450,  900, 1800, 2, 'assets/products/cameras-rfq/cam-43-argus-go-4g-solaire.jpg'],
    ['cam_44', 'cameras', 'solaire-4g', 'V380-SOLAR-1L',     'V380 Pro',      'Solaire 4G V380 Pro (1 Objectif)',  'SIM 4G • Panneau solaire • Économique',        520,   750,  600,  900, 6, 'assets/products/cameras-rfq/cam-44-solaire-4g-1-objectif.jpg'],
    ['cam_45', 'cameras', 'solaire-4g', 'V380-SOLAR-3L',     'V380 Pro',      'Solaire 4G V380 Pro (2–3 Obj.)',    'SIM 4G • Double/Triple objectif Zoom 10x',     780,  1190,  900, 1500, 4, 'assets/products/cameras-rfq/cam-45-solaire-4g-2-3-obj.jpg'],
    ['cam_22', 'cameras', 'solaire-4g', 'TIANDY-SOLAR-4G',   'Tiandy',        'Tiandy Solar / PTZ 4G',             'Double caméra / Starlight • Extérieure',       1450, 1950, 1800, 2200, 2, 'assets/products/cameras-rfq/cam-22-tiandy-solar-ptz-4g.jpg'],

    // 1B. Wi-Fi Extérieure & Dual-Lens (Wi-Fi خارجية وعدستين)
    ['cam_23', 'cameras', 'wifi-ext', 'IMOU-CRUISER-DUAL',   'IMOU',          'IMOU Cruiser Dual (6–10MP)',        'Double objectif (fixe + PTZ) • Wi-Fi',         470,   650,  550,  750, 5, 'assets/products/cameras-rfq/cam-23-cruiser-dual-6-10mp.jpg'],
    ['cam_24', 'cameras', 'wifi-ext', 'EZVIZ-H9C-DUAL',      'EZVIZ',         'EZVIZ H9c Dual-Lens',               'Double objectif panoramique • Wi-Fi',          1180, 1590, 1500, 1900, 2, 'assets/products/cameras-rfq/cam-24-h9c-dual-lens.jpg'],
    ['cam_25', 'cameras', 'wifi-ext', 'EZVIZ-H3C',           'EZVIZ',         'EZVIZ H3c (2K / 3K)',               'Extérieure fixe Wi-Fi • IP67 • IA',            330,   470,  400,  550, 6, 'assets/products/cameras-rfq/cam-25-h3c-2k-3k.jpg'],
    ['cam_26', 'cameras', 'wifi-ext', 'TAPO-C310',           'TP-Link Tapo',  'TP-Link Tapo C310 (3MP)',           'Extérieure fixe Wi-Fi • Étanche IP66',         340,   450,  400,  520, 6, 'assets/products/cameras-rfq/cam-26-tapo-c310-3mp.jpg'],
    ['cam_27', 'cameras', 'wifi-ext', 'TAPO-C320WS',         'TP-Link Tapo',  'TP-Link Tapo C320WS (2K+)',         'Extérieure fixe • Couleur nocturne',           390,   520,  440,  550, 5, 'assets/products/cameras-rfq/cam-27-tapo-c320ws-2k.jpg'],
    ['cam_35', 'cameras', 'wifi-ext', 'TAPO-C500',           'TP-Link Tapo',  'TP-Link Tapo C500 (1080p)',         'Extérieure PTZ 360° • Étanche IP65',           320,   450,  350,  520, 6, 'assets/products/cameras-rfq/cam-35-tapo-c500-1080p.jpg'],
    ['cam_36', 'cameras', 'wifi-ext', 'TAPO-C520WS',         'TP-Link Tapo',  'TP-Link Tapo C520WS (2K QHD)',      'Extérieure PTZ 360° • Couleur Starlight',      490,   680,  580,  750, 4, 'assets/products/cameras-rfq/cam-36-tapo-c520ws-2k-qhd.png'],
    ['cam_37', 'cameras', 'wifi-ext', 'IMOU-CRUISER-SC',     'IMOU',          'IMOU Cruiser SC (3MP–5MP)',         'Extérieure PTZ 360° • Sirène + Couleur',       430,   590,  490,  750, 6, 'assets/products/cameras-rfq/cam-37-cruiser-sc-3mp-5mp.png'],
    ['cam_38', 'cameras', 'wifi-ext', 'EZVIZ-H8C',           'EZVIZ',         'EZVIZ H8c (2K / 3K)',               'Extérieure PTZ 360° • Détection IA',           480,   690,  500, 1400, 5, 'assets/products/cameras-rfq/cam-38-h8c-2k-3k.jpg'],
    ['cam_39', 'cameras', 'wifi-ext', 'XIAOMI-CW400',        'Xiaomi',        'Xiaomi Outdoor CW400 (2.5K)',       'Extérieure PTZ • IP66 • Vision couleur',       520,   720,  650,  850, 3, 'assets/products/cameras-rfq/cam-39-outdoor-cw400-2-5k.jpg'],

    // 1C. Wi-Fi Intérieure 360° (Wi-Fi داخلية 360°)
    ['cam_28', 'cameras', 'wifi-int', 'TAPO-C200',           'TP-Link Tapo',  'TP-Link Tapo C200 (1080p)',         'Intérieure motorisée 360° • Audio',            225,   299,  280,  360, 12, 'assets/products/cameras-rfq/cam-28-tapo-c200-1080p.png'],
    ['cam_29', 'cameras', 'wifi-int', 'TAPO-C210',           'TP-Link Tapo',  'TP-Link Tapo C210 (2K / 3MP)',      'Intérieure motorisée 360° • Haute déf.',       260,   350,  320,  400, 8,  'assets/products/cameras-rfq/cam-29-tapo-c210-2k-3mp.jpg'],
    ['cam_30', 'cameras', 'wifi-int', 'IMOU-RANGER-2',       'IMOU',          'IMOU Ranger 2 (2K / 3–5MP)',        'Intérieure 360° • Suivi auto • Privé',         255,   350,  300,  420, 10, 'assets/products/cameras-rfq/cam-30-ranger-2-2k-3-5mp.png'],
    ['cam_31', 'cameras', 'wifi-int', 'XIAOMI-C200-C300',    'Xiaomi',        'Xiaomi Smart Cam C200 / C300',      'Intérieure 360° • 1080p / 2K',                 260,   360,  300,  450, 6,  'assets/products/cameras-rfq/cam-31-smart-cam-c200-c300.jpg'],
    ['cam_32', 'cameras', 'wifi-int', 'EZVIZ-H6C',           'EZVIZ',         'EZVIZ H6c (2K / 4MP Pro)',          'Intérieure 360° • Audio bidirectionnel',       300,   420,  350,  490, 6,  'assets/products/cameras-rfq/cam-32-h6c-2k-4mp-pro.jpg'],
    ['cam_33', 'cameras', 'wifi-int', 'EZVIZ-C6N',           'EZVIZ',         'EZVIZ C6N (1080p / 2K)',            'Intérieure 360° • Suivi intelligent',          360,   490,  450,  550, 5,  'assets/products/cameras-rfq/cam-33-c6n-1080p-2k.jpg'],
    ['cam_34', 'cameras', 'wifi-int', 'TENDA-CP-CT',         'Tenda',         'Tenda CP / CT Wi-Fi',               'Intérieure économique 360° • 1080p/2K',        230,   320,  280,  450, 7,  'assets/products/cameras-rfq/cam-34-tenda-cp-ct-wi-fi.jpg'],

    // 1D. ColorVu / Full-Color (رؤية ليلية ملونة)
    ['cam_04', 'cameras', 'colorvu',  'DS-2CE10DF0T-F',      'Hikvision',     'Hikvision ColorVu DS-2CE10DF0T-F',  'ColorVu 2MP • Couleur Nuit 24/7 • F1.0',       185,   250,  220,  300, 12, 'assets/products/cameras-rfq/cam-04-ds-2ce10df0t-f.jpg'],
    ['cam_05', 'cameras', 'colorvu',  'HAC-T2A21P-U-IL',     'Dahua',         'Dahua HAC-T2A21P-U-IL Dual Light',  'Dôme Eyeball 2MP • Smart Dual Light',          160,   230,  180,  300, 10, 'assets/products/cameras-rfq/cam-05-hac-t2a21p-u-il.jpg'],
    ['cam_08', 'cameras', 'colorvu',  'DAHUA-FC-5MP-4K',     'Dahua',         'Dahua Full-Color 5MP / 8MP 4K',     'HDCVI 5MP / 4K • Couleur Nuit / Ext.',         310,   420,  300,  550, 6,  'assets/products/cameras-rfq/cam-08-full-color-5mp-8mp-4k.jpg'],
    ['cam_09', 'cameras', 'colorvu',  'THC-B159-CV',         'HiLook',        'HiLook THC-B159 ColorVu 3K/5MP',    'Économique Hikvision • Couleur 24/7',          350,   480,  400,  750, 7,  'assets/products/cameras-rfq/cam-09-thc-b159-colorvu-3k-5mp.jpg'],

    // 1E. Filaires Analog HD (سلكية DVR)
    ['cam_01', 'cameras', 'analog-hd','HAC-B2A21P-T2A21P',   'Dahua',         'Dahua Cooper HAC-B2A21P / T2A21P',  'Cooper 2MP • Bullet/Dôme • IR 20m • IP67',     130,   185,  140,  240, 18, 'assets/products/cameras-rfq/cam-01-hac-b2a21p-t2a21p.png'],
    ['cam_02', 'cameras', 'analog-hd','DS-2CE16D0T-EXIF',    'Hikvision',     'Hikvision Turbo HD DS-2CE16D0T',    'Turbo HD 2MP • Bullet Extérieure • IR 20m',    130,   180,  150,  250, 20, 'assets/products/cameras-rfq/cam-02-ds-2ce16d0t-exif.jpg'],
    ['cam_03', 'cameras', 'analog-hd','DS-2CE76D0T-EXIMF',   'Hikvision',     'Hikvision Turbo HD DS-2CE76D0T',    'Turbo HD 2MP • Dôme / Tourelle • Int/Ext',     122,   170,  140,  220, 15, 'assets/products/cameras-rfq/cam-03-ds-2ce76d0t-eximf.jpg'],
    ['cam_06', 'cameras', 'analog-hd','HAC-HFW1200CMP',      'Dahua',         'Dahua Bullet 2MP Pro HAC-HFW1200',  'Bullet 2MP Pro • Métal • Smart IR 30m',        160,   220,  190,  290, 9,  'assets/products/cameras-rfq/cam-06-hac-hfw1200cmp.jpg'],
    ['cam_07', 'cameras', 'analog-hd','HIK-TURBO-5MP-3K',    'Hikvision',     'Hikvision Turbo HD 5MP / 3K',       'Haute résolution • Smart Hybrid Light',        220,   320,  250,  650, 8,  'assets/products/cameras-rfq/cam-07-turbo-hd-5mp-3k.jpg'],
    ['cam_18', 'cameras', 'analog-hd','DAHUA-8MP-4K',        'Dahua',         'Dahua HDCVI / IP 8MP (4K)',         'Ultra HD 4K • Extérieure étanche IP67',        340,   490,  350,  650, 4,  'assets/products/cameras-rfq/cam-18-hdcvi-ip-8mp-4k.jpg'],

    // 1F. IP PoE Réseau (شبكية IP PoE)
    ['cam_10', 'cameras', 'ip-poe',   'DS-2CD1023G2-LIU',    'Hikvision',     'Hikvision IP DS-2CD1023G2-LIU',     'IP Bullet 2MP PoE • Hybride + Micro',          310,   420,  350,  600, 10, 'assets/products/cameras-rfq/cam-10-ds-2cd1023g2-liu.jpg'],
    ['cam_11', 'cameras', 'ip-poe',   'IPC-HFW1230S1-S5',    'Dahua',         'Dahua IP IPC-HFW1230S1-S5',         'IP Bullet 2MP PoE • Smart H.265+',             335,   450,  400,  600, 8,  'assets/products/cameras-rfq/cam-11-ipc-hfw1230s1-s5.jpg'],
    ['cam_12', 'cameras', 'ip-poe',   'HILOOK-IPC-B-T',      'HiLook',        'HiLook IPC-B / IPC-T 2MP–5MP',      'IP PoE économique • Int/Ext EXIR',             310,   430,  380,  850, 7,  'assets/products/cameras-rfq/cam-12-ipc-b-ipc-t-2mp-5mp.jpg'],
    ['cam_13', 'cameras', 'ip-poe',   'UNV-IP-2MP',          'Uniview (UNV)', 'Uniview IP Bullet 2MP PoE',         'Full HD • Extérieur IP67 • Pro',               295,   410,  350,  480, 6,  'assets/products/cameras-rfq/cam-13-ip-bullet-2mp-poe.jpg'],
    ['cam_14', 'cameras', 'ip-poe',   'UNV-COLORHUNTER',     'Uniview (UNV)', 'Uniview ColorHunter 4MP–5MP',       'IP PoE • Vision nocturne couleur 24/7',        490,   680,  550,  850, 4,  'assets/products/cameras-rfq/cam-14-colorhunter-4mp-5mp.jpg'],
    ['cam_15', 'cameras', 'ip-poe',   'VIGI-C240I-C345',     'TP-Link VIGI',  'TP-Link VIGI C240I / C345 (4MP)',   'IP 4MP PoE • Gamme Pro Omada/VIGI',            460,   650,  550,  800, 5,  'assets/products/cameras-rfq/cam-15-vigi-c240i-c345.png'],

    // 1G. IP AI & TiOC (ذكاء اصطناعي وردع)
    ['cam_16', 'cameras', 'ip-ai',    'HIK-ACUSENSE-IP',     'Hikvision',     'Hikvision AcuSense IP 4MP–8MP',     'Détection IA humain / véhicule',               680,   950,  800, 2200, 4, 'assets/products/cameras-rfq/cam-16-acusense-ip-4mp-8mp.jpg'],
    ['cam_17', 'cameras', 'ip-ai',    'DAHUA-TIOC-3IN1',     'Dahua',         'Dahua TiOC 3-en-1 (4–5MP)',         'Couleur + Sirène + Flash dissuasion',          690,   990,  800, 1800, 4, 'assets/products/cameras-rfq/cam-17-tioc-3-en-1-4-5mp.jpg'],

    // 1H. PTZ Pro & TandemVu (متحركة PTZ)
    ['cam_19', 'cameras', 'ptz-pro',  'HIK-PTZ-25X-32X',     'Hikvision',     'Hikvision PTZ Pro Zoom 25x–32x',    'Speed Dome IP • Longue portée • Ext.',         2800, 3900, 3500,12000, 1, 'assets/products/cameras-rfq/cam-19-ptz-pro-zoom-25x-32x.jpg'],
    ['cam_20', 'cameras', 'ptz-pro',  'DAHUA-PTZ-25X',       'Dahua',         'Dahua PTZ Pro Starlight 25x',       'Speed Dome • Suivi • Grands espaces',          2150, 2950, 2500, 6000, 1, 'assets/products/cameras-rfq/cam-20-ptz-pro-starlight-25x.jpg'],
    ['cam_21', 'cameras', 'ptz-pro',  'HIK-TANDEMVU',        'Hikvision',     'Hikvision TandemVu 4MP+4MP',        'Panoramique fixe + PTZ zoom 25x',              3900, 5200, 4500, 9500, 1, 'assets/products/cameras-rfq/cam-21-tandemvu-4mp-4mp.jpg'],

    // 1I. Ampoule E27 & Mini Wi-Fi (مصباح E27 و Mini)
    ['cam_46', 'cameras', 'ampoule-mini', 'AMPOULE-E27',     'Générique',     'Caméra Ampoule E27 360°',           'Douille E27 • 360° • Wi-Fi (Yoosee/V380)',     85,    149,  100,  200, 15, 'assets/products/cameras-rfq/cam-46-cam-ra-ampoule-e27.jpg'],
    ['cam_47', 'cameras', 'ampoule-mini', 'MINI-WIFI-PTZ',   'Générique',     'Mini Caméra Wi-Fi PTZ',             'Intérieure économique • MicroSD • Wi-Fi',        105,   179,  120,  250, 12, 'assets/products/cameras-rfq/cam-47-mini-cam-ra-wi-fi-ptz.jpg'],

    // =========================================================================
    // 2. DVR / XVR / NVR & STOCKAGE (8)
    // =========================================================================
    ['prd_17', 'dvr-nvr', 'dvr-xvr',  'DS-7104HGHI-M1',  'Hikvision', 'DVR Hikvision 4 Canaux',          'Turbo HD • 1080p Lite • H.265 Pro+',     330,  450,  450,  750, 6, 'assets/products/dvr-nvr/DS-7104HGHI-M1.jpg'],
    ['prd_18', 'dvr-nvr', 'dvr-xvr',  'XVR1B08-I',       'Dahua',     'XVR Dahua 8 Canaux 5-en-1',       'HDCVI / TVI / AHD / IP • WizSense',      580,  780,  750, 1300, 4, 'assets/products/dvr-nvr/XVR1B08-I.jpg'],
    ['prd_19', 'dvr-nvr', 'dvr-xvr',  'DS-7116HGHI-K1',  'Hikvision', 'DVR Hikvision 16 Canaux',         'Turbo HD • 1080p Lite • H.265+',         950, 1250, 1200, 2500, 2, 'assets/products/dvr-nvr/DS-7116HGHI-K1.jpg'],
    ['prd_20', 'dvr-nvr', 'nvr-poe',  'DS-7104NI-Q1-4P', 'Hikvision', 'NVR Hikvision 4 Canaux IP (PoE)', '4 ports PoE intégrés • 4MP / H.265+',    810, 1050, 1000, 1600, 3, 'assets/products/dvr-nvr/DS-7104NI-Q1-4P.jpg'],
    ['prd_21', 'dvr-nvr', 'nvr-poe',  'DS-7608NI-Q2-8P', 'Hikvision', 'NVR Hikvision 8 Canaux IP (PoE)', '8 ports PoE intégrés • 4K • 2 SATA',    1220, 1590, 1600, 2900, 2, 'assets/products/dvr-nvr/DS-7608NI-Q2-8P.jpg'],
    ['prd_22', 'dvr-nvr', 'nvr-poe',  'NVR2116HS-S3',    'Dahua',     'NVR Dahua 16 Canaux IP 4K',       'Smart H.265+ • Accès mobile 24/7',      1980, 2590, 2200, 4200, 1, 'assets/products/dvr-nvr/NVR2116HS-S3.jpg'],
    ['prd_23', 'dvr-nvr', 'stockage', 'WD10PURZ',        'WD Purple', 'Disque Dur WD Purple 1 To',       'Spécial vidéosurveillance 24/7 • SATA',  560,  720,  650,  850, 7, 'assets/products/dvr-nvr/WD10PURZ.jpg'],
    ['prd_24', 'dvr-nvr', 'stockage', 'WD20PURZ',        'WD Purple', 'Disque Dur WD Purple 2 To',       'Spécial vidéosurveillance 24/7 • SATA',  820, 1050,  950, 1150, 5, 'assets/products/dvr-nvr/WD20PURZ.jpg'],

    // =========================================================================
    // 3. ROUTEURS Wi-Fi & 4G LTE (8)
    // =========================================================================
    ['prd_25', 'routeurs', 'wifi-home', 'MW306R',       'Mercusys', 'Routeur Wi-Fi Mercusys MW306R',       'Wi-Fi N 300Mbps • 3 antennes • Multi-mode', 120,  175,  150,  220, 10, 'assets/products/routeurs/MW306R.jpg'],
    ['prd_26', 'routeurs', 'wifi-home', 'TL-WR840N',    'TP-Link',  'Routeur Wi-Fi TP-Link TL-WR840N',     'Wi-Fi N 300Mbps • 4 ports LAN • Mode AP',   170,  240,  200,  280, 12, 'assets/products/routeurs/TL-WR840N.jpg'],
    ['prd_27', 'routeurs', 'wifi-home', 'MR30G',        'Mercusys', 'Routeur Gigabit Mercusys MR30G',      'AC1200 Dual-Band • Ports Gigabit',          255,  350,  320,  420,  6, 'assets/products/routeurs/MR30G.jpg'],
    ['prd_28', 'routeurs', 'wifi-home', 'ARCHER-C6',    'TP-Link',  'Routeur TP-Link Archer C6',           'AC1200 Dual-Band • Gigabit • 4 antennes',   310,  420,  390,  520,  5, 'assets/products/routeurs/ARCHER-C6.jpg'],
    ['prd_29', 'routeurs', 'wifi-6',    'ARCHER-C80',   'TP-Link',  'Routeur TP-Link Archer C80',          'AC1900 MU-MIMO • Haute couverture',         445,  590,  550,  700,  3, 'assets/products/routeurs/ARCHER-C80.jpg'],
    ['prd_30', 'routeurs', 'wifi-6',    'MR70X',        'Mercusys', 'Routeur Wi-Fi 6 Mercusys MR70X',      'AX1800 • Wi-Fi 6 rapide • Gigabit',         485,  650,  600,  780,  3, 'assets/products/routeurs/MR70X.jpg'],
    ['prd_31', 'routeurs', 'sim-4g',    'ARCHER-MR200', 'TP-Link',  'Modem Routeur 4G LTE TP-Link MR200',  'Carte SIM 4G • AC750 Dual-Band',            990, 1290,  900, 1450,  2, 'assets/products/routeurs/ARCHER-MR200.jpg'],
    ['prd_32', 'routeurs', 'sim-4g',    'ARCHER-MR600', 'TP-Link',  'Modem Routeur 4G+ Cat6 Archer MR600', 'Carte SIM 4G+ • AC1200 • Gigabit',         1850, 2350, 1800, 2600,  1, 'assets/products/routeurs/ARCHER-MR600.png'],

    // =========================================================================
    // 4. SWITCHS RÉSEAU & PoE (8)
    // =========================================================================
    ['prd_33', 'switchs', 'sw-std',     'TL-SG1005D',   'TP-Link',   'Switch 5 Ports Gigabit TP-Link',       '10/100/1000 Mbps • Non-PoE • Bureau',       78,  110,  100,  150, 14, 'assets/products/switchs/TL-SG1005D.jpg'],
    ['prd_34', 'switchs', 'sw-std',     'TL-SG1008D',   'TP-Link',   'Switch 8 Ports Gigabit TP-Link',       '10/100/1000 Mbps • Plug & Play',           115,  160,  150,  220, 10, 'assets/products/switchs/TL-SG1008D.jpg'],
    ['prd_35', 'switchs', 'sw-poe-sm',  'TL-LS105LP',   'TP-Link',   'Switch PoE 5 Ports TP-Link LS105LP',   '4 ports PoE (41W) + 1 Uplink • 250m',      260,  350,  300,  450,  7, 'assets/products/switchs/TL-LS105LP.jpg'],
    ['prd_36', 'switchs', 'sw-poe-sm',  'DS-3E0105P-E', 'Hikvision', 'Switch PoE 4 Ports Hikvision',         '4 ports PoE + 1 Uplink • Extend 250m',     290,  390,  350,  520,  8, 'assets/products/switchs/DS-3E0105P-E.png'],
    ['prd_37', 'switchs', 'sw-poe-sm',  'PFS3009-8ET',  'Dahua',     'Switch PoE 8 Ports Dahua',             '8 ports PoE + Uplink • Caméras IP',        430,  580,  500,  780,  5, 'assets/products/switchs/PFS3009-8ET.jpg'],
    ['prd_38', 'switchs', 'sw-poe-sm',  'TL-SG1210P',   'TP-Link',   'Switch Gigabit 8 Ports PoE+ TP-Link',  '8 PoE+ + 2 Uplink/SFP • Rack Pro',         760,  990,  850, 1250,  3, 'assets/products/switchs/TL-SG1210P.jpg'],
    ['prd_39', 'switchs', 'sw-poe-pro', 'DS-3E0318P-E', 'Hikvision', 'Switch PoE 16 Ports Hikvision',        '16 PoE + 2 Uplink Gigabit • Rack 19"',    1150, 1490, 1200, 2200,  2, 'assets/products/switchs/DS-3E0318P-E.jpg'],
    ['prd_40', 'switchs', 'sw-poe-pro', 'DS-3E0326P-E', 'Hikvision', 'Switch PoE 24 Ports Hikvision',        '24 PoE + 2 Uplink Gigabit/SFP • Pro',     1780, 2290, 1600, 3500,  1, 'assets/products/switchs/DS-3E0326P-E.jpg'],

    // =========================================================================
    // 5. POINTS D'ACCES Wi-Fi & MESH (8)
    // =========================================================================
    ['prd_41', 'points-acces', 'ap-int',  'EAP110',        'TP-Link',  "Point d'Accès TP-Link EAP110",         'Plafonnier • Wi-Fi N 300Mbps • PoE',      255,  350,  350,  600, 6, 'assets/products/points-acces/EAP110.jpg'],
    ['prd_42', 'points-acces', 'ap-ext',  'EAP110-OUT',    'TP-Link',  "Point d'Accès TP-Link EAP110-Outdoor", 'Extérieur IP65 • 300Mbps • Longue portée',290,  390,  400,  650, 5, 'assets/products/points-acces/EAP110-OUT.jpg'],
    ['prd_43', 'points-acces', 'ap-int',  'RG-RAP2200',    'Ruijie',   "Point d'Accès Ruijie Reyee RAP2200",   'Plafond • AC1300 Dual-Band • Cloud',      620,  820,  750, 1100, 4, 'assets/products/points-acces/RG-RAP2200.jpg'],
    ['prd_44', 'points-acces', 'ap-mesh', 'DECO-M4-2P',    'TP-Link',  'Système Mesh TP-Link Deco M4 (2/3P)',  'AC1200 • Maison & villa • Roaming',       720,  950,  850, 1300, 3, 'assets/products/points-acces/DECO-M4-2P.png'],
    ['prd_45', 'points-acces', 'ap-int',  'EAP225',        'TP-Link',  "Point d'Accès TP-Link Omada EAP225",   'Plafond • AC1350 Dual-Band • Gigabit',    760,  990,  750, 1150, 4, 'assets/products/points-acces/EAP225.png'],
    ['prd_46', 'points-acces', 'ap-ext',  'EAP225-OUT',    'TP-Link',  "Point d'Accès TP-Link EAP225-Outdoor", 'Extérieur IP65 • AC1200 • Longue portée', 840, 1090,  950, 1400, 3, 'assets/products/points-acces/EAP225-OUT.png'],
    ['prd_47', 'points-acces', 'ap-int',  'EAP245',        'TP-Link',  "Point d'Accès TP-Link Omada EAP245",   'Plafond • AC1750 MU-MIMO • Haute densité',1150, 1490, 1200, 1800, 2, 'assets/products/points-acces/EAP245.jpg'],
    ['prd_48', 'points-acces', 'ap-int',  'UNIFI-U6-LITE', 'Ubiquiti', "Point d'Accès Ubiquiti UniFi U6 Lite", 'Wi-Fi 6 AX1500 • PoE 802.3af',           1290, 1650, 1400, 1850, 2, 'assets/products/points-acces/UNIFI-U6-LITE.png'],

    // =========================================================================
    // 6. ANTENNES & CPE EXTÉRIEURS (8)
    // =========================================================================
    ['prd_49', 'antennes-cpe', 'cpe-ptp', 'CPE210',       'TP-Link',  'TP-Link Pharos CPE210 (2.4GHz)',  '9dBi • 300Mbps • Extérieur IPX5',      540,  720,  600,  850, 4, 'assets/products/antennes-cpe/CPE210.png'],
    ['prd_50', 'antennes-cpe', 'cpe-ptp', 'CPE510',       'TP-Link',  'TP-Link Pharos CPE510 (5GHz)',    '13dBi • 300Mbps • Longue portée',      680,  890,  750, 1050, 4, 'assets/products/antennes-cpe/CPE510.png'],
    ['prd_51', 'antennes-cpe', 'cpe-ptp', 'LOCO-M2',      'Ubiquiti', 'Ubiquiti NanoStation Loco M2',    '2.4GHz • airMAX • Compacte',           610,  790,  650,  900, 3, 'assets/products/antennes-cpe/LOCO-M2.png'],
    ['prd_52', 'antennes-cpe', 'cpe-ptp', 'LOCO-M5',      'Ubiquiti', 'Ubiquiti NanoStation Loco M5',    '5GHz • airMAX • Point-à-point',        650,  850,  700,  980, 4, 'assets/products/antennes-cpe/LOCO-M5.png'],
    ['prd_53', 'antennes-cpe', 'cpe-pro', 'LBE-M5-23',    'Ubiquiti', 'Ubiquiti LiteBeam M5 (23dBi)',    '5GHz • Longue distance • airMAX',      730,  950,  800, 1100, 3, 'assets/products/antennes-cpe/LBE-M5-23.png'],
    ['prd_54', 'antennes-cpe', 'cpe-pro', 'LBE-5AC-GEN2', 'Ubiquiti', 'Ubiquiti LiteBeam 5AC Gen2',      '5GHz AC • 450+ Mbps • 23dBi',          890, 1150, 1000, 1350, 2, 'assets/products/antennes-cpe/LBE-5AC-GEN2.jpg'],
    ['prd_55', 'antennes-cpe', 'cpe-pro', 'NSM5',         'Ubiquiti', 'Ubiquiti NanoStation M5 (NSM5)',  '5GHz • 16dBi • Double port Ethernet',  990, 1290, 1100, 1500, 2, 'assets/products/antennes-cpe/NSM5.png'],
    ['prd_56', 'antennes-cpe', 'cpe-ptp', 'SXT-SQ-LITE5', 'MikroTik', 'MikroTik SXTsq Lite5 (5GHz)',     '16dBi • Compacte • Liaison stable',    690,  890,  750, 1050, 3, 'assets/products/antennes-cpe/SXT-SQ-LITE5.png'],

    // =========================================================================
    // 7. ÉNERGIE & POMPAGE SOLAIRE (8)
    // =========================================================================
    ['prd_57', 'energie-solaire', 'pv-panel', 'PV-450W-MONO',  'Tier-1',   'Panneau Solaire 450Wc Mono PERC', 'Haut rendement • Garantie 25 ans',        740,   920,   800,  1050, 20, 'assets/products/energie-solaire/PV-450W-MONO.jpg'],
    ['prd_58', 'energie-solaire', 'pv-panel', 'PV-550W-NTYPE', 'Tier-1',   'Panneau Solaire 550Wc TOPCon',    'N-Type Bifacial • Pro & fermes',          840,  1050,   900,  1150, 16, 'assets/products/energie-solaire/PV-550W-NTYPE.jpg'],
    ['prd_59', 'energie-solaire', 'pv-inv',   'OND-HYB-5KW',   'Deye/Must','Onduleur Hybride 5kW Monophasé',  'Panneaux + Réseau + Batterie',           9200, 11500,  4500, 20000,  2, 'assets/products/energie-solaire/OND-HYB-5KW.jpg'],
    ['prd_60', 'energie-solaire', 'pv-inv',   'OND-HYB-8KW',   'Deye/Must','Onduleur Hybride 8kW / 10kW Pro', 'Villas, hôtels & entreprises',          14200, 17500, 14000, 28000,  1, 'assets/products/energie-solaire/OND-HYB-8KW.jpg'],
    ['prd_61', 'energie-solaire', 'pv-bat',   'BAT-LI-5KWH',   'Dyness',   'Batterie Lithium 5.12 kWh 48V',   'Stockage longue durée • LiFePO4',        9800, 12200, 12000, 14500,  2, 'assets/products/energie-solaire/BAT-LI-5KWH.jpg'],
    ['prd_62', 'energie-solaire', 'pv-pump',  'KIT-POMPE-1CV', 'Solaire',  'Kit Pompage Solaire 1 CV',        'Pompe + variateur • Jardins & puits',    5900,  7500,  5000,  9000,  2, 'assets/products/energie-solaire/KIT-POMPE-1CV.jpg'],
    ['prd_63', 'energie-solaire', 'pv-pump',  'KIT-POMPE-3CV', 'Solaire',  'Kit Pompage Solaire 3 CV',        'Irrigation fermes 1–2 ha • Souss-Massa',14800, 18500, 12000, 22000,  1, 'assets/products/energie-solaire/KIT-POMPE-3CV.jpg'],
    ['prd_64', 'energie-solaire', 'pv-light', 'LAMP-SOL-200W', 'LED Pro',  'Projecteur Solaire LED 200W',     'Éclairage ext. + panneau + télécom.',     310,   450,   350,   600, 12, 'assets/products/energie-solaire/LAMP-SOL-200W.jpg'],

    // =========================================================================
    // 8. ALARMES & CONTRÔLE D'ACCÈS (8)
    // =========================================================================
    ['prd_65', 'alarmes', 'alm-kit',   'AJAX-STARTER',  'Ajax',      'Kit Alarme sans fil Ajax StarterKit', 'Hub + PIR + Contact + Télécommande',   3150, 3950, 3800, 4100,  2, 'assets/products/alarmes/AJAX-STARTER.jpg'],
    ['prd_66', 'alarmes', 'alm-kit',   'AX-PRO-KIT',    'Hikvision', 'Kit Alarme Hikvision AX Pro',         'Centrale + capteurs + app mobile',     1750, 2250, 1900, 2600,  3, 'assets/products/alarmes/AX-PRO-KIT.jpg'],
    ['prd_67', 'alarmes', 'alm-kit',   'PIR-AX-PRO',    'Hikvision', 'Détecteur PIR sans fil AX Pro',       'Intérieur • Immunité animaux',          310,  420,  350,  550,  8, 'assets/products/alarmes/PIR-AX-PRO.jpg'],
    ['prd_68', 'alarmes', 'alm-kit',   'STREETSIREN',   'Hikvision', 'Sirène extérieure sans fil flash',    'LED + alarme puissante IP65',           980, 1290, 1000, 1600,  3, 'assets/products/alarmes/STREETSIREN.jpg'],
    ['prd_69', 'alarmes', 'alm-inter', 'DS-KIS602',     'Hikvision', 'Kit Visiophone IP Hikvision 7"',      'Écran tactile + platine + PoE / App',  2250, 2850, 2300, 4200,  2, 'assets/products/alarmes/DS-KIS602.jpg'],
    ['prd_70', 'alarmes', 'alm-inter', 'INTERPH-AUDIO', 'BPT/Pro',   'Interphone audio filaire',            'Combiné intérieur maison / bureau',     440,  590,  450,  850,  5, 'assets/products/alarmes/INTERPH-AUDIO.jpg'],
    ['prd_71', 'alarmes', 'alm-acc',   'CTRL-RFID-KIT', 'ZKTeco',    "Kit Contrôle d'Accès RFID",           'Clavier code + badge + ventouse',      1250, 1650, 1300, 2200,  3, 'assets/products/alarmes/CTRL-RFID-KIT.jpg'],
    ['prd_72', 'alarmes', 'alm-acc',   'BADGE-RFID-10', 'RFID',      'Lot de 10 badges RFID 125kHz',        'Cartes / porte-clés sans contact',       55,  100,   60,  150, 15, 'assets/products/alarmes/BADGE-RFID-10.jpg'],

    // =========================================================================
    // 9. CÂBLES, COFFRETS & ACCESSOIRES (8)
    // =========================================================================
    ['prd_73', 'cables-coffrets', 'cab-cable', 'CAT6-305M',     'Pro',  'Bobine Câble Réseau Cat6 (305m)',  'RJ45 • Haute stabilité • Int/Ext',    510,  680,  450,  850,  6, 'assets/products/cables-coffrets/CAT6-305M.jpg'],
    ['prd_74', 'cables-coffrets', 'cab-cable', 'KX6-100M',      'Pro',  'Bobine Câble Coaxial KX6 + Alim',  '100m • Spécial caméras HD + 12V',     240,  320,  220,  420,  8, 'assets/products/cables-coffrets/KX6-100M.jpg'],
    ['prd_75', 'cables-coffrets', 'cab-rack',  'COFFRET-6U',    '19"',  'Coffret Mural 19" 6U (+ étagère)', 'Porte vitrée + serrure',              340,  450,  500,  750,  5, 'assets/products/cables-coffrets/COFFRET-6U.jpg'],
    ['prd_76', 'cables-coffrets', 'cab-rack',  'COFFRET-9U',    '19"',  'Coffret Mural 19" 9U',             'Profondeur 450–600mm • Pro',          630,  820,  800, 1250,  3, 'assets/products/cables-coffrets/COFFRET-9U.jpg'],
    ['prd_77', 'cables-coffrets', 'cab-rack',  'COFFRET-12U',   '19"',  'Coffret Mural 19" 12U Pro',        'Grande capacité • Baie réseau & NVR', 960, 1250, 1250, 1800,  2, 'assets/products/cables-coffrets/COFFRET-12U.jpg'],
    ['prd_78', 'cables-coffrets', 'cab-acc',   'BALUN-HD-PAIR', 'HD',   'Paire Vidéo Balun HD (2MP/5MP)',   'HDCVI / TVI / AHD / CVBS',             18,   35,   25,   50, 35, 'assets/products/cables-coffrets/BALUN-HD-PAIR.jpg'],
    ['prd_79', 'cables-coffrets', 'cab-acc',   'ALIM-12V-10A',  'CCTV', 'Alimentation Centrale 12V 10A',    'Boîtier métal • Protection 9 canaux', 125,  180,  150,  280,  9, 'assets/products/cables-coffrets/ALIM-12V-10A.jpg'],
    ['prd_80', 'cables-coffrets', 'cab-acc',   'RJ45-LOT-100',  'Cat6', 'Connecteurs RJ45 Cat6 (100 pcs)',  'Pass-Through • Plaqué or',             60,   95,   70,  140, 12, 'assets/products/cables-coffrets/RJ45-LOT-100.jpg']
  ];

  return raw.map(([id, category, subType, ref, brand, designation, specs, buyPrice, sellPrice, marketMin, marketMax, stock, image], i) => ({
    id,
    ref,
    category,
    subType,
    sortOrder: i + 1,
    brand,
    designation,
    specs,
    unit: 'u',
    buyPrice,
    sellPrice,
    marketMin,
    marketMax,
    stock,
    minStock: 2,
    image,
    active: true
  }));
}

export function getSeedState() {
  const products = makeProducts();
  const findP = ref => products.find(p => p.ref === ref) || { id: '', ref, designation: ref, sellPrice: 0, image: '' };

  const clients = [
    { id: 'cli_1', type: 'entreprise',  name: 'Café & Restaurant Marina Vista', phone: '+212 6 61 00 11 22', email: 'contact@marinavista.ma', city: 'Agadir', address: 'Marina d’Agadir, Front de Mer', ice: '002451892000041', notes: 'Installation 8 caméras + Wi-Fi terrasse', createdAt: '2026-10-12T10:00:00Z' },
    { id: 'cli_2', type: 'ferme',       name: 'Domaine Agricole Souss Bio',     phone: '+212 6 70 22 33 44', email: 'direction@souss-bio.ma', city: 'Chtouka Aït Baha', address: 'Route de Biougra, Km 12', ice: '001984320000088', notes: 'Projet caméras solaires 4G + étude pompage 3CV', createdAt: '2026-11-02T09:30:00Z' },
    { id: 'cli_3', type: 'particulier', name: 'Villa M. Karim Benali',          phone: '+212 6 55 44 55 66', email: '', city: 'Taghazout', address: 'Lotissement Océan, Taghazout', ice: '', notes: 'ColorVu + visiophone IP', createdAt: '2026-11-18T14:20:00Z' },
    { id: 'cli_4', type: 'entreprise',  name: 'Pharmacie Al Amal Inezgane',     phone: '+212 5 28 83 10 20', email: 'alamal.pharma@gmail.com', city: 'Inezgane', address: 'Av. Hassan II, Centre', ice: '003112045000019', notes: 'Alarme AX Pro + 4 caméras', createdAt: '2026-12-01T11:00:00Z' }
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
      ['IMOU-CELL-PT-4G', 3, 1290],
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
