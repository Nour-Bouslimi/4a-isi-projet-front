// js/accueil.js
import { requeteApi } from './api.js';
import { extraireListe, formaterPrix, echapperHtml, formaterDateFr } from './utilitaires.js';

export async function chargerAccueil() {
    const containerMenus = document.getElementById('apercu-menus');
    const containerProduits = document.getElementById('apercu-produits');
    const containerFermetures = document.getElementById('prochaines-fermetures');

    try {
        const [resMenus, resProduits, resFermetures] = await Promise.all([
            requeteApi('/menus').catch(() => []),
            requeteApi('/produits').catch(() => []),
            requeteApi('/fermetures').catch(() => [])
        ]);

        const menus = extraireListe(resMenus);
        const produits = extraireListe(resProduits);
        const fermetures = extraireListe(resFermetures);

        if (containerMenus) {
            if (menus.length === 0) {
                containerMenus.innerHTML = `<div class="text-muted p-3">Aucun menu disponible actuellement.</div>`;
            } else {
                containerMenus.innerHTML = menus.slice(0, 3).map(m => `
                    <div class="col-md-4 mb-3">
                        <div class="card h-100 card-menu shadow-sm">
                            <div class="card-body">
                                <span class="badge bg-danger float-end fs-6">${formaterPrix(m.prix)}</span>
                                <h5 class="card-title text-danger">${echapperHtml(m.nom)}</h5>
                                <p class="card-text text-muted small"><i class="bi bi-calendar-event me-1"></i> ${formaterDateFr(m.date_debut)}</p>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        }

        if (containerProduits) {
            if (produits.length === 0) {
                containerProduits.innerHTML = `<div class="text-muted p-3">Aucun produit disponible actuellement.</div>`;
            } else {
                containerProduits.innerHTML = produits.slice(0, 4).map(p => `
                    <div class="col-md-3 col-6 mb-3">
                        <div class="card h-100 card-product shadow-sm text-center">
                            <div class="card-body">
                                <h6 class="card-title text-truncate">${echapperHtml(p.nom)}</h6>
                                <p class="text-danger fw-bold fs-5 mb-0">${formaterPrix(p.prix)}</p>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        }

        if (containerFermetures) {
            if (fermetures.length === 0) {
                containerFermetures.innerHTML = `<li class="list-group-item text-muted">Aucune fermeture planifiée.</li>`;
            } else {
                containerFermetures.innerHTML = fermetures.slice(0, 3).map(f => `
                    <li class="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                            <strong class="text-danger me-2"><i class="bi bi-calendar-x me-1"></i> ${formaterDateFr(f.date_fermeture)}</strong>
                            <span>${echapperHtml(f.motif)}</span>
                        </div>
                        <span class="badge bg-warning text-dark">Service fermé</span>
                    </li>
                `).join('');
            }
        }

    } catch (err) {
        console.error("Erreur lors du chargement de l'accueil:", err);
    }
}
