// js/produits.js
import { requeteApi } from './api.js';
import { extraireListe, formaterPrix, echapperHtml } from './utilitaires.js';
import { ajouterAuPanier } from './panier.js';

let tousLesProduits = [];

export async function chargerProduits() {
    const container = document.getElementById('liste-produits');
    if (!container) return;

    container.innerHTML = Array(6).fill(0).map(() => `
        <div class="col-md-4 col-sm-6 mb-4">
            <div class="card skeleton skeleton-card"></div>
        </div>
    `).join('');

    try {
        const res = await requeteApi('/produits');
        tousLesProduits = extraireListe(res);
        filtrerEtAfficherProduits();
    } catch (err) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="alert alert-danger shadow-sm">
                    <i class="bi bi-exclamation-triangle-fill fs-3 d-block mb-2"></i>
                    Impossible de charger les produits. ${echapperHtml(err.message)}
                </div>
            </div>
        `;
    }
}

export function filtrerEtAfficherProduits() {
    const container = document.getElementById('liste-produits');
    if (!container) return;

    const recherche = (document.getElementById('recherche-produit')?.value || '').toLowerCase();
    const filtreDispo = document.getElementById('filtre-disponibilite')?.value || 'tous';
    const tri = document.getElementById('tri-produit')?.value || 'nom-asc';

    let filtrer = tousLesProduits.filter(p => {
        const correspondNom = p.nom && p.nom.toLowerCase().includes(recherche);
        const dispo = p.disponible !== false && (p.stock === undefined || p.stock > 0);
        
        if (filtreDispo === 'disponible') return correspondNom && dispo;
        if (filtreDispo === 'indisponible') return correspondNom && !dispo;
        return correspondNom;
    });

    filtrer.sort((a, b) => {
        if (tri === 'nom-asc') return (a.nom || '').localeCompare(b.nom || '');
        if (tri === 'nom-desc') return (b.nom || '').localeCompare(a.nom || '');
        if (tri === 'prix-asc') return parseFloat(a.prix) - parseFloat(b.prix);
        if (tri === 'prix-desc') return parseFloat(b.prix) - parseFloat(a.prix);
        return 0;
    });

    if (filtrer.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    <i class="bi bi-search"></i>
                    <h4>Aucun produit trouvé</h4>
                    <p class="text-muted">Essayez d'ajuster vos critères de recherche ou de filtrage.</p>
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = filtrer.map(p => {
        const disponible = p.disponible !== false && (p.stock === undefined || p.stock > 0);
        return `
            <div class="col-md-4 col-sm-6 mb-4">
                <div class="card h-100 card-product shadow-sm">
                    <img src="assets/img/placeholder-food.svg" class="card-img-top img-placeholder-food" alt="${echapperHtml(p.nom)}">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h5 class="card-title mb-0">${echapperHtml(p.nom)}</h5>
                            <span class="badge ${disponible ? 'bg-success' : 'bg-danger'}">
                                ${disponible ? (p.stock !== undefined ? `Stock: ${p.stock}` : 'Disponible') : 'Rupture'}
                            </span>
                        </div>
                        <h4 class="text-danger fw-bold my-3">${formaterPrix(p.prix)}</h4>
                        <div class="mt-auto d-flex gap-2">
                            <input type="number" class="form-control form-control-sm quantity-control input-qty-${p.id}" value="1" min="1" max="${p.stock || 99}" ${!disponible ? 'disabled' : ''}>
                            <button class="btn btn-danger btn-sm flex-grow-1 btn-ajouter-panier" 
                                    data-id="${p.id}" data-nom="${echapperHtml(p.nom)}" data-prix="${p.prix}" ${!disponible ? 'disabled' : ''}>
                                <i class="bi bi-cart-plus me-1"></i> Ajouter
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    document.querySelectorAll('.btn-ajouter-panier').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const nom = btn.dataset.nom;
            const prix = parseFloat(btn.dataset.prix);
            const qtyInput = document.querySelector(`.input-qty-${id}`);
            const quantite = qtyInput ? parseInt(qtyInput.value) || 1 : 1;

            ajouterAuPanier({ id, nom, prix, type: 'produit', quantite });
        });
    });
}
