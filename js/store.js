/**
 * Reactive Cloud-First Store (Supabase Primary + Lightweight Public Cache)
 * Private records (clients, documents, projects, expenses, leads) are ONLY
 * loaded & persisted when authenticated via Supabase Auth.
 */
import { DEFAULT_SETTINGS } from './config.js';
import { getSeedState } from './seed-data.js';
import { uid, todayISO, calcDocTotals } from './utils.js';
import {
  isSupabaseConfigured,
  pushLeadPublic,
  pullPublicFromSupabase,
  pullAllFromSupabase,
  pushAllToSupabase,
  deleteRemoteRecord
} from './supabase-client.js';

const PUBLIC_CACHE_KEY = 'icu_tech_public_v3';
const LANG_KEY = 'icu_tech_lang_v1';

class Store {
  constructor() {
    this.listeners = new Set();
    this.authenticated = false;
    this.syncTimer = null;
    this.state = this.loadPublicInitial();
  }

  loadPublicInitial() {
    const lang = localStorage.getItem(LANG_KEY) || DEFAULT_SETTINGS.lang;
    try {
      const raw = localStorage.getItem(PUBLIC_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}), lang },
          products: Array.isArray(parsed.products) && parsed.products.length
            ? parsed.products
            : getSeedState().products.map(p => ({ ...p, buyPrice: 0 })),
          clients: [],
          documents: [],
          projects: [],
          expenses: [],
          leads: [],
          lastSync: null
        };
      }
    } catch (e) {
      console.warn('Resetting corrupt public cache:', e);
    }
    return {
      settings: { ...DEFAULT_SETTINGS, lang },
      products: getSeedState().products.map(p => ({ ...p, buyPrice: 0 })),
      clients: [],
      documents: [],
      projects: [],
      expenses: [],
      leads: [],
      lastSync: null
    };
  }

  setAuthenticated(isAuth) {
    this.authenticated = Boolean(isAuth);
  }

  persistPublic() {
    try {
      localStorage.setItem(LANG_KEY, this.state.settings.lang || 'fr');
      localStorage.setItem(PUBLIC_CACHE_KEY, JSON.stringify({
        settings: this.state.settings,
        products: this.state.products.map(p => ({
          id: p.id, ref: p.ref, category: p.category, subType: p.subType || '', sortOrder: Number(p.sortOrder || 0),
          designation: p.designation, specs: p.specs, brand: p.brand, unit: p.unit, buyPrice: 0,
          sellPrice: p.sellPrice, marketMin: Number(p.marketMin || 0), marketMax: Number(p.marketMax || 0),
          stock: p.stock, minStock: p.minStock, image: p.image, active: p.active
        }))
      }));
      // Remove legacy v1 cache that held demo private records
      localStorage.removeItem('icu_tech_state_v1');
    } catch (e) {
      console.error('LocalStorage quota warning:', e);
    }
  }

  clearPrivateData() {
    this.authenticated = false;
    clearTimeout(this.syncTimer);
    this.state = {
      ...this.state,
      products: this.state.products.map(p => ({ ...p, buyPrice: 0 })),
      clients: [],
      documents: [],
      projects: [],
      expenses: [],
      leads: [],
      lastSync: null
    };
    this.persistPublic();
    this.listeners.forEach(fn => fn(this.state));
  }

  emit({ sync = true } = {}) {
    this.persistPublic();
    this.listeners.forEach(fn => fn(this.state));
    if (sync && this.authenticated && isSupabaseConfigured()) {
      this.scheduleAutoPush();
    }
  }

  scheduleAutoPush() {
    clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(async () => {
      try {
        await this.syncPush({ silent: true });
      } catch (e) {
        console.warn('Auto sync warning:', e.message);
      }
    }, 650);
  }

  async deleteRemote(table, id) {
    if (!this.authenticated || !isSupabaseConfigured() || !id) return;
    try {
      await deleteRemoteRecord(table, id);
    } catch (e) {
      console.warn(`Remote delete failed (${table}/${id}):`, e.message);
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /* ---- Language (Public preference) ---- */
  setLang(lang) {
    this.state.settings = { ...this.state.settings, lang };
    localStorage.setItem(LANG_KEY, lang);
    this.persistPublic();
    this.listeners.forEach(fn => fn(this.state));
  }

  /* ---- Settings ---- */
  updateSettings(patch) {
    this.state.settings = { ...this.state.settings, ...patch };
    this.emit({ sync: this.authenticated });
  }

  /* ---- Products / Dynamic TARIF ---- */
  saveProduct(prod) {
    const clean = {
      id: prod.id || uid('prd'),
      ref: (prod.ref || '').trim().toUpperCase(),
      category: prod.category || 'cameras',
      subType: (prod.subType || '').trim(),
      sortOrder: Number(prod.sortOrder ?? 999),
      designation: (prod.designation || '').trim(),
      specs: (prod.specs || '').trim(),
      brand: (prod.brand || '').trim(),
      unit: (prod.unit || 'u').trim(),
      buyPrice: Number(prod.buyPrice || 0),
      sellPrice: Number(prod.sellPrice || 0),
      marketMin: Number(prod.marketMin || 0),
      marketMax: Number(prod.marketMax || 0),
      stock: Number(prod.stock || 0),
      minStock: Number(prod.minStock ?? 2),
      image: prod.image || '',
      active: prod.active !== false
    };
    const idx = this.state.products.findIndex(p => p.id === clean.id);
    if (idx >= 0) this.state.products[idx] = clean;
    else this.state.products.unshift(clean);
    this.emit();
    return clean;
  }

  moveProductOrder(id, direction, scopeIds) {
    const list = scopeIds.map(sid => this.state.products.find(p => p.id === sid)).filter(Boolean);
    const idx = list.findIndex(p => p.id === id);
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return;
    // Normalize sequential sortOrder in scope first
    list.forEach((p, i) => { p.sortOrder = (i + 1) * 10; });
    const tmp = list[idx].sortOrder;
    list[idx].sortOrder = list[swapIdx].sortOrder;
    list[swapIdx].sortOrder = tmp;
    this.emit();
  }

  moveGroupOrder(subTypeId, direction, visibleOrderIds) {
    const order = Array.isArray(this.state.settings.groupOrder) && this.state.settings.groupOrder.length
      ? [...this.state.settings.groupOrder]
      : [...visibleOrderIds];
    visibleOrderIds.forEach(gid => { if (!order.includes(gid)) order.push(gid); });
    const idx = visibleOrderIds.indexOf(subTypeId);
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= visibleOrderIds.length) return;
    const neighborId = visibleOrderIds[swapIdx];
    const a = order.indexOf(subTypeId);
    const b = order.indexOf(neighborId);
    if (a >= 0 && b >= 0) {
      [order[a], order[b]] = [order[b], order[a]];
      this.state.settings = { ...this.state.settings, groupOrder: order };
      this.emit();
    }
  }

  deleteProduct(id) {
    this.state.products = this.state.products.filter(p => p.id !== id);
    this.emit({ sync: false });
    this.deleteRemote('products', id);
  }

  bulkAdjustPrices(category, percent) {
    const pct = Number(percent || 0);
    if (!pct) return 0;
    let count = 0;
    this.state.products = this.state.products.map(p => {
      if (category === 'all' || p.category === category) {
        count++;
        const nextSell = Math.max(0, Math.round(p.sellPrice * (1 + pct / 100)));
        return { ...p, sellPrice: nextSell };
      }
      return p;
    });
    this.emit();
    return count;
  }

  /* ---- Clients ---- */
  saveClient(cli) {
    const clean = {
      id: cli.id || uid('cli'),
      type: cli.type || 'particulier',
      name: (cli.name || '').trim(),
      phone: (cli.phone || '').trim(),
      email: (cli.email || '').trim(),
      city: (cli.city || 'Agadir').trim(),
      address: (cli.address || '').trim(),
      ice: (cli.ice || '').trim(),
      notes: (cli.notes || '').trim(),
      createdAt: cli.createdAt || new Date().toISOString()
    };
    const idx = this.state.clients.findIndex(c => c.id === clean.id);
    if (idx >= 0) this.state.clients[idx] = clean;
    else this.state.clients.unshift(clean);
    this.emit();
    return clean;
  }

  deleteClient(id) {
    this.state.clients = this.state.clients.filter(c => c.id !== id);
    this.emit({ sync: false });
    this.deleteRemote('clients', id);
  }

  /* ---- Documents (Devis, Facture, BL, Intervention) ---- */
  nextDocNumber(docType) {
    const prefixMap = { devis: 'DEV', facture: 'FAC', bl: 'BL', intervention: 'INT' };
    const prefix = prefixMap[docType] || 'DOC';
    const year = new Date().getFullYear();
    const same = this.state.documents.filter(d => d.docType === docType && (d.docNumber || '').startsWith(`${prefix}-${year}-`));
    const maxNum = same.reduce((m, d) => {
      const n = parseInt((d.docNumber || '').split('-').pop(), 10);
      return isNaN(n) ? m : Math.max(m, n);
    }, 0);
    return `${prefix}-${year}-${String(maxNum + 1).padStart(3, '0')}`;
  }

  saveDocument(doc) {
    const tvaRate = doc.tvaRate !== undefined ? Number(doc.tvaRate) : Number(this.state.settings.defaultTva ?? 20);
    const totals = calcDocTotals(doc.items || [], doc.discount || 0, tvaRate);
    const clientObj = this.state.clients.find(c => c.id === doc.clientId) || doc.clientSnapshot || { name: 'Client Comptoir', city: 'Agadir' };
    const clean = {
      id: doc.id || uid('doc'),
      docType: doc.docType || 'devis',
      docNumber: (doc.docNumber || this.nextDocNumber(doc.docType || 'devis')).trim(),
      clientId: doc.clientId || null,
      clientSnapshot: {
        name: clientObj.name || '',
        phone: clientObj.phone || '',
        email: clientObj.email || '',
        city: clientObj.city || 'Agadir',
        address: clientObj.address || '',
        ice: clientObj.ice || ''
      },
      issueDate: doc.issueDate || todayISO(),
      dueDate: doc.dueDate || '',
      validityDays: Number(doc.validityDays || 30),
      status: doc.status || (doc.docType === 'facture' ? 'en_attente' : doc.docType === 'bl' ? 'livree' : 'brouillon'),
      items: (doc.items || []).map(it => ({
        productId: it.productId || '',
        ref: (it.ref || '').trim(),
        designation: (it.designation || '').trim(),
        unit: it.unit || 'u',
        qty: Number(it.qty || 1),
        unitPrice: Number(it.unitPrice || 0),
        image: it.image || ''
      })),
      discount: totals.discount,
      tvaRate: totals.tvaRate,
      subtotalHt: totals.subtotalHt,
      tvaAmount: totals.tvaAmount,
      totalTtc: totals.totalTtc,
      paidAmount: Number(doc.paidAmount || 0),
      paymentMethod: doc.paymentMethod || 'Espèces / Virement',
      sourceDocId: doc.sourceDocId || null,
      notes: (doc.notes || '').trim(),
      createdAt: doc.createdAt || new Date().toISOString()
    };
    const idx = this.state.documents.findIndex(d => d.id === clean.id);
    if (idx >= 0) this.state.documents[idx] = clean;
    else this.state.documents.unshift(clean);
    this.emit();
    return clean;
  }

  deleteDocument(id) {
    this.state.documents = this.state.documents.filter(d => d.id !== id);
    this.emit({ sync: false });
    this.deleteRemote('documents', id);
  }

  convertDocument(sourceId, targetType) {
    const src = this.state.documents.find(d => d.id === sourceId);
    if (!src) return null;
    if (src.docType === 'devis' && targetType === 'facture') {
      src.status = 'accepte';
    }
    const created = this.saveDocument({
      docType: targetType,
      docNumber: this.nextDocNumber(targetType),
      clientId: src.clientId,
      clientSnapshot: src.clientSnapshot,
      issueDate: todayISO(),
      status: targetType === 'facture' ? 'en_attente' : 'livree',
      items: src.items.map(x => ({ ...x })),
      discount: src.discount,
      tvaRate: src.tvaRate,
      paidAmount: 0,
      paymentMethod: src.paymentMethod,
      sourceDocId: src.id,
      notes: src.notes
    });
    return created;
  }

  /* ---- Projects / Chantiers ---- */
  saveProject(p) {
    const client = this.state.clients.find(c => c.id === p.clientId);
    const clean = {
      id: p.id || uid('prj'),
      title: (p.title || '').trim(),
      clientId: p.clientId || null,
      clientName: client ? client.name : (p.clientName || ''),
      city: (p.city || (client?.city || 'Agadir')).trim(),
      category: p.category || 'cameras',
      status: p.status || 'planifie',
      startDate: p.startDate || todayISO(),
      endDate: p.endDate || '',
      budget: Number(p.budget || 0),
      progress: Math.min(100, Math.max(0, Number(p.progress || 0))),
      technician: (p.technician || this.state.settings.managerName || 'Ayoub').trim(),
      notes: (p.notes || '').trim()
    };
    const idx = this.state.projects.findIndex(x => x.id === clean.id);
    if (idx >= 0) this.state.projects[idx] = clean;
    else this.state.projects.unshift(clean);
    this.emit();
    return clean;
  }

  deleteProject(id) {
    this.state.projects = this.state.projects.filter(x => x.id !== id);
    this.emit({ sync: false });
    this.deleteRemote('projects', id);
  }

  /* ---- Expenses ---- */
  saveExpense(e) {
    const clean = {
      id: e.id || uid('exp'),
      date: e.date || todayISO(),
      category: e.category || 'materiel',
      label: (e.label || '').trim(),
      amount: Number(e.amount || 0),
      projectId: e.projectId || '',
      paymentMethod: e.paymentMethod || 'Espèces',
      notes: (e.notes || '').trim()
    };
    const idx = this.state.expenses.findIndex(x => x.id === clean.id);
    if (idx >= 0) this.state.expenses[idx] = clean;
    else this.state.expenses.unshift(clean);
    this.emit();
    return clean;
  }

  deleteExpense(id) {
    this.state.expenses = this.state.expenses.filter(x => x.id !== id);
    this.emit({ sync: false });
    this.deleteRemote('expenses', id);
  }

  /* ---- Leads (from public devis request form) ---- */
  async addLead(lead) {
    const clean = {
      id: uid('lead'),
      name: (lead.name || '').trim(),
      phone: (lead.phone || '').trim(),
      city: (lead.city || 'Agadir').trim(),
      service: lead.service || 'Vidéosurveillance',
      placeType: lead.placeType || 'Commerce',
      message: (lead.message || '').trim(),
      status: 'nouveau',
      createdAt: new Date().toISOString()
    };
    if (isSupabaseConfigured()) {
      await pushLeadPublic(clean);
    }
    // Only add to in-memory list when signed in as admin
    if (this.authenticated) {
      this.state.leads.unshift(clean);
      this.listeners.forEach(fn => fn(this.state));
    }
    return clean;
  }

  updateLeadStatus(id, status) {
    const l = this.state.leads.find(x => x.id === id);
    if (l) { l.status = status; this.emit(); }
  }

  deleteLead(id) {
    this.state.leads = this.state.leads.filter(x => x.id !== id);
    this.emit({ sync: false });
    this.deleteRemote('leads', id);
  }

  /* ---- Backup / Reset / Cloud Sync ---- */
  exportJson() {
    return JSON.stringify(this.state, null, 2);
  }

  importJson(raw) {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.products)) throw new Error('Fichier de sauvegarde invalide.');
    this.state = {
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      products: parsed.products,
      clients: parsed.clients || [],
      documents: parsed.documents || [],
      projects: parsed.projects || [],
      expenses: parsed.expenses || [],
      leads: parsed.leads || [],
      lastSync: new Date().toISOString()
    };
    this.emit();
  }

  async loadPublicCloud() {
    if (!isSupabaseConfigured()) return;
    try {
      const pub = await pullPublicFromSupabase();
      if (!pub) return;
      const currentLang = localStorage.getItem(LANG_KEY) || this.state.settings.lang || DEFAULT_SETTINGS.lang;
      this.state = {
        ...this.state,
        settings: pub.settings ? { ...DEFAULT_SETTINGS, ...pub.settings, lang: currentLang } : this.state.settings,
        products: pub.products.length ? pub.products : this.state.products
      };
      this.persistPublic();
      this.listeners.forEach(fn => fn(this.state));
    } catch (e) {
      console.warn('Public cloud load skipped:', e.message);
    }
  }

  async syncPush({ silent = false } = {}) {
    await pushAllToSupabase(this.state);
    this.state.lastSync = new Date().toISOString();
    this.persistPublic();
    if (!silent) this.listeners.forEach(fn => fn(this.state));
  }

  async syncPull() {
    const remote = await pullAllFromSupabase();
    const currentLang = localStorage.getItem(LANG_KEY) || this.state.settings.lang || DEFAULT_SETTINGS.lang;
    this.state = {
      settings: remote.settings ? { ...DEFAULT_SETTINGS, ...remote.settings, lang: currentLang } : this.state.settings,
      products: remote.products.length ? remote.products : this.state.products,
      clients: remote.clients,
      documents: remote.documents,
      projects: remote.projects,
      expenses: remote.expenses,
      leads: remote.leads,
      lastSync: new Date().toISOString()
    };
    this.persistPublic();
    this.listeners.forEach(fn => fn(this.state));
  }
}

export const store = new Store();
