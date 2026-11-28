// js/admin/utilisateurs.js
import { exigerAdministrateur } from '../auth.js';
import { requeteApi } from '../api.js';
import { extraireListe, echapperHtml } from '../utilitaires.js';
import { afficherToast, afficherConfirmation } from '../notifications.js';

export async function chargerAdminUtilisateurs() {
    if (!await exigerAdministrateur()) return;

    const container = document.getElementById('table-admin-utilisateurs');
    const selectUser = document.getElementById('select-user-dynamique');
    if (!container) return;

    container.innerHTML = `<tr><td colspan="5" class="text-center py-4"><div class="spinner-border text-danger"></div></td></tr>`;

    try {
        // Tentative de récupération dynamique des utilisateurs si l'API l'offre ou extraction via les données accessibles
        let utilisateurs = [];
        try {
            const res = await requeteApi('/utilisateurs');
            utilisateurs = extraireListe(res);
        } catch (e) {
            console.info("Endpoint GET /utilisateurs non exposé. Utilisation de la sélection dynamique par ID.");
        }

        if (selectUser && utilisateurs.length > 0) {
            selectUser.innerHTML = '<option value="">-- Sélectionner un utilisateur --</option>' + 
                utilisateurs.map(u => `<option value="${u.id}">${echapperHtml(u.nom_utilisateur || u.username)} (#${u.id})</option>`).join('');
        }

        if (utilisateurs.length > 0) {
            container.innerHTML = utilisateurs.map(u => `
                <tr>
                    <td>#${u.id}</td>
                    <td class="fw-bold">${echapperHtml(u.nom_utilisateur || u.username)}</td>
                    <td><span class="badge ${u.est_admin ? 'bg-warning text-dark' : 'bg-secondary'}">${u.est_admin ? 'Admin' : 'Client'}</span></td>
                    <td><span class="badge ${u.bloque ? 'bg-danger' : 'bg-success'}">${u.bloque ? 'Bloqué' : 'Actif'}</span></td>
                    <td>
                        <button class="btn btn-sm ${u.bloque ? 'btn-outline-success' : 'btn-outline-danger'} btn-toggle-blocage" data-id="${u.id}" data-bloque="${u.bloque}">
                            ${u.bloque ? '<i class="bi bi-unlock"></i> Débloquer' : '<i class="bi bi-lock"></i> Bloquer'}
                        </button>
                    </td>
                </tr>
            `).join('');

            document.querySelectorAll('.btn-toggle-blocage').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const id = btn.dataset.id;
                    const nouveauStatut = btn.dataset.bloque !== 'true';
                    const actionTxt = nouveauStatut ? 'bloquer' : 'débloquer';
                    const confirme = await afficherConfirmation(`Voulez-vous vraiment ${actionTxt} l'utilisateur #${id} ?`);
                    if (confirme) {
                        try {
                            await requeteApi(`/utilisateurs/${id}/blocage`, {
                                method: 'PATCH',
                                body: { bloque: nouveauStatut }
                            });
                            afficherToast(`Utilisateur #${id} ${nouveauStatut ? 'bloqué' : 'débloqué'} avec succès`, "success");
                            chargerAdminUtilisateurs();
                        } catch (err) {
                            afficherToast(`Erreur: ${err.message}`, "danger");
                        }
                    }
                });
            });
        } else {
            container.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center py-4 text-muted">
                        Utilisez le formulaire ci-dessous pour modifier le statut d'un compte utilisateur en saisissant son identifiant.
                    </td>
                </tr>
            `;
        }

    } catch (err) {
        container.innerHTML = `<tr><td colspan="5" class="text-center text-danger py-4">${echapperHtml(err.message)}</td></tr>`;
    }

    const form = document.getElementById('form-admin-blocage-user');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const idInput = document.getElementById('user-id-mod');
            const selectDyn = document.getElementById('select-user-dynamique');
            const id = (selectDyn && selectDyn.value) ? selectDyn.value : idInput?.value;
            const action = document.getElementById('user-action-mod').value === 'true';

            if (!id) {
                afficherToast("Veuillez renseigner un ID d'utilisateur.", "warning");
                return;
            }

            try {
                await requeteApi(`/utilisateurs/${id}/blocage`, {
                    method: 'PATCH',
                    body: { bloque: action }
                });
                afficherToast(`Statut de l'utilisateur #${id} mis à jour (${action ? 'Bloqué' : 'Actif'})`, "success");
                form.reset();
                chargerAdminUtilisateurs();
            } catch (err) {
                afficherToast(`Erreur: ${err.message}`, "danger");
            }
        });
    }
}
