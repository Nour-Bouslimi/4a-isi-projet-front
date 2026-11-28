// js/admin/commandes.js
import { exigerAdministrateur } from '../auth.js';
import { requeteApi } from '../api.js';
import { extraireListe, formaterPrix, echapperHtml, formaterDateFr } from '../utilitaires.js';
import { afficherToast, afficherConfirmation } from '../notifications.js';

export async function chargerAdminCommandes() {
    if (!await exigerAdministrateur()) return;

    const dateInput = document.getElementById('filtre-date-commande');
    if (dateInput && !dateInput.value) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }

    const container = document.getElementById('table-admin-commandes');
    if (!container) return;

    const jour = dateInput.value;
    container.innerHTML = `<tr><td colspan="6" class="text-center py-4"><div class="spinner-border text-danger"></div></td></tr>`;

    try {
        const res = await requeteApi(`/commandes?jour=${jour}`);
        const commandes = extraireListe(res);

        if (commandes.length === 0) {
            container.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">Aucune commande enregistrée pour la date du ${formaterDateFr(jour)}.</td></tr>`;
            return;
        }

        container.innerHTML = commandes.map(c => {
            const statut = c.statut || 'en_attente';
            const badgeClass = `badge-status badge-${statut}`;

            const lignesFormatted = (c.lignes || []).map(l => {
                const itemLabel = l.produit_id ? `Prod #${l.produit_id}` : `Menu #${l.menu_id}`;
                return `${itemLabel} (x${l.quantite || 1})`;
            }).join(', ') || 'Contenu réservé';

            return `
                <tr>
                    <td class="fw-bold">#${c.id}</td>
                    <td>Client #${c.utilisateur_id || c.user_id || 'N/A'}</td>
                    <td>${formaterDateFr(c.date_retrait)}</td>
                    <td><small class="text-muted">${echapperHtml(lignesFormatted)}</small></td>
                    <td><span class="badge ${badgeClass}">${statut.replace('_', ' ')}</span></td>
                    <td>
                        <select class="form-select form-select-sm select-statut-cmd" data-id="${c.id}">
                            <option value="en_attente" ${statut === 'en_attente' ? 'selected' : ''}>En attente</option>
                            <option value="validee" ${statut === 'validee' ? 'selected' : ''}>Validée</option>
                            <option value="recuperee" ${statut === 'recuperee' ? 'selected' : ''}>Récupérée</option>
                            <option value="annulee" ${statut === 'annulee' ? 'selected' : ''}>Annulée</option>
                        </select>
                    </td>
                </tr>
            `;
        }).join('');

        document.querySelectorAll('.select-statut-cmd').forEach(select => {
            select.addEventListener('change', async (e) => {
                const id = e.target.dataset.id;
                const nouveauStatut = e.target.value;
                const confirme = await afficherConfirmation(`Changer le statut de la commande #${id} vers "${nouveauStatut}" ?`);
                if (confirme) {
                    try {
                        await requeteApi(`/commandes/${id}/statut`, {
                            method: 'PATCH',
                            body: { statut: nouveauStatut }
                        });
                        afficherToast(`Statut commande #${id} mis à jour`, "success");
                        chargerAdminCommandes();
                    } catch (err) {
                        afficherToast(`Erreur: ${err.message}`, "danger");
                        chargerAdminCommandes();
                    }
                } else {
                    chargerAdminCommandes();
                }
            });
        });

    } catch (err) {
        container.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-4">${echapperHtml(err.message)}</td></tr>`;
    }
}
