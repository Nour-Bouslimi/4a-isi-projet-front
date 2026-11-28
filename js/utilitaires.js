// js/utilitaires.js
export function echapperHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

export function formaterPrix(prix) {
    const val = parseFloat(prix);
    if (isNaN(val)) return "0,00 €";
    return val.toFixed(2).replace('.', ',') + " €";
}

export function formaterDateFr(dateStr) {
    if (!dateStr) return "Permanente / Non spécifiée";
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (e) {
        return dateStr;
    }
}

export function extraireListe(reponse, clesPossibles = ['produits', 'menus', 'commandes', 'fermetures', 'utilisateurs', 'items', 'data']) {
    if (!reponse) return [];
    if (Array.isArray(reponse)) return reponse;
    if (typeof reponse === 'object') {
        for (const cle of clesPossibles) {
            if (Array.isArray(reponse[cle])) {
                return reponse[cle];
            }
        }
    }
    return [];
}

export function definirAujourdhuiMin(inputId) {
    const input = document.getElementById(inputId);
    if (input) {
        const today = new Date().toISOString().split('T')[0];
        input.setAttribute('min', today);
    }
}
