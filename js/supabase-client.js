/**
 * Modern ES Module Supabase Client Wrapper (Zero build step, 100% Free Tier)
 * Dynamically imports @supabase/supabase-js@2 from jsDelivr only when configured.
 */
import { SUPABASE_DEFAULTS } from './config.js';

const CRED_KEY = 'icu_supabase_creds_v1';
let clientInstance = null;
let loadedKey = '';

export function getSupabaseCreds() {
  try {
    const saved = JSON.parse(localStorage.getItem(CRED_KEY) || '{}');
    return {
      url: (saved.url || SUPABASE_DEFAULTS.url || '').trim(),
      anonKey: (saved.anonKey || SUPABASE_DEFAULTS.anonKey || '').trim()
    };
  } catch {
    return { url: SUPABASE_DEFAULTS.url, anonKey: SUPABASE_DEFAULTS.anonKey };
  }
}

export function saveSupabaseCreds(url, anonKey) {
  localStorage.setItem(CRED_KEY, JSON.stringify({ url: url.trim(), anonKey: anonKey.trim() }));
  clientInstance = null;
  loadedKey = '';
}

export function isSupabaseConfigured() {
  const { url, anonKey } = getSupabaseCreds();
  return Boolean(url && anonKey && url.startsWith('http'));
}

export async function getSupabase() {
  const { url, anonKey } = getSupabaseCreds();
  if (!url || !anonKey) return null;
  const sig = `${url}|${anonKey}`;
  if (clientInstance && loadedKey === sig) return clientInstance;
  const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm');
  clientInstance = mod.createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
  loadedKey = sig;
  return clientInstance;
}

export async function getSessionUser() {
  const sb = await getSupabase();
  if (!sb) return null;
  const { data: sessionData } = await sb.auth.getSession();
  if (!sessionData?.session) return null;
  // Verify token server-side so deleted/revoked users cannot stay logged in
  const { data: userData, error } = await sb.auth.getUser();
  if (error || !userData?.user) return null;
  return userData.user;
}

export async function subscribeAuthChange(callback) {
  const sb = await getSupabase();
  if (!sb) return null;
  const { data } = sb.auth.onAuthStateChange((_event, session) => {
    callback(session?.user || null, _event);
  });
  return data?.subscription || null;
}

export async function signInSupabase(email, password) {
  const sb = await getSupabase();
  if (!sb) throw new Error('Supabase non configuré.');
  const { data, error } = await sb.auth.signInWithPassword({
    email: String(email || '').trim(),
    password: String(password || '')
  });
  if (error) throw error;
  return data.user;
}

export async function signOutSupabase() {
  const sb = await getSupabase();
  if (!sb) return;
  await sb.auth.signOut();
}

export async function pullPublicFromSupabase() {
  const sb = await getSupabase();
  if (!sb) return null;
  const [settingsR, prodR] = await Promise.all([
    sb.from('company_settings').select('data').eq('id', 1).maybeSingle(),
    sb.from('products').select('id,ref,category,sub_type,sort_order,designation,specs,brand,unit,sell_price,market_min,market_max,stock,min_stock,image_url,active').eq('active', true).order('sort_order').order('category').order('ref')
  ]);
  if (settingsR.error) throw settingsR.error;
  if (prodR.error) throw prodR.error;
  return {
    settings: settingsR.data?.data || null,
    products: (prodR.data || []).map(p => ({
      id: p.id, ref: p.ref, category: p.category, subType: p.sub_type || '', sortOrder: Number(p.sort_order || 0),
      designation: p.designation, specs: p.specs || '', brand: p.brand || '', unit: p.unit || 'u',
      buyPrice: 0, sellPrice: Number(p.sell_price || 0),
      marketMin: Number(p.market_min || 0), marketMax: Number(p.market_max || 0),
      stock: Number(p.stock || 0), minStock: Number(p.min_stock || 2),
      image: p.image_url || '', active: p.active !== false
    }))
  };
}

