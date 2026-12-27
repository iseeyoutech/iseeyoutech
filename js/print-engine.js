/**
 * Branded A4 Print / PDF Engine for I SEE YOU TECH
 * Generates crisp Moroccan B2B documents:
 *  - DEVIS, FACTURE (with ICE + Montant en lettres!), BON DE LIVRAISON, FICHE INTERVENTION
 *  - Dynamic TARIF Sheet (with REAL product photos!)
 *  - Dossier Investisseur / Rapport Financier Exécutif
 */
import { CATEGORY_MAP, SUBTYPE_MAP } from './config.js';
import { esc, fmtMoney, fmtDate, numberToFrenchWords, groupAndSortProducts } from './utils.js';

function openPrintStage(html, docTitle = 'Document — I SEE YOU TECH') {
  const stage = document.getElementById('print-stage');
  if (!stage) return;
  stage.innerHTML = `
    <div class="print-toolbar no-print">
      <div class="pt-left">
        <strong>${esc(docTitle)}</strong>
      </div>
      <div class="pt-actions">
        <button class="btn btn-primary" onclick="window.print()">🖨️ Imprimer / Enregistrer en PDF</button>
        <button class="btn btn-ghost" id="close-print-stage">✕ Fermer</button>
      </div>
    </div>
    <div class="print-canvas">${html}</div>
  `;
  stage.classList.add('open');
  document.body.classList.add('print-open');
  document.title = docTitle;
  document.getElementById('close-print-stage').onclick = () => {
    stage.classList.remove('open');
    document.body.classList.remove('print-open');
    document.title = 'I SEE YOU TECH — Gestion & Portail Investisseurs';
  };
}

