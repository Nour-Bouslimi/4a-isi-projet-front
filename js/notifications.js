// js/notifications.js
import { echapperHtml } from './utilitaires.js';

export function afficherToast(message, type = 'info', duree = 4000) {
    const container = document.getElementById('zone-notifications');
    if (!container) return;

    const toastId = 'toast-' + Date.now();
    const bgClass = type === 'success' ? 'bg-success text-white' : 
                    type === 'danger' || type === 'error' ? 'bg-danger text-white' : 
                    type === 'warning' ? 'bg-warning text-dark' : 'bg-info text-white';

    const toastHtml = `
        <div id="${toastId}" class="toast align-items-center ${bgClass} border-0 shadow-lg mb-2" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body fw-medium">
                    ${echapperHtml(message)}
                </div>
                <button type="button" class="btn-close ${type === 'warning' ? '' : 'btn-close-white'} me-2 m-auto" data-bs-dismiss="toast" aria-label="Fermer"></button>
            </div>
        </div>
    `;

    container.insertAdjacentHTML('beforeend', toastHtml);
    const elem = document.getElementById(toastId);
    if (window.bootstrap && window.bootstrap.Toast) {
        const bsToast = new bootstrap.Toast(elem, { delay: duree });
        bsToast.show();
        elem.addEventListener('hidden.bs.toast', () => elem.remove());
    } else {
        setTimeout(() => elem.remove(), duree);
    }
}

export function afficherConfirmation(message, titre = 'Confirmation') {
    return new Promise((resolve) => {
        let modalContainer = document.getElementById('modal-confirmation-container');
        if (!modalContainer) {
            modalContainer = document.createElement('div');
            modalContainer.id = 'modal-confirmation-container';
            document.body.appendChild(modalContainer);
        }

        modalContainer.innerHTML = `
            <div class="modal fade" id="modalConfirmation" tabindex="-1" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content border-0 shadow">
                        <div class="modal-header bg-dark text-white">
                            <h5 class="modal-title">${echapperHtml(titre)}</h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Fermer"></button>
                        </div>
                        <div class="modal-body py-4">
                            <p class="mb-0 fs-6">${echapperHtml(message)}</p>
                        </div>
                        <div class="modal-footer bg-light">
                            <button type="button" class="btn btn-secondary" id="btn-modal-annuler" data-bs-dismiss="modal">Annuler</button>
                            <button type="button" class="btn btn-danger" id="btn-modal-confirmer">Confirmer</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const modalElem = document.getElementById('modalConfirmation');
        const bsModal = new bootstrap.Modal(modalElem);
        let confirme = false;

        document.getElementById('btn-modal-confirmer').addEventListener('click', () => {
            confirme = true;
            bsModal.hide();
        });

        modalElem.addEventListener('hidden.bs.modal', () => {
            modalElem.remove();
            resolve(confirme);
        });

        bsModal.show();
    });
}