export async function pushLeadPublic(lead) {
  const sb = await getSupabase();
  if (!sb) throw new Error('Supabase non configuré.');
  const { error } = await sb.from('leads').insert({
    id: lead.id,
    name: lead.name,
    phone: lead.phone,
    city: lead.city || 'Agadir',
    service: lead.service || 'Vidéosurveillance',
    place_type: lead.placeType || 'Commerce',
    message: lead.message || '',
    status: 'nouveau'
  });
  if (error) throw error;
  return true;
}

export async function deleteRemoteRecord(table, id) {
  const sb = await getSupabase();
  if (!sb) return;
  const { error } = await sb.from(table).delete().eq('id', id);
  if (error) throw error;
}

export async function pullAllFromSupabase() {
  const sb = await getSupabase();
  if (!sb) throw new Error('Supabase non configuré.');
  const [settingsR, prodR, cliR, docR, projR, expR, leadR] = await Promise.all([
    sb.from('company_settings').select('*').eq('id', 1).maybeSingle(),
    sb.from('products').select('*').order('sort_order').order('category').order('ref'),
    sb.from('clients').select('*').order('created_at', { ascending: false }),
    sb.from('documents').select('*').order('created_at', { ascending: false }),
    sb.from('projects').select('*').order('updated_at', { ascending: false }),
    sb.from('expenses').select('*').order('date', { ascending: false }),
    sb.from('leads').select('*').order('created_at', { ascending: false })
  ]);
  for (const r of [settingsR, prodR, cliR, docR, projR, expR, leadR]) {
    if (r.error) throw r.error;
  }
  return {
    settings: settingsR.data?.data || null,
    products: (prodR.data || []).map(p => ({
      id: p.id, ref: p.ref, category: p.category, subType: p.sub_type || '', sortOrder: Number(p.sort_order || 0),
      designation: p.designation, specs: p.specs || '', brand: p.brand || '', unit: p.unit || 'u',
      buyPrice: Number(p.buy_price || 0), sellPrice: Number(p.sell_price || 0),
      marketMin: Number(p.market_min || 0), marketMax: Number(p.market_max || 0),
      stock: Number(p.stock || 0), minStock: Number(p.min_stock || 2),
      image: p.image_url || '', active: p.active !== false
    })),
    clients: (cliR.data || []).map(c => ({
      id: c.id, type: c.type, name: c.name, phone: c.phone || '',
      email: c.email || '', city: c.city || 'Agadir', address: c.address || '',
      ice: c.ice || '', notes: c.notes || '', createdAt: c.created_at
    })),
    documents: (docR.data || []).map(d => ({
      id: d.id, docType: d.doc_type, docNumber: d.doc_number,
      clientId: d.client_id, clientSnapshot: d.client_snapshot || {},
      issueDate: d.issue_date, dueDate: d.due_date || '',
      validityDays: Number(d.validity_days || 30), status: d.status,
      items: d.items || [], discount: Number(d.discount || 0),
      tvaRate: Number(d.tva_rate ?? 20), subtotalHt: Number(d.subtotal_ht || 0),
      tvaAmount: Number(d.tva_amount || 0), totalTtc: Number(d.total_ttc || 0),
      paidAmount: Number(d.paid_amount || 0), paymentMethod: d.payment_method || '',
      sourceDocId: d.source_doc_id || null, notes: d.notes || '', createdAt: d.created_at
    })),
    projects: (projR.data || []).map(p => ({
      id: p.id, title: p.title, clientId: p.client_id, clientName: p.client_name || '',
      city: p.city || 'Agadir', category: p.category || 'cameras', status: p.status,
      startDate: p.start_date || '', endDate: p.end_date || '',
      budget: Number(p.budget || 0), progress: Number(p.progress || 0),
      technician: p.technician || 'Ayoub', notes: p.notes || ''
    })),
    expenses: (expR.data || []).map(e => ({
      id: e.id, date: e.date, category: e.category, label: e.label,
      amount: Number(e.amount || 0), projectId: e.project_id || '',
      paymentMethod: e.payment_method || 'Espèces', notes: e.notes || ''
    })),
    leads: (leadR.data || []).map(l => ({
      id: l.id, name: l.name, phone: l.phone, city: l.city || 'Agadir',
      service: l.service || '', placeType: l.place_type || '',
      message: l.message || '', status: l.status || 'nouveau', createdAt: l.created_at
    }))
  };
}

