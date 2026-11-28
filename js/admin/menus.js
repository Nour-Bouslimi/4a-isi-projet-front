// js/admin/menus.js
import { exigerAdministrateur } from '../auth.js';
import { requeteApi } from '../api.js';
import { extraireListe, formaterPrix, echapperHtml, formaterDateFr } from '../utilitaires.js';
import { afficherToast, afficherConfirmation } from '../notifications.js';

export async function chargerAdminMenus() {
    if (!await exigerAdministrateur()) return;

    const container = document.getElementById('table-admin-menus');
    if (!container) return;

    container.innerHTML = `<tr><td colspan="5" class="text-center py-4"><div class="spinner-border text-danger"></div></td></tr>`;

    try {
        const res = await requeteApi('/menus');
        const menus = extraireListe(res);

        if (menus.length === 0) {
            container.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">Aucun menu configuré.</td></tr>`;
            return;
        }

        container.innerHTML = menus.map(m => `
            <tr>
                <td>#${m.id}</td>
                <td class="fw-bold">${echapperHtml(m.nom)}</td>
                <td>${formaterPrix(m.prix)}</td>
                <td><small>${formaterDateFr(m.date_debut)} - ${formaterDateFr(m.date_fin)}</small></td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1 btn-edit-dispo" data-id="${m.id}" data-debut="${m.date_debut || ''}" data-fin="${m.date_fin || ''}">
                        <i class="bi bi-calendar-range"></i> Dates
                    </button>
                    <button class="btn btn-sm btn-outline-danger btn-suppr-menu" data-id="${m.id}" data-nom="${echapperHtml(m.nom)}">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        document.querySelectorAll('.btn-edit-dispo').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('edit-menu-id').value = btn.dataset.id;
                document.getElementById('edit-menu-date-debut').value = btn.dataset.debut;
                document.getElementById('edit-menu-date-fin').value = btn.dataset.fin;
                const modal = new bootstrap.Modal(document.getElementById('modalEditDispo'));
                modal.show();
            });
        });

        document.querySelectorAll('.btn-suppr-menu').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                const nom = btn.dataset.nom;
                const confirme = await afficherConfirmation(`Voulez-vous vraiment supprimer le menu "${nom}" (#${id}) ?`);
                if (confirme) {
                    try {
                        await requeteApi(`/menus/${id}`, { method: 'DELETE' });
                        afficherToast("Menu supprimé", "success");
                        chargerAdminMenus();
                    } catch (err) {
                        afficherToast(`Erreur: ${err.message}`, "danger");
                    }
                }
            });
        });

    } catch (err) {
        container.innerHTML = `<tr><td colspan="5" class="text-center text-danger py-4">${echapperHtml(err.message)}</td></tr>`;
    }
}
