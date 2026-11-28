// js/panier.js
import { PANIER_STORAGE_KEY } from './config.js';
import { formaterPrix, echapperHtml } from './utilitaires.js';
import { afficherToast } from './notifications.js';

export function obtenirPanier() {
    try {
        return JSON.parse(localStorage.getItem(PANIER_STORAGE_KEY)) || [];
    } catch (e) {
        return [];
    }
}

export function sauvegarderPanier(panier) {
    localStorage.setItem(PANIER_STORAGE_KEY, JSON.stringify(panier));
    mettreAJourBadgePanier();
}

export function ajouterAuPanier(item) {
    const panier = obtenirPanier();
    const existant = panier.find(i => i.id === item.id && i.type === item.type);
    if (existant) {
        existant.quantite += (item.quantite || 1);
    } else {
        panier.push({
            id: item.id,
            nom: item.nom,
            prix: parseFloat(item.prix),
            type: item.type,
            quantite: item.quantite || 1
        });
    }
    sauvegarderPanier(panier);
    afficherToast(`"${item.nom}" ajouté au panier !`, 'success');
}

export function supprimerLignePanier(id, type) {
    let panier = obtenirPanier();
    panier = panier.filter(i => !(i.id === id && i.type === type));
    sauvegarderPanier(panier);
}

export function modifierQuantitePanier(id, type, nouvelleQuantite) {
    const q = parseInt(nouvelleQuantite);
    let panier = obtenirPanier();
    if (q <= 0) {
        supprimerLignePanier(id, type);
        return;
    }
    const item = panier.find(i => i.id === id && i.type === type);
    if (item) {
        item.quantite = q;
        sauvegarderPanier(panier);
    }
}

export function viderPanier() {
    localStorage.removeItem(PANIER_STORAGE_KEY);
    mettreAJourBadgePanier();
}

export function calculerTotalPanier() {
    const panier = obtenirPanier();
    return panier.reduce((sum, item) => sum + (item.prix * item.quantite), 0);
}

export function mettreAJourBadgePanier() {
    const badge = document.getElementById('badge-panier-count');
    if (badge) {
        const panier = obtenirPanier();
        const totalItems = panier.reduce((sum, i) => sum + i.quantite, 0);
        badge.textContent = totalItems;
        if (totalItems > 0) {
            badge.classList.remove('d-none');
        } else {
            badge.classList.add('d-none');
        }
    }
}

export async function chargerPagePanier() {
    const container = document.getElementById('contenu-panier-lignes');
    const totalElem = document.getElementById('panier-total-prix');
    if (!container) return;

    const panier = obtenirPanier();

    if (panier.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-5">
                    <div class="empty-state">
                        <i class="bi bi-cart-x"></i>
                        <h4>Votre panier est vide</h4>
                        <p class="text-muted">Découvrez nos formules et produits pour effectuer votre réservation.</p>
                        <a href="produits.html" class="btn btn-danger mt-2"><i class="bi bi-basket me-1"></i> Parcourir le catalogue</a>
                    </div>
                </td>
            </tr>
        `;
        if (totalElem) totalElem.textContent = formaterPrix(0);
        return;
    }

    container.innerHTML = panier.map(item => `
        <tr>
            <td>
                <span class="badge ${item.type === 'menu' ? 'bg-danger' : 'bg-secondary'} me-1">
                    ${item.type === 'menu' ? 'Menu' : 'Produit'}
                </span>
                <strong>${echapperHtml(item.nom)}</strong>
            </td>
            <td>${formaterPrix(item.prix)}</td>
            <td style="width: 130px;">
                <input type="number" class="form-control form-control-sm quantity-control input-qty-panier" 
                       min="1" value="${item.quantite}" 
                       data-id="${item.id}" data-type="${item.type}">
            </td>
            <td class="fw-bold">${formaterPrix(item.prix * item.quantite)}</td>
            <td>
                <button class="btn btn-outline-danger btn-sm btn-suppr-ligne" data-id="${item.id}" data-type="${item.type}">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    if (totalElem) totalElem.textContent = formaterPrix(calculerTotalPanier());

    document.querySelectorAll('.input-qty-panier').forEach(input => {
        input.addEventListener('change', (e) => {
            const id = parseInt(e.target.dataset.id);
            const type = e.target.dataset.type;
            modifierQuantitePanier(id, type, e.target.value);
            chargerPagePanier();
        });
    });

    document.querySelectorAll('.btn-suppr-ligne').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const type = btn.dataset.type;
            supprimerLignePanier(id, type);
            chargerPagePanier();
            afficherToast("Article retiré du panier", "info");
        });
    });
}
