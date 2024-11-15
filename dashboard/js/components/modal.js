
import { toggleVisibility } from '../utils.js';
import { handleDeleteProject } from './projectTile.js'; // Correct import

export function initializeModal() {
    const modal = document.getElementById('myModal');
    const closeModalBtn = modal.querySelector('.close');
    const cancelDeleteBtn = document.getElementById('cancelDeleteProject');
    const confirmDeleteBtn = document.getElementById('confirmDeleteProject');

    // Close Modal on 'X' Click
    closeModalBtn.addEventListener('click', () => {
        toggleVisibility(modal, false);
        // Reset the project to delete
        const state = require('../state.js').state;
        state.projectToDelete = null;
    });

    // Close Modal on 'Cancel' Click
    cancelDeleteBtn.addEventListener('click', () => {
        toggleVisibility(modal, false);
        // Reset the project to delete
        const state = require('../state.js').state;
        state.projectToDelete = null;
    });

    // Confirm Deletion
    confirmDeleteBtn.addEventListener('click', () => {
        handleDeleteProject();
    });

    // Close Modal when clicking outside the modal content
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            toggleVisibility(modal, false);
            const state = require('../state.js').state;
            state.projectToDelete = null;
        }
    });
}
