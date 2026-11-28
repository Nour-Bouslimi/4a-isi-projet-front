// js/commandes.js
import { requeteApi } from './api.js';
import { extraireListe, formaterPrix, echapperHtml, formaterDateFr } from './utilitaires.js';
import { exigerConnexion } from './auth.js';

export async function chargerMesCommandes() {
    if (!await exigerConnexion()) return;

    const container = document.getElementById('liste-commandes');
    if (!container) return;

    container.innerHTML = `<tr><td colspan="5" class="text-center py-4"><div class="spinner-border text-danger"></div></td></tr>`;

    try {
        const res = await requeteApi('/commandes/me');
        const commandes = extraireListe(res);

        if (commandes.length === 0) {
            container.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center py-5">
                        <div class="empty-state">
                            <i class="bi bi-bag-x"></i>
                            <h4>Aucune commande trouvée</h4>
                            <p class="text-muted">Vous n'avez encore effectué aucune réservation.</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        container.innerHTML = commandes.map(c => {
            const statut = c.statut || 'en_attente';
            const badgeClass = `badge-status badge-${statut}`;
            
            const lignesTexte = (c.lignes || []).map(l => {
                const label = l.produit_id ? `Produit #${l.produit_id}` : `Menu #${l.menu_id}`;
                return `${label} (x${l.quantite || 1})`;
            }).join(', ') || 'Articles réservés';

            return `
                <tr>
                    <td class="fw-bold">#${c.id}</td>
                    <td>${formaterDateFr(c.date_retrait)}</td>
                    <td><small class="text-muted">${echapperHtml(lignesTexte)}</small></td>
                    <td><span class="badge ${badgeClass}">${statut.replace('_', ' ')}</span></td>
                    <td class="fw-bold text-danger">${c.total ? formaterPrix(c.total) : 'Paiement au retrait'}</td>
                </tr>
            `;
        }).join('');

    } catch (err) {
        container.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-4 text-danger">
                    Erreur de chargement des commandes. ${echapperHtml(err.message)}
                </td>
            </tr>
        `;
    }
}