export function printCommercialDoc(doc, settings) {
  const typeMeta = {
    devis:        { label: 'DEVIS',                sub: 'Proposition Commerciale',     color: '#FD6A02' },
    facture:      { label: 'FACTURE',              sub: 'Facture Définitive',          color: '#141318' },
    bl:           { label: 'BON DE LIVRAISON',     sub: 'Attestation de Livraison',    color: '#0D9488' },
    intervention: { label: "FICHE D'INTERVENTION", sub: 'Visite Technique / Travaux',  color: '#2563EB' }
  }[doc.docType] || { label: 'DOCUMENT', sub: '', color: '#141318' };

  const isPriceDoc = doc.docType === 'devis' || doc.docType === 'facture';
  const showPhoto = doc.items.some(i => i.image);
  const client = doc.clientSnapshot || {};
  const remaining = Math.max(0, Number(doc.totalTtc || 0) - Number(doc.paidAmount || 0));

  const rowsHtml = (doc.items || []).map((it, idx) => {
    const lineHt = Number(it.qty || 0) * Number(it.unitPrice || 0);
    return `
      <tr>
        <td class="tc">${idx + 1}</td>
        <td class="tc" style="font-weight:700;font-size:11.5px;">${esc(it.ref || '—')}</td>
        ${showPhoto ? `<td class="tc">${it.image ? `<img src="${esc(it.image)}" alt="" style="max-height:42px;max-width:56px;object-fit:contain;margin:0 auto;display:block;"/>` : '—'}</td>` : ''}
        <td><strong>${esc(it.designation)}</strong></td>
        <td class="tc">${esc(it.qty)} ${esc(it.unit || 'u')}</td>
        ${isPriceDoc ? `<td class="tr">${fmtMoney(it.unitPrice, '')}</td><td class="tr"><strong>${fmtMoney(lineHt, '')}</strong></td>` : `<td class="tc">☐ OK</td>`}
      </tr>`;
  }).join('');

  const html = `
    <article class="a4-sheet">
      <div class="a4-top-stripe"></div>
      <div class="a4-header">
        <div>
          <img src="assets/logo-light.png" alt="I SEE YOU TECH" class="a4-logo"/>
          <div class="a4-co-info">
            <div>${esc(settings.address)}</div>
            <div>Tél / WhatsApp : <strong>${esc(settings.phone)}</strong> • ${esc(settings.email)}</div>
            <div>${esc(settings.website)}</div>
          </div>
        </div>
        <div class="a4-doc-head">
          <div class="a4-doc-type" style="color:${typeMeta.color};">${typeMeta.label}</div>
          <div class="a4-doc-sub">${typeMeta.sub}</div>
          <div class="a4-doc-num">N° <strong>${esc(doc.docNumber)}</strong></div>
          <div class="a4-doc-date">Date : <strong>${fmtDate(doc.issueDate)}</strong></div>
          ${doc.docType === 'devis' ? `<div class="a4-doc-date">Validité : <strong>${esc(doc.validityDays || 30)} jours</strong></div>` : ''}
          ${doc.dueDate ? `<div class="a4-doc-date">Échéance : <strong>${fmtDate(doc.dueDate)}</strong></div>` : ''}
        </div>
      </div>

      <div class="a4-client-box">
        <div class="a4-cb-label">${doc.docType === 'bl' ? 'LIVRÉ À / CLIENT' : 'DESTINATAIRE / CLIENT'}</div>
        <div class="a4-cb-name">${esc(client.name || 'Client Comptoir')}</div>
        <div class="a4-cb-meta">
          ${client.address ? `<div>${esc(client.address)}</div>` : ''}
          <div>${esc(client.city || 'Agadir')}${client.phone ? ` • Tél : ${esc(client.phone)}` : ''}${client.email ? ` • ${esc(client.email)}` : ''}</div>
          ${client.ice ? `<div><strong>ICE :</strong> ${esc(client.ice)}</div>` : ''}
        </div>
      </div>

      <table class="a4-table">
        <thead>
          <tr>
            <th style="width:4%">#</th>
            <th style="width:16%">Référence</th>
            ${showPhoto ? `<th style="width:10%">Photo</th>` : ''}
            <th>Désignation</th>
            <th style="width:9%">Qté</th>
            ${isPriceDoc ? `<th style="width:14%">P.U. HT (DH)</th><th style="width:15%">Total HT (DH)</th>` : `<th style="width:12%">Vérif.</th>`}
          </tr>
        </thead>
        <tbody>${rowsHtml || `<tr><td colspan="7" class="tc" style="padding:24px;color:#666;">Aucune ligne</td></tr>`}</tbody>
      </table>

      ${isPriceDoc ? `
      <div class="a4-summary-grid">
        <div class="a4-words-box">
          <div class="a4-cb-label">ARRÊTÉ ${doc.docType === 'facture' ? 'LA PRÉSENTE FACTURE' : 'LE PRÉSENT DEVIS'} À LA SOMME DE :</div>
          <div class="a4-words">${esc(numberToFrenchWords(doc.totalTtc))} TTC.</div>
          ${doc.notes ? `<div class="a4-notes"><strong>Conditions / Notes :</strong> ${esc(doc.notes)}</div>` : ''}
          ${doc.docType === 'facture' && doc.paidAmount > 0 ? `
            <div class="a4-paid-strip">
              <span>Avance / Payé : <strong>${fmtMoney(doc.paidAmount)}</strong></span>
              <span>Reste à payer : <strong style="color:${remaining > 0 ? '#DC2626' : '#059669'};">${fmtMoney(remaining)}</strong></span>
            </div>` : ''}
          ${settings.warrantyNote ? `<div class="a4-warranty">${esc(settings.warrantyNote)}</div>` : ''}
        </div>
        <div class="a4-totals-box">
          ${doc.discount > 0 ? `<div class="tot-row"><span>Remise commerciale</span><strong>- ${fmtMoney(doc.discount)}</strong></div>` : ''}
          <div class="tot-row"><span>Total HT</span><strong>${fmtMoney(doc.subtotalHt)}</strong></div>
          <div class="tot-row"><span>TVA (${esc(doc.tvaRate)}%)</span><strong>${fmtMoney(doc.tvaAmount)}</strong></div>
          <div class="tot-row tot-grand"><span>TOTAL TTC</span><strong>${fmtMoney(doc.totalTtc)}</strong></div>
          <div class="tot-pay">Mode de règlement : ${esc(doc.paymentMethod || 'Espèces / Virement')}</div>
        </div>
      </div>` : `
      <div class="a4-bl-notes">
        <strong>Observations / Travaux effectués :</strong>
        <p>${esc(doc.notes || 'Matériel livré conforme et testé sur site. Garantie selon conditions générales I SEE YOU TECH.')}</p>
      </div>`}

      <div class="a4-signatures">
        <div class="sig-box">
          <div class="sig-title">Pour I SEE YOU TECH (${esc(settings.managerName)})</div>
          <div class="sig-area">Cachet &amp; Signature</div>
        </div>
        <div class="sig-box">
          <div class="sig-title">${doc.docType === 'devis' ? 'Bon pour accord — Client' : doc.docType === 'bl' ? 'Reçu conforme — Client' : 'Signature Client'}</div>
          <div class="sig-area">Nom, Date &amp; Signature</div>
        </div>
      </div>

      <footer class="a4-footer">
        <div><strong>${esc(settings.companyName)}</strong> — ${esc(settings.taglineFr)}</div>
        <div class="a4-legal">
          ICE : ${esc(settings.ice)} • IF : ${esc(settings.ifId)} • RC : ${esc(settings.rc)} • TP : ${esc(settings.patente)}
          ${settings.rib && settings.rib !== '—' ? ` • RIB (${esc(settings.bankName)}) : ${esc(settings.rib)}` : ''}
        </div>
      </footer>
    </article>`;

  openPrintStage(html, `${doc.docNumber} — ${client.name || 'Client'}`);
}