export async function pushAllToSupabase(state) {
  const sb = await getSupabase();
  if (!sb) throw new Error('Supabase non configuré.');
  const user = await getSessionUser();
  if (!user) throw new Error('Connectez-vous à Supabase avant de synchroniser.');

  const settingsRes = await sb.from('company_settings').upsert({ id: 1, data: state.settings });
  if (settingsRes.error) throw settingsRes.error;

  if (state.products.length) {
    const rows = state.products.map(p => ({
      id: p.id, ref: p.ref, category: p.category, sub_type: p.subType || '', sort_order: Number(p.sortOrder || 0),
      designation: p.designation, specs: p.specs || '', brand: p.brand || '', unit: p.unit || 'u',
      buy_price: Number(p.buyPrice || 0), sell_price: Number(p.sellPrice || 0),
      market_min: Number(p.marketMin || 0), market_max: Number(p.marketMax || 0),
      stock: Number(p.stock || 0), min_stock: Number(p.minStock || 2),
      image_url: p.image || '', active: p.active !== false
    }));
    const { error } = await sb.from('products').upsert(rows);
    if (error) throw error;
  }

  if (state.clients.length) {
    const rows = state.clients.map(c => ({
      id: c.id, type: c.type || 'particulier', name: c.name, phone: c.phone || '',
      email: c.email || '', city: c.city || 'Agadir', address: c.address || '',
      ice: c.ice || '', notes: c.notes || ''
    }));
    const { error } = await sb.from('clients').upsert(rows);
    if (error) throw error;
  }

  if (state.documents.length) {
    const rows = state.documents.map(d => ({
      id: d.id, doc_type: d.docType, doc_number: d.docNumber,
      client_id: d.clientId || null, client_snapshot: d.clientSnapshot || {},
      issue_date: d.issueDate, due_date: d.dueDate || null,
      validity_days: Number(d.validityDays || 30), status: d.status,
      items: d.items || [], discount: Number(d.discount || 0),
      tva_rate: Number(d.tvaRate ?? 20), subtotal_ht: Number(d.subtotalHt || 0),
      tva_amount: Number(d.tvaAmount || 0), total_ttc: Number(d.totalTtc || 0),
      paid_amount: Number(d.paidAmount || 0), payment_method: d.paymentMethod || '',
      source_doc_id: d.sourceDocId || null, notes: d.notes || ''
    }));
    const { error } = await sb.from('documents').upsert(rows);
    if (error) throw error;
  }

  if (state.projects.length) {
    const rows = state.projects.map(p => ({
      id: p.id, title: p.title, client_id: p.clientId || null, client_name: p.clientName || '',
      city: p.city || 'Agadir', category: p.category || 'cameras', status: p.status || 'planifie',
      start_date: p.startDate || null, end_date: p.endDate || null,
      budget: Number(p.budget || 0), progress: Number(p.progress || 0),
      technician: p.technician || 'Ayoub', notes: p.notes || ''
    }));
    const { error } = await sb.from('projects').upsert(rows);
    if (error) throw error;
  }

  if (state.expenses.length) {
    const rows = state.expenses.map(e => ({
      id: e.id, date: e.date, category: e.category || 'materiel', label: e.label,
      amount: Number(e.amount || 0), project_id: e.projectId || null,
      payment_method: e.paymentMethod || 'Espèces', notes: e.notes || ''
    }));
    const { error } = await sb.from('expenses').upsert(rows);
    if (error) throw error;
  }

  if (state.leads.length) {
    const rows = state.leads.map(l => ({
      id: l.id, name: l.name, phone: l.phone, city: l.city || 'Agadir',
      service: l.service || '', place_type: l.placeType || '',
      message: l.message || '', status: l.status || 'nouveau'
    }));
    const { error } = await sb.from('leads').upsert(rows);
    if (error) throw error;
  }
  return true;
}
