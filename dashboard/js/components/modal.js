import { toggleVisibility } from '../utils.js';
import { handleDeleteProject } from './projectTile.js';
import { state } from '../state.js'; // Ensure state is imported

export function initializeModal() {
    const modal = document.getElementById('myModal');
    const closeModalBtn = modal.querySelector('.close');
    const cancelDeleteBtn = document.getElementById('cancelDeleteProject');
    const confirmDeleteBtn = document.getElementById('confirmDeleteProject');

    function cleanupModal() {
        toggleVisibility(modal, false);
        state.projectToDelete = null;
    }

    closeModalBtn.addEventListener('click', () => {
        cleanupModal();
    });

    // Close Modal on 'Cancel' Click
    cancelDeleteBtn.addEventListener('click', () => {
        cleanupModal();
    });

    // Confirm Deletion
    confirmDeleteBtn.addEventListener('click', () => {
        handleDeleteProject();
    });

    // Close Modal when clicking outside the modal content
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            cleanupModal();
        }
    });
}