export function printTarifSheet(products, categoryId, settings, opts = {}) {
  const { subTypeId = 'all', groupBy = 'subType', sortBy = 'custom' } = opts;
  const filtered = products.filter(p => {
    if (p.active === false) return false;
    const mc = categoryId === 'all' || p.category === categoryId;
    const ms = subTypeId === 'all' || p.subType === subTypeId;
    return mc && ms;
  });
  const stInfo = subTypeId !== 'all' ? SUBTYPE_MAP[subTypeId] : null;
  const catInfo = stInfo
    ? { labelFr: stInfo.labelFr, badge: `${filtered.length} RÉFÉRENCES` }
    : categoryId === 'all'
    ? { labelFr: 'Catalogue Général Complet', badge: `${filtered.length} RÉFÉRENCES` }
    : { ...(CATEGORY_MAP[categoryId] || { labelFr: categoryId }), badge: `${filtered.length} RÉFÉRENCES` };

  const groups = groupAndSortProducts(filtered, {
    groupBy: groupBy === 'subType' && categoryId === 'all' ? 'category' : groupBy,
    sortBy,
    groupOrder: settings.groupOrder || [],
    subtypeMap: SUBTYPE_MAP,
    categoryMap: CATEGORY_MAP,
    lang: 'fr'
  });

  // Paginate rows cleanly (up to 9 rows per A4 sheet, counting group header rows as 0.7)
  const pages = [];
  let cur = [];
  let score = 0;
  for (const g of groups) {
    if (groupBy !== 'none') {
      if (score >= 8) { pages.push(cur); cur = []; score = 0; }
      cur.push({ kind: 'header', label: `${g.icon || ''} ${g.label}`, count: g.items.length, color: g.color || '#141318' });
      score += 0.7;
    }
    for (const p of g.items) {
      if (score >= 9.2) { pages.push(cur); cur = []; score = 0; }
      cur.push({ kind: 'item', p });
      score += 1;
    }
  }
  if (cur.length || !pages.length) pages.push(cur);

  const pagesHtml = pages.map((rows, pIdx) => `
    <article class="a4-sheet a4-tarif">
      <div class="a4-top-stripe"></div>
      <div class="a4-header" style="padding-bottom:14px;">
        <img src="assets/logo-light.png" alt="I SEE YOU TECH" style="height:64px;width:auto;"/>
        <div style="text-align:right;">
          <div style="font-size:40px;font-weight:800;letter-spacing:2px;color:#FD6A02;line-height:0.95;">TARIF</div>
          <div style="font-size:13.5px;font-weight:700;color:#141318;letter-spacing:1.4px;text-transform:uppercase;margin-top:4px;">${esc(catInfo.labelFr)}</div>
          <div style="font-size:10.5px;font-weight:600;color:#6B7280;letter-spacing:1px;text-transform:uppercase;">● ${esc(settings.city)} &amp; ${esc(settings.region)} • Prix Public TTC (DH)</div>
        </div>
      </div>
      <div class="a4-tarif-bar">
        <span>${esc(catInfo.labelFr)}</span>
        <span class="a4-tarif-badge">${filtered.length} RÉF. • PAGE ${pIdx + 1}/${pages.length}</span>
      </div>
      <table class="a4-table a4-tarif-table">
        <thead>
          <tr>
            <th style="width:20%">Référence</th>
            <th style="width:41%">Désignation</th>
            <th style="width:21%">Image</th>
            <th style="width:18%">Prix (DH)</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(r => r.kind === 'header'
            ? `<tr><td colspan="4" style="background:${r.color};color:#FFF;font-weight:800;font-size:11.5px;padding:6px 10px;text-transform:uppercase;letter-spacing:0.6px;">${esc(r.label)} <span style="opacity:.85;float:right;">${r.count} réf.</span></td></tr>`
            : `<tr>
                <td class="tc" style="font-weight:700;font-size:11.5px;">${esc(r.p.ref)}<div style="font-size:9.5px;color:#6B7280;font-weight:600;">${esc(r.p.brand)}</div></td>
                <td class="tc">
                  <strong style="font-size:11.8px;text-transform:uppercase;">${esc(r.p.designation)}</strong>
                  ${r.p.specs ? `<div style="font-size:9.8px;color:#4B5563;margin-top:2px;">${esc(r.p.specs)}</div>` : ''}
                </td>
                <td class="tc" style="background:#FFF;padding:3px;">
                  ${r.p.image ? `<img src="${esc(r.p.image)}" alt="${esc(r.p.ref)}" style="max-height:66px;max-width:100%;object-fit:contain;margin:0 auto;display:block;"/>` : '—'}
                </td>
                <td class="tc" style="font-size:15px;font-weight:800;white-space:nowrap;">${fmtMoney(r.p.sellPrice, '')} <span style="font-size:10.5px;color:#FD6A02;">DH</span>
                  ${r.p.marketMin > 0 && r.p.marketMax > 0 ? `<div style="font-size:8.8px;color:#6B7280;font-weight:600;">Marché: ${fmtMoney(r.p.marketMin,'',false)}–${fmtMoney(r.p.marketMax,'',false)}</div>` : ''}
                </td>
              </tr>`).join('') || `<tr><td colspan="4" class="tc" style="padding:30px;">Aucun produit</td></tr>`}
        </tbody>
      </table>
      <footer class="a4-footer" style="margin-top:auto;">
        <div><strong>${esc(settings.companyName)}</strong> — Tél/WhatsApp : ${esc(settings.phone)} • ${esc(settings.city)}</div>
        <div>Prix indicatifs TTC en DH (hors pose &amp; câblage) • Page ${pIdx + 1}/${pages.length}</div>
      </footer>
    </article>`).join('');

  openPrintStage(pagesHtml, `TARIF — ${catInfo.labelFr}`);
}

