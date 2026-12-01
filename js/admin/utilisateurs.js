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

    container.innerHTML = `<tr><td colspan="4" class="text-center py-4"><div class="spinner-border text-danger"></div></td></tr>`;

    try {
        let utilisateurs = [];
        try {
            const res = await requeteApi('/utilisateurs');
            utilisateurs = extraireListe(res);
        } catch (e) {
            console.info("Endpoint GET /utilisateurs non accessible.");
        }

        // Fonction utilitaire pour extraire uniquement le nom visible sans jamais afficher l'ID
        const obtenirNomAffiche = (u) => {
            const nom = u.nom_utilisateur || u.username || u.email || u.login || u.nom || 'Utilisateur';
            return echapperHtml(nom);
        };

        if (selectUser && utilisateurs.length > 0) {
            selectUser.innerHTML = '<option value="">-- Sélectionner dans la liste --</option>' +
                utilisateurs.map(u => `<option value="${u.id}">${obtenirNomAffiche(u)}</option>`).join('');
        }

        if (utilisateurs.length > 0) {
            container.innerHTML = utilisateurs.map(u => {
                const nomUser = obtenirNomAffiche(u);
                return `
                <tr>
                    <td class="fw-bold">${nomUser}</td>
                    <td><span class="badge ${u.est_admin ? 'bg-warning text-dark' : 'bg-secondary'}">${u.est_admin ? 'Admin' : 'Client'}</span></td>
                    <td><span class="badge ${u.bloque ? 'bg-danger' : 'bg-success'}">${u.bloque ? 'Bloqué' : 'Actif'}</span></td>
                    <td>
                        <button class="btn btn-sm ${u.bloque ? 'btn-outline-success' : 'btn-outline-danger'} btn-toggle-blocage" data-id="${u.id}" data-username="${nomUser}" data-bloque="${u.bloque}">
                            ${u.bloque ? '<i class="bi bi-unlock"></i> Débloquer' : '<i class="bi bi-lock"></i> Bloquer'}
                        </button>
                    </td>
                </tr>
            `;
            }).join('');

            document.querySelectorAll('.btn-toggle-blocage').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const id = btn.dataset.id;
                    const username = btn.dataset.username || 'cet utilisateur';
                    const nouveauStatut = btn.dataset.bloque !== 'true';
                    const actionTxt = nouveauStatut ? 'bloquer' : 'débloquer';
                    const confirme = await afficherConfirmation(`Voulez-vous vraiment ${actionTxt} l'utilisateur "${username}" ?`);
                    
                    if (confirme) {
                        try {
                            await requeteApi(`/utilisateurs/${id}/blocage`, {
                                method: 'PATCH',
                                body: { bloque: nouveauStatut }
                            });
                            afficherToast(`L'utilisateur "${username}" est désormais ${nouveauStatut ? 'bloqué' : 'actif'}.`, "success");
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
                    <td colspan="4" class="text-center py-4 text-muted">
                        Aucun utilisateur trouvé ou liste non accessible.
                    </td>
                </tr>
            `;
        }

    } catch (err) {
        container.innerHTML = `<tr><td colspan="4" class="text-center text-danger py-4">${echapperHtml(err.message)}</td></tr>`;
    }

    const form = document.getElementById('form-admin-blocage-user');
    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();
            const selectDyn = document.getElementById('select-user-dynamique');
            const id = selectDyn?.value;
            const action = document.getElementById('user-action-mod').value === 'true';

            if (!id) {
                afficherToast("Veuillez sélectionner un utilisateur dans la liste", "warning");
                return;
            }

            try {
                await requeteApi(`/utilisateurs/${id}/blocage`, {
                    method: 'PATCH',
                    body: { bloque: action }
                });
                afficherToast(`Statut mis à jour avec succès (${action ? 'Bloqué' : 'Actif'})`, "success");
                form.reset();
                chargerAdminUtilisateurs();
            } catch (err) {
                afficherToast(`Erreur: ${err.message}`, "danger");
            }
        };
    }
}