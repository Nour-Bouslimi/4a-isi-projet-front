// js/auth.js
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from './config.js';
import { requeteApi } from './api.js';

export function obtenirToken() {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function enregistrerToken(token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function effacerSession() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
}

export function utilisateurConnecte() {
    return !!obtenirToken();
}

export async function obtenirProfil() {
    if (!utilisateurConnecte()) return null;
    try {
        const res = await requeteApi('/utilisateurs/me');
        if (res) {
            const user = {
                id: res.id || res.utilisateur_id || null,
                nom_utilisateur: res.nom_utilisateur || res.username || 'Utilisateur',
                est_admin: res.est_admin === true || res.role === 'admin' || res.is_admin === true,
                bloque: res.bloque === true || res.is_blocked === true
            };
            localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
            return user;
        }
    } catch (e) {
        console.warn("Impossible de vérifier le profil dynamiquement:", e);
    }
    return null;
}

export function estAdministrateur() {
    try {
        const u = JSON.parse(localStorage.getItem(USER_STORAGE_KEY));
        return u && u.est_admin === true;
    } catch (e) {
        return false;
    }
}

export async function exigerConnexion() {
    if (!utilisateurConnecte()) {
        const isSub = window.location.pathname.includes('/admin/');
        window.location.href = isSub ? '../connexion.html' : 'connexion.html';
        return false;
    }
    return true;
}

export async function exigerAdministrateur() {
    await exigerConnexion();
    const user = await obtenirProfil();
    if (!user || !user.est_admin) {
        alert("Accès refusé. Cette zone est réservée aux administrateurs.");
        window.location.href = window.location.pathname.includes('/admin/') ? '../index.html' : 'index.html';
        return false;
    }
    return true;
}

export function deconnexion() {
    effacerSession();
    const isSub = window.location.pathname.includes('/admin/');
    window.location.href = isSub ? '../index.html' : 'index.html';
}
