// /dashboard/js/api.js
export const api = {
    baseUrl: 'http://localhost:3000/api',

    /**
     * Fetches all projects.
     * @returns {Promise<Array>}
     */
    getProjects: async () => {
        try {
            const response = await fetch(`${api.baseUrl}/projects`);
            if (!response.ok) throw new Error('Failed to fetch projects.');
            return await response.json();
        } catch (error) {
            console.error(error);
            alert(error.message);
            throw error;
        }
    },

    /**
     * Creates a new project.
     * @param {FormData} formData
     * @returns {Promise<Object>}
     */
    createProject: async (formData) => {
        try {
            const response = await fetch(`${api.baseUrl}/projects`, {
                method: 'POST',
                body: formData,
            });
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.message || 'Failed to create project.');
            }
            return await response.json();
        } catch (error) {
            console.error(error);
            alert(error.message);
            throw error;
        }
    },

    /**
     * Updates an existing project.
     * @param {string} projectId
     * @param {Object} data
     * @returns {Promise<Object>}
     */
    updateProject: async (projectId, data) => {
        try {
            const response = await fetch(`${api.baseUrl}/projects/${projectId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.message || 'Failed to update project.');
            }
            return await response.json();
        } catch (error) {
            console.error(error);
            alert(error.message);
            throw error;
        }
    },

    /**
     * Deletes a project.
     * @param {string} projectId
     * @returns {Promise<Object>}
     */
    deleteProject: async (projectId) => {
        try {
            const response = await fetch(`${api.baseUrl}/projects/${projectId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json', // Optional
                },
            });

            if (!response.ok) {
                // Attempt to parse error message, if any
                let errorMessage = 'Failed to delete project';
                try {
                    const errorData = await response.json();
                    errorMessage = errorData.message || errorMessage;
                } catch (e) {
                    // No JSON body, retain default error message
                }
                throw new Error(errorMessage);
            }

            // Deletion was successful
            return response;
        } catch (error) {
            console.error('API delete error:', error);
            throw error; // Re-throw the error to be handled by the caller
        }
    },

    /**
     * Fetches data for a specific project.
     * @param {string} projectId
     * @returns {Promise<Object>}
     */
    fetchProjectData: async (projectId) => {
        try {
            const response = await fetch(`${api.baseUrl}/projects/${projectId}/data`);
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.message || 'Failed to fetch project data.');
            }
            return await response.json();
        } catch (error) {
            console.error(error);
            alert(error.message);
            throw error;
        }
    },
};
