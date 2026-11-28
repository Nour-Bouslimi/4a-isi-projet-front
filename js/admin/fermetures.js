// js/admin/fermetures.js
import { exigerAdministrateur } from '../auth.js';
import { requeteApi } from '../api.js';
import { extraireListe, echapperHtml, formaterDateFr } from '../utilitaires.js';
import { afficherToast, afficherConfirmation } from '../notifications.js';

export async function chargerAdminFermetures() {
    if (!await exigerAdministrateur()) return;

    const container = document.getElementById('table-admin-fermetures');
    if (!container) return;

    container.innerHTML = `<tr><td colspan="4" class="text-center py-4"><div class="spinner-border text-danger"></div></td></tr>`;

    try {
        const res = await requeteApi('/fermetures');
        const fermetures = extraireListe(res);

        if (fermetures.length === 0) {
            container.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-muted">Aucune fermeture enregistrée.</td></tr>`;
            return;
        }

        container.innerHTML = fermetures.map(f => `
            <tr>
                <td>#${f.id}</td>
                <td class="fw-bold text-danger">${formaterDateFr(f.date_fermeture)}</td>
                <td>${echapperHtml(f.motif)}</td>
                <td>
                    <button class="btn btn-sm btn-outline-danger btn-suppr-ferm" data-id="${f.id}">
                        <i class="bi bi-trash"></i> Supprimer
                    </button>
                </td>
            </tr>
        `).join('');

        document.querySelectorAll('.btn-suppr-ferm').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                const confirme = await afficherConfirmation(`Supprimer la fermeture #${id} ?`);
                if (confirme) {
                    try {
                        await requeteApi(`/fermetures/${id}`, { method: 'DELETE' });
                        afficherToast("Fermeture supprimée", "success");
                        chargerAdminFermetures();
                    } catch (err) {
                        afficherToast(`Erreur: ${err.message}`, "danger");
                    }
                }
            });
        });

    } catch (err) {
        container.innerHTML = `<tr><td colspan="4" class="text-center text-danger py-4">${echapperHtml(err.message)}</td></tr>`;
    }
}
