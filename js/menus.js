// js/menus.js
import { requeteApi } from './api.js';
import { extraireListe, formaterPrix, echapperHtml, formaterDateFr } from './utilitaires.js';
import { ajouterAuPanier } from './panier.js';

let tousLesMenus = [];

export async function chargerMenus() {
    const container = document.getElementById('liste-menus');
    if (!container) return;

    container.innerHTML = Array(4).fill(0).map(() => `
        <div class="col-md-6 mb-4">
            <div class="card skeleton skeleton-card"></div>
        </div>
    `).join('');

    try {
        const res = await requeteApi('/menus');
        tousLesMenus = extraireListe(res);
        filtrerEtAfficherMenus();
    } catch (err) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="alert alert-danger shadow-sm">
                    <i class="bi bi-exclamation-triangle-fill fs-3 d-block mb-2"></i>
                    Impossible de charger les menus. ${echapperHtml(err.message)}
                </div>
            </div>
        `;
    }
}

export function filtrerEtAfficherMenus() {
    const container = document.getElementById('liste-menus');
    if (!container) return;

    const recherche = (document.getElementById('recherche-menu')?.value || '').toLowerCase();
    const aujourdhui = new Date().toISOString().split('T')[0];

    let filtrer = tousLesMenus.filter(m => {
        return m.nom && m.nom.toLowerCase().includes(recherche);
    });

    if (filtrer.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    <i class="bi bi-journal-x"></i>
                    <h4>Aucun menu disponible</h4>
                    <p class="text-muted">Aucune formule ne correspond à votre recherche actuellement.</p>
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = filtrer.map(m => {
        let statutBadge = '<span class="badge bg-success">Permanent</span>';
        let expire = false;

        if (m.date_debut && m.date_fin) {
            if (aujourdhui < m.date_debut) {
                statutBadge = '<span class="badge bg-info text-dark">Prochainement</span>';
            } else if (aujourdhui > m.date_fin) {
                statutBadge = '<span class="badge bg-secondary">Expiré</span>';
                expire = true;
            } else {
                statutBadge = '<span class="badge bg-success">Disponible</span>';
            }
        }

        const dateTexte = m.date_debut ? `Du ${formaterDateFr(m.date_debut)} au ${formaterDateFr(m.date_fin)}` : 'Formule permanente';

        return `
            <div class="col-md-6 mb-4">
                <div class="card h-100 card-menu shadow-sm">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h4 class="card-title text-danger mb-0">${echapperHtml(m.nom)}</h4>
                            ${statutBadge}
                        </div>
                        <p class="text-muted small mb-2"><i class="bi bi-calendar-range me-1"></i> ${dateTexte}</p>
                        
                        <h3 class="text-dark fw-bold my-3">${formaterPrix(m.prix)}</h3>

                        <div class="mt-auto">
                            <button class="btn btn-danger w-100 btn-ajouter-menu" 
                                    data-id="${m.id}" data-nom="${echapperHtml(m.nom)}" data-prix="${m.prix}" ${expire ? 'disabled' : ''}>
                                <i class="bi bi-cart-plus-fill me-1"></i> Réserver ce menu
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    document.querySelectorAll('.btn-ajouter-menu').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const nom = btn.dataset.nom;
            const prix = parseFloat(btn.dataset.prix);
            ajouterAuPanier({ id, nom, prix, type: 'menu', quantite: 1 });
        });
    });
}
