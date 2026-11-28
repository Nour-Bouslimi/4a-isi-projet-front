// js/admin/dashboard.js
import { exigerAdministrateur } from '../auth.js';
import { requeteApi } from '../api.js';
import { extraireListe } from '../utilitaires.js';

export async function chargerDashboardAdmin() {
    if (!await exigerAdministrateur()) return;

    const aujourdhui = new Date().toISOString().split('T')[0];

    try {
        const [resProds, resMenus, resCommandes, resFermetures] = await Promise.all([
            requeteApi('/produits').catch(() => []),
            requeteApi('/menus').catch(() => []),
            requeteApi(`/commandes?jour=${aujourdhui}`).catch(() => []),
            requeteApi('/fermetures').catch(() => [])
        ]);

        const prods = extraireListe(resProds);
        const menus = extraireListe(resMenus);
        const commandes = extraireListe(resCommandes);
        const fermetures = extraireListe(resFermetures);

        document.getElementById('kpi-produits').textContent = prods.length;
        document.getElementById('kpi-menus').textContent = menus.length;
        document.getElementById('kpi-commandes').textContent = commandes.length;
        document.getElementById('kpi-fermetures').textContent = fermetures.length;

    } catch (e) {
        console.error("Erreur Dashboard Admin:", e);
    }
}
