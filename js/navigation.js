// js/navigation.js
import { utilisateurConnecte, estAdministrateur, deconnexion } from './auth.js';
import { mettreAJourBadgePanier } from './panier.js';

export function injecterComposantsNavigation() {
    const isSubFolder = window.location.pathname.includes('/admin/');
    const basePath = isSubFolder ? '../' : '';
    const adminPath = isSubFolder ? '' : 'admin/';

    const connected = utilisateurConnecte();
    const isAdmin = estAdministrateur();

    // 1. Navbar dynamique
    const navHeader = document.getElementById('navigation-principale');
    if (navHeader) {
        navHeader.innerHTML = `
            <nav class="navbar navbar-expand-lg navbar-dark bg-danger sticky-top shadow-sm">
                <div class="container">
                    <a class="navbar-brand d-flex align-items-center gap-2 fw-bold" href="${basePath}index.html">
                        <img src="${basePath}assets/img/logo.svg" alt="Pol-eat-heck" width="35" height="35">
                        Pol-eat-heck
                    </a>
                    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent" aria-controls="navbarContent" aria-expanded="false" aria-label="Toggle navigation">
                        <span class="navbar-toggler-icon"></span>
                    </button>
                    <div class="collapse navbar-collapse" id="navbarContent">
                        <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                            <li class="nav-item">
                                <a class="nav-link" href="${basePath}index.html"><i class="bi bi-house-door me-1"></i> Accueil</a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link" href="${basePath}produits.html"><i class="bi bi-box-seam me-1"></i> Produits</a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link" href="${basePath}menus.html"><i class="bi bi-journal-richtext me-1"></i> Menus</a>
                            </li>
                            ${connected ? `
                                <li class="nav-item">
                                    <a class="nav-link" href="${basePath}commandes.html"><i class="bi bi-bag-check me-1"></i> Mes Commandes</a>
                                </li>
                            ` : ''}
                            ${isAdmin ? `
                                <li class="nav-item">
                                    <a class="nav-link text-warning fw-bold" href="${adminPath}index.html"><i class="bi bi-shield-lock me-1"></i> Administration</a>
                                </li>
                            ` : ''}
                        </ul>
                        <div class="d-flex align-items-center gap-2">
                            <a href="${basePath}panier.html" class="btn btn-outline-light position-relative me-2">
                                <i class="bi bi-cart-fill me-1"></i> Panier
                                <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark d-none" id="badge-panier-count">0</span>
                            </a>

                            ${connected ? `
                                <a href="${basePath}profil.html" class="btn btn-light text-danger fw-semibold btn-sm">
                                    <i class="bi bi-person-circle me-1"></i> Mon Profil
                                </a>
                                <button id="btn-logout" class="btn btn-outline-light btn-sm" title="Déconnexion"><i class="bi bi-box-arrow-right"></i></button>
                            ` : `
                                <a href="${basePath}connexion.html" class="btn btn-light text-danger fw-semibold btn-sm"><i class="bi bi-box-arrow-in-right me-1"></i> Connexion</a>
                                <a href="${basePath}inscription.html" class="btn btn-outline-light btn-sm"><i class="bi bi-person-plus me-1"></i> S'inscrire</a>
                            `}
                        </div>
                    </div>
                </div>
            </nav>
        `;

        const btnLogout = document.getElementById('btn-logout');
        if (btnLogout) {
            btnLogout.addEventListener('click', () => deconnexion());
        }
    }

    // 2. Sidebar Administration dynamique
    const adminAside = document.getElementById('navigation-administration');
    if (adminAside) {
        adminAside.innerHTML = `
            <div class="admin-sidebar p-3">
                <h5 class="text-warning mb-4 px-2 fw-bold"><i class="bi bi-shield-lock-fill me-2"></i> Admin Panel</h5>
                <ul class="nav nav-pills flex-column mb-auto">
                    <li class="nav-item mb-1">
                        <a href="index.html" class="nav-link"><i class="bi bi-speedometer2"></i> Tableau de bord</a>
                    </li>
                    <li class="nav-item mb-1">
                        <a href="produits.html" class="nav-link"><i class="bi bi-box-seam"></i> Produits</a>
                    </li>
                    <li class="nav-item mb-1">
                        <a href="menus.html" class="nav-link"><i class="bi bi-journal-richtext"></i> Menus</a>
                    </li>
                    <li class="nav-item mb-1">
                        <a href="commandes.html" class="nav-link"><i class="bi bi-receipt"></i> Commandes</a>
                    </li>
                    <li class="nav-item mb-1">
                        <a href="fermetures.html" class="nav-link"><i class="bi bi-calendar-x"></i> Fermetures</a>
                    </li>
                    <li class="nav-item mb-1">
                        <a href="utilisateurs.html" class="nav-link"><i class="bi bi-people"></i> Modération Utilisateurs</a>
                    </li>
                </ul>
                <hr class="text-secondary">
                <a href="../index.html" class="btn btn-outline-light btn-sm w-100"><i class="bi bi-arrow-left me-1"></i> Retour au site</a>
            </div>
        `;

        const currentFile = window.location.pathname.split('/').pop() || 'index.html';
        document.querySelectorAll('.admin-sidebar .nav-link').forEach(link => {
            if (link.getAttribute('href') === currentFile) {
                link.classList.add('active');
            }
        });
    }

    // 3. Footer dynamique
    const footerElem = document.getElementById('pied-de-page');
    if (footerElem) {
        footerElem.innerHTML = `
            <footer class="bg-dark text-white-50 py-4 mt-auto">
                <div class="container text-center">
                    <p class="mb-1">&copy; 2026 <strong>Pol-eat-heck</strong> — Université de Bourgogne. Projet ING-ISI.</p>
                    <small class="text-muted">Système de réservation de restauration universitaire avec paiement au retrait.</small>
                </div>
            </footer>
        `;
    }

    // 4. Zone Notifications Toast
    if (!document.getElementById('zone-notifications')) {
        const zone = document.createElement('div');
        zone.id = 'zone-notifications';
        zone.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        document.body.appendChild(zone);
    }

    mettreAJourBadgePanier();
}
