import {toggleVisibility, createElement, showAlert, clearElement, toggleBodyScroll} from '../utils.js';
import {api} from '../api.js';
import {state} from '../state.js';
import {initializeSensorTiles} from './sensorTile.js';
import {plotHeartRateData, plotAccelerometerData} from './chart.js';
import {initializeModal} from './modal.js';
import {redirectToSensorIP} from '../utils.js'; // Import here

initializeModal();

/**
 * Renders all projects onto the dashboard.
 */
export function renderProjects() {
    const dashboard = document.getElementById('dashboard');
    dashboard.innerHTML = ''; // Clear existing projects

    state.projects.forEach(project => {
        const projectTile = createProjectTile(project);
        dashboard.appendChild(projectTile);
    });
}

/**
 * Creates a project tile element.
 * @param {Object} project
 * @returns {HTMLElement}
 */
// export function createProjectTile(project) {
//     // Create the project div element
//     const projectDiv = createElement('div', {className: 'widget', 'data-project-id': project.id});
//
//     // Set the inner HTML content
//     projectDiv.innerHTML = `
//       <img src="assets/second.png" alt="Project ${project.id}">
//     <h3>${project.name}</h3>
//     <p>Mode: <strong>${project.mode}</strong></p>
//     <p>Sensors: ${project.Sensors.map(sensor => sensor.name).join(', ')}</p>
//     <div class="widget-menu">
//       <i class="fas fa-ellipsis-v"></i>
//       <div class="widget-options hidden">
//         <div class="widget-option" data-option="view">View</div>
//         <div class="widget-option" data-option="rename">Rename</div>
//         <div class="widget-option" data-option="delete">Delete</div>
//       </div>
//     </div>
//   `;
//
//     // Add event listener for the menu icon
//     const widgetMenuIcon = projectDiv.querySelector('.widget-menu i');
//     const widgetOptions = projectDiv.querySelector('.widget-options');
//
//     // Toggle the visibility of the options menu
//     widgetMenuIcon.addEventListener('click', (event) => {
//         event.stopPropagation();
//         // Hide other open menus
//         document.querySelectorAll('.widget-options.show').forEach(menu => {
//             if (menu !== widgetOptions) {
//                 menu.classList.remove('show');
//             }
//         });
//         widgetOptions.classList.toggle('show');
//     });
//
//     // Add event listener for option clicks using delegation
//     projectDiv.addEventListener('click', (event) => {
//         const optionElement = event.target.closest('.widget-option');
//         if (optionElement) {
//             const option = optionElement.getAttribute('data-option');
//             console.log('Option clicked:', option, 'Project:', project); // Debug log
//             handleProjectOption(option, project);
//             // Hide the options menu after selection
//             widgetOptions.classList.remove('show');
//         }
//     });
//
//     return projectDiv;
// }

export function createProjectTile(project) {
    // Create the project div element
    const projectDiv = createElement('div', { className: 'widget', 'data-project-id': project.id });

    // Set the inner HTML content
    projectDiv.innerHTML = `
      <img src="assets/second.png" alt="Project ${project.id}">
      <h3>${project.name}</h3>
      <p>Mode: <strong>${project.mode}</strong></p>
      <p>Sensors: ${project.Sensors.map(sensor => sensor.name).join(', ')}</p>
      <div class="widget-menu">
        <i class="fas fa-ellipsis-v"></i>
        <div class="widget-options hidden">
          <div class="widget-option" data-option="view">View</div>
          <div class="widget-option" data-option="rename">Rename</div>
          <div class="widget-option" data-option="delete">Delete</div>
        </div>
      </div>
    `;

    // Reference to the menu icon and options
    const widgetMenuIcon = projectDiv.querySelector('.widget-menu i');
    const widgetOptions = projectDiv.querySelector('.widget-options');

    // Toggle the visibility of the options menu when the tile is clicked
    projectDiv.addEventListener('click', (event) => {
        // Prevent propagation for the menu icon
        if (event.target.closest('.widget-menu')) {
            return; // Let the menu icon handle its click
        }

        // Hide other open menus
        document.querySelectorAll('.widget-options.show').forEach(menu => {
            if (menu !== widgetOptions) {
                menu.classList.remove('show');
            }
        });

        // Toggle the visibility of the current menu
        widgetOptions.classList.toggle('show');
    });

    // Close the menu when clicking outside of the widget
    document.addEventListener('click', (event) => {
        if (!projectDiv.contains(event.target)) {
            widgetOptions.classList.remove('show');
        }
    });

    // Add event listener for menu option clicks using delegation
    widgetOptions.addEventListener('click', (event) => {
        const optionElement = event.target.closest('.widget-option');
        if (optionElement) {
            const option = optionElement.getAttribute('data-option');
            console.log('Option clicked:', option, 'Project:', project); // Debug log
            handleProjectOption(option, project);
            // Hide the options menu after selection
            widgetOptions.classList.remove('show');
        }
    });

    return projectDiv;
}

