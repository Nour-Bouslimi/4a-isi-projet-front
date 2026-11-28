// js/admin/produits.js
import { exigerAdministrateur } from '../auth.js';
import { requeteApi } from '../api.js';
import { extraireListe, formaterPrix, echapperHtml } from '../utilitaires.js';
import { afficherToast, afficherConfirmation } from '../notifications.js';

export async function chargerAdminProduits() {
    if (!await exigerAdministrateur()) return;

    const container = document.getElementById('table-admin-produits');
    if (!container) return;

    container.innerHTML = `<tr><td colspan="6" class="text-center py-4"><div class="spinner-border text-danger"></div></td></tr>`;

    try {
        const res = await requeteApi('/produits');
        const produits = extraireListe(res);

        if (produits.length === 0) {
            container.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">Aucun produit configuré.</td></tr>`;
            return;
        }

        container.innerHTML = produits.map(p => `
            <tr>
                <td>#${p.id}</td>
                <td class="fw-bold">${echapperHtml(p.nom)}</td>
                <td>${formaterPrix(p.prix)}</td>
                <td><span class="badge ${p.stock > 0 ? 'bg-success' : 'bg-danger'}">${p.stock ?? 'N/A'}</span></td>
                <td>
                    <span class="badge ${p.disponible !== false ? 'bg-success' : 'bg-secondary'}">
                        ${p.disponible !== false ? 'Disponible' : 'Indisponible'}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1 btn-edit-stock" data-id="${p.id}" data-stock="${p.stock || 0}" data-dispo="${p.disponible !== false}">
                        <i class="bi bi-pencil"></i> Stock
                    </button>
                    <button class="btn btn-sm btn-outline-danger btn-suppr-prod" data-id="${p.id}" data-nom="${echapperHtml(p.nom)}">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        document.querySelectorAll('.btn-edit-stock').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('edit-prod-id').value = btn.dataset.id;
                document.getElementById('edit-prod-stock').value = btn.dataset.stock;
                document.getElementById('edit-prod-dispo').checked = btn.dataset.dispo === 'true';
                const modal = new bootstrap.Modal(document.getElementById('modalEditStock'));
                modal.show();
            });
        });

        document.querySelectorAll('.btn-suppr-prod').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                const nom = btn.dataset.nom;
                const confirme = await afficherConfirmation(`Voulez-vous vraiment supprimer le produit "${nom}" (#${id}) ?`);
                if (confirme) {
                    try {
                        await requeteApi(`/produits/${id}`, { method: 'DELETE' });
                        afficherToast("Produit supprimé", "success");
                        chargerAdminProduits();
                    } catch (err) {
                        afficherToast(`Erreur: ${err.message}`, "danger");
                    }
                }
            });
        });

    } catch (err) {
        container.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-4">${echapperHtml(err.message)}</td></tr>`;
    }
}
