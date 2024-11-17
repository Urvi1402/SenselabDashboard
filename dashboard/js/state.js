// /dashboard/js/state.js
export const state = {
    projects: [],
    selectedMode: null,
    selectedSensors: [],
    csvFiles: {},
    projectToDelete: null,
    currentProjectId: null, // Track the current project being viewed
    currentProjectData: null, // Store fetched project data
    currentView: 'dashboard', // Possible values: 'dashboard', 'sensorTiles', 'sensorGraph'
    currentProject: null,
    charts: [], // Array to store Chart.js instances
    slidingWindow: [], // Array to manage sliding window states
    tempProjects: [],
};
