# Pol-eat-heck — Application Frontend Web Complète (`4a-isi-projet-front`)

Application Web révisée et intégrale de réservation de menus universitaires et restauration rapide, développée en **HTML5, CSS3, Bootstrap 5 et JavaScript ES6+ Vanilla**.

## 🚀 Fonctionnalités Complètes & Révision

1. **Complétude et zéro omission**
   - 100 % des vues (client et administration) et fonctionnalités totalement opérationnelles.
   - Gestion dynamique des toasts de notification, modales Bootstrap dynamiques et validation de formulaire.

2. **Gestion Dynamique des Utilisateurs**
   - Aucun ID utilisateur codé en dur.
   - Authentification JWT avec persistance dans le `localStorage`.
   - Résolution automatique du profil et du rôle via `GET /api/utilisateurs/me`.

3. **Navigation & Interface 100 % Présentes**
   - Barre de navigation responsive (`Navbar`) et pied de page (`Footer`) dynamiques sur **toutes les pages sans exception** (y compris `connexion.html`, `inscription.html` et les pages d'administration).
   - Sidebar d'administration unifiée pour le panneau d'administration.

---

## 💻 Démarrage Rapide

### 1. Prérequis
Serveur API Backend FastAPI fonctionnel sur `http://127.0.0.1:8000`.

### 2. Lancement du Serveur Web Frontend
À la racine de `4a-isi-projet-front` :
```bash
python3 -m http.server 5500
```
Accédez ensuite au site : **`http://127.0.0.1:5500`**
