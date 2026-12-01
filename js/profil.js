// js/profil.js
import { exigerConnexion, obtenirProfil } from './auth.js';
import { requeteApi } from './api.js';
import { afficherToast } from './notifications.js';

export async function chargerPageProfil() {
    if (!await exigerConnexion()) return;

    const user = await obtenirProfil();
    if (user) {
        document.getElementById('profil-id').value = "Session Active" ? "Session Active" : 'Session Active';
        document.getElementById('profil-username').value = user.nom_utilisateur || '';
        document.getElementById('profil-role').value = user.est_admin ? 'Administrateur' : 'Utilisateur Client';
        document.getElementById('profil-statut').value = user.bloque ? 'Bloqué' : 'Actif';
    }

    const formPwd = document.getElementById('form-changer-mdp');
    if (formPwd) {
        formPwd.addEventListener('submit', async (e) => {
            e.preventDefault();
            const ancien = document.getElementById('pwd-ancien').value;
            const nouveau = document.getElementById('pwd-nouveau').value;
            const confirm = document.getElementById('pwd-confirm').value;

            if (nouveau !== confirm) {
                afficherToast("Les nouveaux mots de passe ne correspondent pas.", "warning");
                return;
            }

            try {
                await requeteApi('/utilisateurs/me/mot-de-passe', {
                    method: 'PATCH',
                    body: {
                        ancien_mot_de_passe: ancien,
                        nouveau_mot_de_passe: nouveau
                    }
                });
                afficherToast("Mot de passe mis à jour avec succès !", "success");
                formPwd.reset();
            } catch (err) {
                afficherToast(`Erreur: ${err.message} `, "danger");
            }
        });
    }
}