/**
 * Handles actions based on the selected widget option.
 * @param {string} option - The selected option ('view', 'rename', 'delete').
 * @param {Object} project - The project object.
 */
function handleProjectOption(option, project) {
    switch (option) {
        case 'view':
            viewProject(project);
            break;
        case 'rename':
            renameProject(project);
            break;
        case 'delete':
            state.projectToDelete = project; // Set the project to delete *here*
            const modal = document.getElementById('myModal');
            toggleVisibility(modal, true);
            break;
        default:
            console.warn(`Unknown option: ${option}`);
    }
}

/**
 * Handles viewing a project.
 * @param {Object} project
 */
// function viewProject(project) {
//     if (project.mode === 'Real-Time') {
//         handleRealTimeView(project);
//     } else if (project.mode === 'Offline') {
//         fetchAndDisplayOfflineData(project);
//     } else {
//         showAlert('Unknown project mode.');
//     }
// }

function viewProject(project) {
    if (project.temp || project.mode === 'Real-Time') {
        toggleVisibility(document.getElementById('createProjectBtn'), false);
        if (project.Sensors.length === 1) {
            redirectToSensorIP(project.Sensors[0].name);
        } else if (project.Sensors.length > 1) {
            state.currentProjectData = null; // Ensure no offline data is used for real-time
            initializeSensorTiles(project.Sensors, null); // **Replaced Line**
            state.currentView = 'sensorTiles'; // Update the current view state
        } else {
            showAlert('No sensors associated with this project.');
        }
    } else if (project.mode === 'Offline') {
        toggleVisibility(document.getElementById('createProjectBtn'), false);
        fetchAndDisplayOfflineData(project);
    } else {
        showAlert('Unknown project mode.');
    }
}



/**
 * Handles viewing a Real-Time project.
 * For single sensor: redirect immediately.
 * For multiple sensors: display sensor tiles.
 * @param {Object} project
 */
function handleRealTimeView(project) {
    const sensorCount = project.Sensors.length;

    if (sensorCount === 1) {
        // Single sensor: redirect immediately
        const sensor = project.Sensors[0];
        redirectToSensorIP(sensor.name);
    } else if (sensorCount > 1) {
        // Multiple sensors: render sensor tiles
        initializeSensorTiles(project.Sensors);
    } else {
        showAlert('No sensors associated with this project.');
    }
}

/**
 * Fetches offline data from the backend and displays either sensor tiles or charts based on the number of sensors.
 * @param {Object} project
 */