export function printInvestorDossier(state) {
  const { settings, products, clients, documents, projects, expenses, leads } = state;
  const factures = documents.filter(d => d.docType === 'facture');
  const devis = documents.filter(d => d.docType === 'devis');
  const totalInvoiced = factures.reduce((s, d) => s + Number(d.totalTtc || 0), 0);
  const totalPaid = factures.reduce((s, d) => s + Number(d.paidAmount || 0), 0);
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const netProfit = totalPaid - totalExpenses;
  const pipelineValue = devis.filter(d => d.status === 'envoye' || d.status === 'accepte').reduce((s, d) => s + Number(d.totalTtc || 0), 0);
  const stockValue = products.reduce((s, p) => s + (Number(p.buyPrice || 0) * Number(p.stock || 0)), 0);

  const catBreakdown = Object.entries(
    products.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {})
  ).map(([cid, cnt]) => ({ label: CATEGORY_MAP[cid]?.labelFr || cid, cnt })).sort((a, b) => b.cnt - a.cnt);

  const html = `
    <article class="a4-sheet">
      <div class="a4-top-stripe"></div>
      <div class="a4-header">
        <img src="assets/logo-light.png" alt="I SEE YOU TECH" class="a4-logo"/>
        <div class="a4-doc-head">
          <div class="a4-doc-type" style="color:#FD6A02;font-size:24px;">DOSSIER INVESTISSEUR</div>
          <div class="a4-doc-sub">Présentation Exécutive &amp; Performance</div>
          <div class="a4-doc-date">Édité le : <strong>${fmtDate(new Date().toISOString().slice(0, 10))}</strong></div>
          <div class="a4-doc-date">Gestionnaire : <strong>${esc(settings.managerName)}</strong></div>
        </div>
      </div>

      <div class="a4-inv-banner">
        <div>
          <h3>Vision &amp; Modèle Économique — ${esc(settings.city)} / ${esc(settings.region)}</h3>
          <p>${esc(settings.companyName)} développe un pôle multi-services à forte demande locale : démarrage rentable par la <strong>vidéosurveillance (HD/IP/4G solaire)</strong>, suivi d’un déploiement progressif vers les <strong>réseaux Wi-Fi Pro, alarmes &amp; contrôle d’accès</strong>, puis l’<strong>énergie et le pompage solaire agricole</strong> dans la région Souss-Massa.</p>
        </div>
      </div>

      <div class="a4-kpi-grid">
        <div class="a4-kpi"><span>Chiffre d'Affaires Facturé</span><strong>${fmtMoney(totalInvoiced)}</strong></div>
        <div class="a4-kpi"><span>Encaissements Reçus</span><strong style="color:#059669;">${fmtMoney(totalPaid)}</strong></div>
        <div class="a4-kpi"><span>Dépenses Enregistrées</span><strong style="color:#DC2626;">${fmtMoney(totalExpenses)}</strong></div>
        <div class="a4-kpi"><span>Trésorerie Nette Actuelle</span><strong style="color:#FD6A02;">${fmtMoney(netProfit)}</strong></div>
        <div class="a4-kpi"><span>Pipeline Devis Actifs</span><strong>${fmtMoney(pipelineValue)}</strong></div>
        <div class="a4-kpi"><span>Valeur Stock (Achat)</span><strong>${fmtMoney(stockValue)}</strong></div>
      </div>

      <h4 class="a4-sec-title">1. Portefeuille Produits &amp; Services (${products.length} références actives)</h4>
      <table class="a4-table" style="margin-bottom:16px;">
        <thead><tr><th>Pôle / Catégorie</th><th style="width:18%" class="tc">Références</th><th style="width:28%">Cible Marché Souss-Massa</th></tr></thead>
        <tbody>
          ${catBreakdown.map(c => `<tr><td><strong>${esc(c.label)}</strong></td><td class="tc">${c.cnt}</td><td>Particuliers, Commerces, Fermes, PME</td></tr>`).join('')}
        </tbody>
      </table>

      <h4 class="a4-sec-title">2. Chantiers &amp; Projets Réalisés / En Cours (${projects.length})</h4>
      <table class="a4-table" style="margin-bottom:16px;">
        <thead><tr><th>Projet</th><th>Ville</th><th class="tr">Budget (DH)</th><th class="tc">Avancement</th><th class="tc">Statut</th></tr></thead>
        <tbody>
          ${projects.map(p => `<tr><td><strong>${esc(p.title)}</strong></td><td>${esc(p.city)}</td><td class="tr">${fmtMoney(p.budget, '')}</td><td class="tc">${p.progress}%</td><td class="tc">${esc(p.status)}</td></tr>`).join('')}
        </tbody>
      </table>

      <h4 class="a4-sec-title">3. Feuille de Route &amp; Allocation du Financement</h4>
      <div class="a4-roadmap-3">
        <div><strong>Phase 1</strong><br/>Vidéosurveillance HD/IP &amp; Kits Solaires 4G. Acquisition des premiers contrats récurrents &amp; trésorerie rapide.</div>
        <div><strong>Phase 2</strong><br/>Réseaux Wi-Fi Pro, Switchs PoE, Alarmes &amp; Contrôle d’accès pour hôtels, cafés, pharmacies et bureaux.</div>
        <div><strong>Phase 3</strong><br/>Énergie photovoltaïque &amp; pompage solaire agricole (Chtouka, Taroudant, Tiznit). Objectif : croissance et expansion durable dans la région Souss-Massa.</div>
      </div>

      <footer class="a4-footer" style="margin-top:auto;">
        <div><strong>${esc(settings.companyName)}</strong> — Direction &amp; Accompagnement : ${esc(settings.managerName)} (${esc(settings.managerRoleFr)})</div>
        <div>${esc(settings.phone)} • ${esc(settings.email)} • ${clients.length} clients • ${leads.length} demandes entrantes</div>
      </footer>
    </article>`;

  openPrintStage(html, `Dossier Investisseur — ${settings.companyName}`);
}
