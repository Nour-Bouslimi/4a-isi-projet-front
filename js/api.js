// js/api.js
import { API_BASE_URL, TOKEN_STORAGE_KEY } from './config.js';
import { effacerSession } from './auth.js';

export async function requeteApi(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
    const headers = options.headers || {};

    headers['Accept'] = 'application/json';

    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    if (options.body && typeof options.body === 'object' && !(options.body instanceof URLSearchParams) && !(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(options.body);
    }

    options.headers = headers;

    try {
        const reponse = await fetch(url, options);

        if (reponse.status === 401) {
            effacerSession();
            if (!window.location.pathname.endsWith('connexion.html')) {
                window.location.href = window.location.pathname.includes('/admin/') ? '../connexion.html' : 'connexion.html';
            }
            throw new Error("Session expirée ou non autorisée. Veuillez vous reconnecter.");
        }

        if (reponse.status === 204) {
            return null;
        }

        let donnees = null;
        const contentType = reponse.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
            donnees = await reponse.json();
        }

        if (!reponse.ok) {
            let messageErreur = `Erreur HTTP ${reponse.status}`;
            if (donnees && donnees.detail) {
                if (typeof donnees.detail === 'string') {
                    messageErreur = donnees.detail;
                } else if (Array.isArray(donnees.detail)) {
                    messageErreur = donnees.detail.map(e => e.msg || JSON.stringify(e)).join(', ');
                } else {
                    messageErreur = JSON.stringify(donnees.detail);
                }
            }
            throw new Error(messageErreur);
        }

        return donnees;
    } catch (err) {
        console.error(`[API Error] ${options.method || 'GET'} ${endpoint}:`, err);
        throw err;
    }
}