async function fetchAndDisplayOfflineData(project) {
    try {
        // Set the current project ID and store fetched data
        state.currentProjectId = project.id;

        // Show chart container and hide dashboard
        toggleVisibility(document.getElementById('dashboard'), false);
        toggleVisibility(document.getElementById('chartContainer'), true);
        toggleVisibility(document.getElementById('backToDashboard'), true);
        toggleVisibility(document.getElementById('createProjectBtn'), false);
        clearElement(document.getElementById('chartContainer'));

        // Fetch project data
        const data = await api.fetchProjectData(project.id);
        if (!data) throw new Error('No data returned.');

        // Store fetched data in state
        state.currentProjectData = data;

        // Check the number of sensors
        const sensorCount = project.Sensors.length;

        if (sensorCount === 1) {
            // If only one sensor, display its charts directly
            const sensor = project.Sensors[0];
            if (sensor.name === 'Heart Rate' && data.heartRate) {
                plotHeartRateData(data.heartRate);
            } else if (sensor.name === 'Accelerometer' && data.accelerometer) {
                plotAccelerometerData(data.accelerometer);
            } else {
                console.warn(`No data available for sensor: ${sensor.name}`);
                showAlert(`No data available for sensor: ${sensor.name}`);
            }
            state.currentView = 'sensorGraph';
        } else if (sensorCount > 1) {
            // If multiple sensors, render sensor tiles
            initializeSensorTiles(project.Sensors, data);
            state.currentView = 'sensorTiles';
        } else {
            showAlert('No sensors associated with this project.');
        }

    } catch (error) {
        console.error(error);
        showAlert(error.message);
    }
}

/**
 * Handles renaming a project.
 * @param {Object} project - The project object.
 */
async function renameProject(project) {
    const newName = prompt('Enter the new project name:', project.name);
    if (newName && newName.trim() !== '') {
        try {
            const responseData = await api.updateProject(project.id, {name: newName.trim()});
            if (responseData && responseData.project) {
                // Update local state
                const projectIndex = state.projects.findIndex(p => p.id === project.id);
                if (projectIndex !== -1) {
                    state.projects[projectIndex].name = responseData.project.name;
                }
                // Update UI
                const projectTile = document.querySelector(`[data-project-id="${project.id}"]`);
                if (projectTile) {
                    projectTile.querySelector('h3').textContent = responseData.project.name;
                }
                showAlert('Project renamed successfully.');
            }
        } catch (error) {
            console.error('Error renaming project:', error);
            showAlert('Error renaming project: ' + (error.message || 'Unknown error'));
        }
    } else {
        showAlert('Project name cannot be empty.');
    }
}

/**
 * Prompts the user to confirm project deletion.
 * @param {Object} project - The project object.
 */
function confirmDeleteProject(project) {
    console.log('Confirming delete for project:', project);
    if (!project || !project.id) {
        console.error('Invalid project object:', project);
        return;
    }
    state.projectToDelete = project;
    const modal = document.getElementById('myModal');
    if (!modal) {
        console.error('Modal element not found');
        return;
    }
    toggleVisibility(modal, true);
}

/**
 * Resets all sliding window intervals to prevent memory leaks.
 */
export function clearSlidingWindowIntervals() {
    state.slidingWindow.forEach(sliding => {
        if (sliding.intervalId) {
            clearInterval(sliding.intervalId);
            sliding.intervalId = null;
            sliding.currentIndex = 0;
        }
    });
}

/**
 * Handles deleting a project.
 */
export async function handleDeleteProject() {
    const modal = document.getElementById('myModal'); // Get modal outside try block
    try {
        const project = state.projectToDelete; // Correctly access the project marked for deletion from state
        if (!project) {
            showAlert('No project selected for deletion.');
            return;
        }

        const response = await api.deleteProject(project.id);

        if (!response.ok) {
            let errorMessage = "API Delete request failed.";
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorMessage;
            } catch (e) {
                // No JSON body, retain default error message
            }
            throw new Error(errorMessage); // Throw error to be caught in the catch block
        }

        // If successful, remove the project from the state and re-render
        state.projects = state.projects.filter(p => p.id !== project.id);
        renderProjects();
        showAlert('Project deleted successfully.');

    } catch (error) {
        console.error('Error deleting project:', error);
        showAlert('Error deleting project: ' + error.message); // Show error alert
    } finally {
        toggleVisibility(modal, false); // Close the modal in the finally block
        toggleBodyScroll(false);
        state.projectToDelete = null; // Clear projectToDelete
    }
}
