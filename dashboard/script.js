//
// document.addEventListener('DOMContentLoaded', () => {
//   'use strict';
//
//   // =========================
//   // ======= STATE ===========
//   // =========================
//   const state = {
//     projects: [],
//     selectedMode: null,
//     selectedSensors: [],
//     csvFiles: {},
//     projectToDelete: null,
//     currentProjectId: null, // Track the current project being viewed
//     currentProjectData: null, // Store fetched project data
//     currentView: 'dashboard', // Possible values: 'dashboard', 'sensorTiles', 'sensorGraph'
//     // Sliding window state
//     slidingWindow: {
//       heartRate: {
//         currentIndex: 0,
//         intervalId: null,
//       },
//       accelerometer: {
//         currentIndex: 0,
//         intervalId: null,
//       },
//     },
//   };
//
//   // =========================
//   // ======= ELEMENTS ========
//   // =========================
//   const elements = {
//     createProjectBtn: document.getElementById('createProjectBtn'),
//     modal: document.getElementById('myModal'),
//     closeModalBtn: document.querySelector('.modal .close'),
//     confirmDeleteBtn: document.getElementById('confirmDeleteProject'),
//     cancelDeleteBtn: document.getElementById('cancelDeleteProject'),
//     sidebar: document.getElementById('sidebar'),
//     sensorOptions: document.querySelectorAll('input[name="sensor"]'),
//     backToDashboardBtn: document.getElementById('backToDashboard'),
//     heartRateCSVContainer: document.getElementById('heartRateCSVContainer'),
//     accelerometerCSVContainer: document.getElementById('accelerometerCSVContainer'),
//     heartRateCSVFileInput: document.getElementById('heartRateCSVFileInput'),
//     accelerometerCSVFileInput: document.getElementById('accelerometerCSVFileInput'),
//     doneBtn: document.getElementById('doneBtn'),
//     projectNameInput: document.getElementById('projectName'),
//     modeSelectors: document.querySelectorAll('input[name="mode"]'),
//     dashboard: document.getElementById('dashboard'),
//     chartContainer: document.getElementById('chartContainer'),
//     backToDashboard: document.getElementById('backToDashboard'),
//     resetZoomBtn: document.getElementById('resetZoomBtn'),
//   };
//
//   // =========================
//   // ======= API CALLS =======
//   // =========================
//   const api = {
//     baseUrl: 'http://localhost:3000/api',
//
//     getProjects: async () => {
//       try {
//         const response = await fetch(`${api.baseUrl}/projects`);
//         if (!response.ok) throw new Error('Failed to fetch projects.');
//         return await response.json();
//       } catch (error) {
//         console.error(error);
//         alert(error.message);
//       }
//     },
//
//     createProject: async (formData) => {
//       try {
//         const response = await fetch(`${api.baseUrl}/projects`, {
//           method: 'POST',
//           body: formData,
//         });
//         if (!response.ok) {
//           const err = await response.json();
//           throw new Error(err.message || 'Failed to create project.');
//         }
//         return await response.json();
//       } catch (error) {
//         console.error(error);
//         alert(error.message);
//       }
//     },
//
//     updateProject: async (projectId, data) => {
//       try {
//         const response = await fetch(`${api.baseUrl}/projects/${projectId}`, {
//           method: 'PUT',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           body: JSON.stringify(data),
//         });
//         if (!response.ok) {
//           const err = await response.json();
//           throw new Error(err.message || 'Failed to update project.');
//         }
//         return await response.json();
//       } catch (error) {
//         console.error(error);
//         alert(error.message);
//       }
//     },
//
//     deleteProject: async (projectId) => {
//       try {
//         const response = await fetch(`${api.baseUrl}/projects/${projectId}`, {
//           method: 'DELETE',
//         });
//
//         if (!response.ok) {
//           const errorData = await response.json();
//           throw new Error(errorData.message || 'Failed to delete project');
//         }
//
//         return await response.json();
//       } catch (error) {
//         console.error('API delete error:', error);
//         throw error; // Re-throw to be caught in handleDeleteProject
//       }
//     },
//
//     fetchProjectData: async (projectId) => {
//       try {
//         const response = await fetch(`${api.baseUrl}/projects/${projectId}/data`);
//         if (!response.ok) {
//           const err = await response.json();
//           throw new Error(err.message || 'Failed to fetch project data.');
//         }
//         return await response.json();
//       } catch (error) {
//         console.error(error);
//         alert(error.message);
//       }
//     },
//   };
//
//   // =========================
//   // ======= HELPERS =========
//   // =========================
//
//   /**
//    * Toggles the visibility of an element by adding/removing the 'hidden' class.
//    * @param {HTMLElement} element
//    * @param {boolean} forceShow - If true, removes 'hidden'. If false, adds 'hidden'.
//    */
//   const toggleVisibility = (element, forceShow = null) => {
//     if (forceShow === null) {
//       element.classList.toggle('hidden');
//     } else if (forceShow) {
//       element.classList.remove('hidden');
//     } else {
//       element.classList.add('hidden');
//     }
//     console.log(`Element visibility toggled: ${element.id || element.className}, Hidden: ${element.classList.contains('hidden')}`);
//   };
//
//   /**
//    * Clears all child elements from a parent element.
//    * @param {HTMLElement} parent
//    */
//   const clearElement = (parent) => {
//     parent.innerHTML = '';
//   };
//
//   /**
//    * Displays an alert with the given message.
//    * @param {string} message
//    */
//   const showAlert = (message) => {
//     alert(message);
//   };
//
//   /**
//    * Creates a DOM element with specified attributes and children.
//    * @param {string} tag - The HTML tag name.
//    * @param {Object} attributes - Key-value pairs of attributes.
//    * @param  {...any} children - Child nodes or text.
//    * @returns {HTMLElement}
//    */
//   const createElement = (tag, attributes = {}, ...children) => {
//     const element = document.createElement(tag);
//     for (const attr in attributes) {
//       if (attr === 'className') {
//         element.className = attributes[attr];
//       } else if (attr === 'innerHTML') {
//         element.innerHTML = attributes[attr];
//       } else {
//         element.setAttribute(attr, attributes[attr]);
//       }
//     }
//     children.forEach(child => {
//       if (typeof child === 'string') {
//         element.appendChild(document.createTextNode(child));
//       } else if (child instanceof HTMLElement) {
//         element.appendChild(child);
//       }
//     });
//     return element;
//   };
//
//   /**
//    * Extracts the 'H:MM:SS' portion from a given time string.
//    * Handles formats with single or double-digit hours.
//    * @param {string} timeStr
//    * @returns {string} - 'H:MM:SS' or '00:00:00' if extraction fails.
//    */
//   const extractTime = (timeStr) => {
//     const timeMatch = timeStr.match(/(\d{1,2}:\d{2}:\d{2})/);
//     if (timeMatch) {
//       return timeMatch[1];
//     }
//     console.warn(`Could not extract time from string: ${timeStr}`);
//     return '00:00:00';
//   };
//
//   /**
//    * Redirects the user to the appropriate IP address based on sensor name.
//    * @param {string} sensorName
//    */
//   const redirectToSensorIP = (sensorName) => {
//     if (sensorName === 'Heart Rate') {
//       window.open('http://192.168.228.20', '_blank'); // Redirect to Heart Rate IP
//     } else if (sensorName === 'Accelerometer') {
//       window.open('http://192.168.228.21', '_blank'); // Redirect to Accelerometer IP
//     } else {
//       console.warn(`Unknown sensor type: ${sensorName}`);
//       showAlert(`Unknown sensor type: ${sensorName}`);
//     }
//   };
//
//   // =========================
//   // ======= INIT ============
//   // =========================
//
//   /**
//    * Initializes the application by loading projects.
//    */
//   const initializeApp = async () => {
//     await loadProjects();
//   };
//
//   // =========================
//   // ======= PROJECTS =========
//   // =========================
//
//   /**
//    * Loads projects from the backend and renders them.
//    */
//   const loadProjects = async () => {
//     const projectsData = await api.getProjects();
//     if (projectsData) {
//       state.projects = projectsData;
//       renderProjects();
//     }
//   };
//
//   /**
//    * Renders all projects onto the dashboard.
//    */
//   const renderProjects = () => {
//     clearElement(elements.dashboard);
//     state.projects.forEach(project => {
//       const projectTile = createProjectTile(project);
//       elements.dashboard.appendChild(projectTile);
//     });
//   };
//
//   /**
//    * Creates a project tile element.
//    * @param {Object} project
//    * @returns {HTMLElement}
//    */
//   const createProjectTile = (project) => {
//     // Create the project div element
//     const projectDiv = createElement('div', { className: 'widget', 'data-project-id': project.id });
//
//     // Set the inner HTML content
//     projectDiv.innerHTML = `
//       <img src="second.png" alt="Project ${project.id}">
//       <h3>${project.name}</h3>
//       <p>Mode: <strong>${project.mode}</strong></p>
//       <p>Sensors: ${project.Sensors.map(sensor => sensor.name).join(', ')}</p>
//       <div class="widget-menu">
//         <i class="fas fa-ellipsis-v"></i>
//         <div class="widget-options hidden">
//           <div class="widget-option" data-option="view">View</div>
//           <div class="widget-option" data-option="rename">Rename</div>
//           <div class="widget-option" data-option="delete">Delete</div>
//         </div>
//       </div>
//     `;
//
//     // Add event listener for the menu icon
//     const widgetMenuIcon = projectDiv.querySelector('.widget-menu i');
//     const widgetOptions = projectDiv.querySelector('.widget-options');
//
//     // Toggle the visibility of the options menu
//     widgetMenuIcon.addEventListener('click', (event) => {
//       event.stopPropagation();
//       // Hide other open menus
//       document.querySelectorAll('.widget-options.show').forEach(menu => {
//         if (menu !== widgetOptions) {
//           menu.classList.remove('show');
//         }
//       });
//       widgetOptions.classList.toggle('show');
//     });
//
//     // Add event listener for option clicks using delegation
//     projectDiv.addEventListener('click', (event) => {
//       const optionElement = event.target.closest('.widget-option');
//       if (optionElement) {
//         const option = optionElement.getAttribute('data-option');
//         console.log('Option clicked:', option, 'Project:', project); // Debug log
//         handleProjectOption(option, project);
//         // Hide the options menu after selection
//         const widgetOptions = optionElement.closest('.widget-options');
//         if (widgetOptions) {
//           widgetOptions.classList.remove('show');
//         }
//       }
//     });
//
//     return projectDiv;
//   };
//
//   /**
//    * Handles actions based on the selected widget option.
//    * @param {string} option - The selected option ('view', 'rename', 'delete').
//    * @param {Object} project - The project object.
//    */
//   const handleProjectOption = (option, project) => {
//     switch (option) {
//       case 'view':
//         viewProject(project);
//         break;
//       case 'rename':
//         renameProject(project);
//         break;
//       case 'delete':
//         confirmDeleteProject(project);
//         break;
//       default:
//         console.warn(`Unknown option: ${option}`);
//     }
//   };
//
//   /**
//    * Handles viewing a project.
//    * @param {Object} project
//    */
//   const viewProject = (project) => {
//     if (project.mode === 'Real-Time') {
//       handleRealTimeView(project);
//     } else if (project.mode === 'Offline') {
//       fetchAndDisplayOfflineData(project);
//     } else {
//       showAlert('Unknown project mode.');
//     }
//   };
//
//   /**
//    * Handles viewing a Real-Time project.
//    * For single sensor: redirect immediately.
//    * For multiple sensors: display sensor tiles.
//    * @param {Object} project
//    */
//   const handleRealTimeView = (project) => {
//     const sensorCount = project.Sensors.length;
//
//     if (sensorCount === 1) {
//       // Single sensor: redirect immediately
//       const sensor = project.Sensors[0];
//       redirectToSensorIP(sensor.name);
//     } else if (sensorCount > 1) {
//       // Multiple sensors: render sensor tiles
//       renderRealTimeSensorTiles(project.Sensors);
//     } else {
//       showAlert('No sensors associated with this project.');
//     }
//   };
//
//   /**
//    * Renders sensor tiles for Real-Time projects with multiple sensors.
//    * @param {Array} sensors - Array of sensor objects.
//    */
//   const renderRealTimeSensorTiles = (sensors) => {
//     // Clear existing content
//     clearElement(elements.chartContainer);
//
//     // Create a container for sensor tiles
//     const sensorsContainer = createElement('div', { className: 'sensors-container' });
//
//     sensors.forEach(sensor => {
//       // Create a sensor tile
//       const sensorTile = createElement('div', { className: 'sensor-tile', 'data-sensor-name': sensor.name });
//
//       // Set inner HTML for the sensor tile
//       sensorTile.innerHTML = `
//         <h3>${sensor.name}</h3>
//         <p>Click to view ${sensor.name} dashboard</p>
//       `;
//
//       // Add event listener for clicking the sensor tile
//       sensorTile.addEventListener('click', () => {
//         redirectToSensorIP(sensor.name);
//       });
//
//       // Append the sensor tile to the sensors container
//       sensorsContainer.appendChild(sensorTile);
//     });
//
//     // Append the sensors container to the chartContainer
//     elements.chartContainer.appendChild(createElement('h2', {}, 'Select Sensor to View Dashboard'));
//     elements.chartContainer.appendChild(sensorsContainer);
//
//     // Update the current view
//     state.currentView = 'sensorTiles';
//
//     // Show chart container and hide dashboard
//     toggleVisibility(elements.dashboard, false);
//     toggleVisibility(elements.chartContainer, true);
//     toggleVisibility(elements.backToDashboard, true);
//
//     // Update the "Back to Dashboard" button's behavior
//     updateBackToDashboardButton();
//   };
//
//   /**
//    * Fetches offline data from the backend and displays either sensor tiles or charts based on the number of sensors.
//    * @param {Object} project
//    */
//   const fetchAndDisplayOfflineData = async (project) => {
//     try {
//       // Set the current project ID and store fetched data
//       state.currentProjectId = project.id;
//
//       // Show chart container and hide dashboard
//       toggleVisibility(elements.dashboard, false);
//       toggleVisibility(elements.chartContainer, true);
//       toggleVisibility(elements.backToDashboard, true);
//       clearElement(elements.chartContainer);
//
//       // Fetch project data
//       const data = await api.fetchProjectData(project.id);
//       if (!data) throw new Error('No data returned.');
//
//       // Store fetched data in state
//       state.currentProjectData = data;
//
//       // Check the number of sensors
//       const sensorCount = project.Sensors.length;
//
//       if (sensorCount === 1) {
//         // If only one sensor, display its charts directly
//         const sensor = project.Sensors[0];
//         if (sensor.name === 'Heart Rate' && data.heartRate) {
//           plotHeartRateData(data.heartRate);
//         } else if (sensor.name === 'Accelerometer' && data.accelerometer) {
//           plotAccelerometerData(data.accelerometer);
//         } else {
//           console.warn(`No data available for sensor: ${sensor.name}`);
//           showAlert(`No data available for sensor: ${sensor.name}`);
//         }
//         state.currentView = 'sensorGraph';
//       } else if (sensorCount > 1) {
//         // If multiple sensors, render sensor tiles
//         renderSensorTiles(project.Sensors, data);
//         state.currentView = 'sensorTiles';
//       } else {
//         showAlert('No sensors associated with this project.');
//       }
//
//       // Update the "Back to Dashboard" button based on current view
//       updateBackToDashboardButton();
//     } catch (error) {
//       console.error(error);
//       showAlert(error.message);
//     }
//   };
//
//   /**
//    * Updates the "Back to Dashboard" button's click handler based on the current view.
//    */
//   const updateBackToDashboardButton = () => {
//     elements.backToDashboard.onclick = () => {
//       if (state.currentView === 'sensorGraph') {
//         // Navigate back to Sensor Tiles
//         clearSlidingWindowIntervals();
//         clearElement(elements.chartContainer);
//         const currentProject = state.projects.find(p => p.id === state.currentProjectId);
//         if (currentProject && state.currentProjectData) {
//           renderSensorTiles(currentProject.Sensors, state.currentProjectData);
//           state.currentView = 'sensorTiles';
//           updateBackToDashboardButton(); // Update handler for new view
//         } else {
//           showAlert('Current project not found.');
//         }
//       } else if (state.currentView === 'sensorTiles') {
//         // Navigate back to Main Dashboard
//         clearSlidingWindowIntervals();
//         toggleVisibility(elements.dashboard, true);
//         toggleVisibility(elements.chartContainer, false);
//         toggleVisibility(elements.backToDashboard, false);
//         state.currentProjectId = null;
//         state.currentProjectData = null;
//         state.currentView = 'dashboard';
//       }
//     };
//   };
//
//   const handleResetZoom = () => {
//     // Reset Heart Rate Charts
//     if (state.slidingWindow.heartRate.charts.gsrChart) {
//       state.slidingWindow.heartRate.charts.gsrChart.resetZoom();
//     }
//     if (state.slidingWindow.heartRate.charts.hrChart) {
//       state.slidingWindow.heartRate.charts.hrChart.resetZoom();
//     }
//
//     // Reset Accelerometer Chart
//     if (state.slidingWindow.accelerometer.charts.accelChart) {
//       state.slidingWindow.accelerometer.charts.accelChart.resetZoom();
//     }
//
//     console.log('Zoom has been reset on all charts.');
//   };
//
// // Event Listener for Reset Zoom Button
//   elements.resetZoomBtn.addEventListener('click', handleResetZoom);
//   /**
//    * Clears all sliding window intervals to prevent memory leaks.
//    */
//   const clearSlidingWindowIntervals = () => {
//     const { slidingWindow } = state;
//     for (const sensor in slidingWindow) {
//       if (slidingWindow[sensor].intervalId) {
//         clearInterval(slidingWindow[sensor].intervalId);
//         slidingWindow[sensor].intervalId = null;
//         slidingWindow[sensor].currentIndex = 0;
//       }
//     }
//   };
//
//   /**
//    * Renders individual sensor tiles based on the project's sensors.
//    * @param {Array} sensors - Array of sensor objects associated with the project.
//    * @param {Object} data - The fetched data containing sensor information.
//    */
//   const renderSensorTiles = (sensors, data) => {
//     // Create a container for sensor tiles
//     const sensorsContainer = createElement('div', { className: 'sensors-container' });
//
//     sensors.forEach(sensor => {
//       // Create a sensor tile
//       const sensorTile = createElement('div', { className: 'sensor-tile', 'data-sensor-name': sensor.name });
//
//       // Set inner HTML for the sensor tile
//       sensorTile.innerHTML = `
//         <h3>${sensor.name}</h3>
//         <p>Click to view ${sensor.name} data</p>
//       `;
//
//       // Add event listener for clicking the sensor tile
//       sensorTile.addEventListener('click', () => {
//         handleSensorTileClick(sensor.name, data);
//       });
//
//       // Append the sensor tile to the sensors container
//       sensorsContainer.appendChild(sensorTile);
//     });
//
//     // Append the sensors container to the chartContainer
//     elements.chartContainer.appendChild(createElement('h2', {}, 'Select Sensor to View Data'));
//     elements.chartContainer.appendChild(sensorsContainer);
//   };
//
//   /**
//    * Handles the click event on a sensor tile to display its respective charts.
//    * @param {string} sensorName - The name of the sensor clicked.
//    * @param {Object} data - The fetched data containing sensor information.
//    */
//   const handleSensorTileClick = (sensorName, data) => {
//     // Clear the chartContainer to display the sensor's charts
//     clearElement(elements.chartContainer);
//
//     // Determine which sensor's data to plot
//     if (sensorName === 'Heart Rate' && data.heartRate) {
//       plotHeartRateData(data.heartRate);
//     } else if (sensorName === 'Accelerometer' && data.accelerometer) {
//       plotAccelerometerData(data.accelerometer);
//     } else {
//       console.warn(`No data available for sensor: ${sensorName}`);
//       showAlert(`No data available for sensor: ${sensorName}`);
//       return;
//     }
//
//     // Update the current view
//     state.currentView = 'sensorGraph';
//
//     // Update the "Back to Dashboard" button's behavior
//     updateBackToDashboardButton();
//   };
//
//   /**
//    * Plots Heart Rate data using Chart.js with a sliding window of size 10.
//    * @param {Array} data - Array of data objects with GSR and HR.
//    */
//   const plotHeartRateData = (data) => {
//     if (!Array.isArray(data) || data.length === 0) {
//       showAlert('No Heart Rate data to display.');
//       return;
//     }
//
//     // Inspect the first few entries for debugging
//     console.log('Sample Heart Rate Data:', data.slice(0, 5));
//
//     // Prepare data
//     const timestamps = [];
//     const gsr = [];
//     const hr = [];
//
//     data.forEach((entry, index) => {
//       let timeString;
//
//       if (entry.Actual_Time) {
//         // Assuming 'Actual_Time' is in 'YYYY-MM-DD HH:MM:SS.mmmmmm+TZ' format
//         // Extract 'HH:MM:SS' using the helper function
//         timeString = extractTime(entry.Actual_Time);
//       } else if (entry.Timestamp) {
//         // Assuming 'Timestamp' is in 'HH:MM:SS.mmmmmm+TZ' or similar format
//         // Extract 'HH:MM:SS' using the helper function
//         timeString = extractTime(entry.Timestamp);
//       } else {
//         console.warn(`Missing time fields at index ${index}:`, entry);
//         timeString = '00:00:00'; // Default time
//       }
//
//       // Validate timeString format using regex
//       const timeRegex = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;
//       if (!timeRegex.test(timeString)) {
//         console.warn(`Invalid time string at index ${index}:`, timeString);
//         timeString = '00:00:00'; // Default time or skip this entry
//       }
//
//       // Push validated or default time
//       timestamps.push(timeString);
//       gsr.push(parseFloat(entry.GSR) || 0);
//       hr.push(parseFloat(entry.HR) || 0);
//     });
//
//     // Check if timestamps are correct
//     console.log('Processed Timestamps:', timestamps.slice(0, 10));
//
//     // Create chart wrappers using CSS Grid
//     const chartsContainer = createElement('div', { className: 'heart-rate-charts-container' });
//
//     const gsrChartWrapper = createElement('div', { className: 'chart-wrapper' });
//     const hrChartWrapper = createElement('div', { className: 'chart-wrapper' });
//
//     const gsrCanvas = createElement('canvas');
//     const hrCanvas = createElement('canvas');
//
//     gsrChartWrapper.appendChild(gsrCanvas);
//     hrChartWrapper.appendChild(hrCanvas);
//
//     // Append titles and charts
//     elements.chartContainer.appendChild(createElement('h2', {}, 'Heart Rate Data'));
//     chartsContainer.appendChild(gsrChartWrapper);
//     chartsContainer.appendChild(hrChartWrapper);
//     elements.chartContainer.appendChild(chartsContainer);
//
//
//
//     const gsrChart = new Chart(gsrCanvas.getContext('2d'), {
//       type: 'line',
//       data: {
//         labels: timestamps.slice(0, 10),
//         datasets: [{
//           label: 'GSR',
//           data: gsr.slice(0, 10),
//           borderColor: 'rgba(255, 99, 132, 1)',
//           backgroundColor: 'rgba(255, 99, 132, 0.2)',
//           fill: false,
//           borderWidth: 2
//         }]
//       },
//       options: {
//         responsive: true,
//         maintainAspectRatio: false,
//         animation: false,
//         scales: {
//           x: {
//             display: true,
//             title: { display: true, text: 'Time (HH:MM:SS)' },
//             ticks: {
//               maxRotation: 0,
//               minRotation: 0
//             }
//           },
//           y: {
//             display: true,
//             title: { display: true, text: 'GSR' }
//           }
//         },
//         plugins: {
//           legend: { display: true, position: 'top' },
//           zoom: { // Add this section
//             onZoom: ({ chart }) => {
//               toggleVisibility(elements.resetZoomBtn, true);
//             },
//             onZoomComplete: ({ chart }) => {
//               toggleVisibility(elements.resetZoomBtn, true);
//             },
//             zoom: {
//               wheel: {
//                 enabled: true, // Enable zooming with the mouse wheel
//               },
//               pinch: {
//                 enabled: true // Enable zooming with pinch gestures (for touch devices)
//               },
//               mode: 'xy', // Allow zooming on both x and y axes
//             },
//             pan: {
//               enabled: true,
//               mode: 'xy',
//             }
//           }
//         }
//       }
//     });
//
//     const hrChart = new Chart(hrCanvas.getContext('2d'), {
//       type: 'line',
//       data: {
//         labels: timestamps.slice(0, 10),
//         datasets: [{
//           label: 'Heart Rate',
//           data: hr.slice(0, 10),
//           borderColor: 'rgba(54, 162, 235, 1)',
//           backgroundColor: 'rgba(54, 162, 235, 0.2)',
//           fill: false,
//           borderWidth: 2
//         }]
//       },
//       options: {
//         responsive: true,
//         maintainAspectRatio: false,
//         animation: false,
//         scales: {
//           x: {
//             display: true,
//             title: { display: true, text: 'Time (HH:MM:SS)' },
//             ticks: {
//               maxRotation: 0,
//               minRotation: 0
//             }
//           },
//           y: {
//             display: true,
//             title: { display: true, text: 'Heart Rate' }
//           }
//         },
//         plugins: {
//           legend: { display: true, position: 'top' },
//           zoom: { // Add this section
//             zoom: {
//               wheel: {
//                 enabled: true,
//               },
//               pinch: {
//                 enabled: true
//               },
//               mode: 'xy',
//             },
//             pan: {
//               enabled: true,
//               mode: 'xy',
//             }
//           }
//         }
//       }
//     });
//
//     // Initialize sliding window state
//     state.slidingWindow.heartRate = {
//       currentIndex: 0,
//       intervalId: null,
//       data: { timestamps, gsr, hr },
//       charts: { gsrChart, hrChart }
//     };
//
//     // Start sliding window updates
//     state.slidingWindow.heartRate.intervalId = setInterval(() => {
//       updateHeartRateCharts();
//     }, 1000); // Update every second
//
//     toggleVisibility(elements.resetZoomBtn, true);
//   };
//
//   /**
//    * Updates the Heart Rate charts based on the sliding window.
//    */
//   const updateHeartRateCharts = () => {
//     const sliding = state.slidingWindow.heartRate;
//     const windowSize = 10;
//     const totalDataPoints = sliding.data.gsr.length;
//
//     // Calculate new window start and end indices
//     const start = sliding.currentIndex;
//     let end = start + windowSize;
//
//     // Loop back to the start if we've reached the end
//     if (end > totalDataPoints) {
//       end = totalDataPoints;
//       sliding.currentIndex = 0; // Reset for next cycle
//     } else {
//       sliding.currentIndex += 1; // Move the window forward by one
//     }
//
//     // Slice the data and labels for the current window
//     const windowLabels = sliding.data.timestamps.slice(start, end);
//     const windowGsr = sliding.data.gsr.slice(start, end);
//     const windowHr = sliding.data.hr.slice(start, end);
//
//     // Update GSR Chart
//     sliding.charts.gsrChart.data.labels = windowLabels;
//     sliding.charts.gsrChart.data.datasets[0].data = windowGsr;
//     sliding.charts.gsrChart.update();
//
//     // Update Heart Rate Chart
//     sliding.charts.hrChart.data.labels = windowLabels;
//     sliding.charts.hrChart.data.datasets[0].data = windowHr;
//     sliding.charts.hrChart.update();
//   };
//
//   /**
//    * Plots Accelerometer data using Chart.js with a sliding window of size 10.
//    * @param {Array} data - Array of data objects with X, Y, Z.
//    */
//   const plotAccelerometerData = (data) => {
//     if (!Array.isArray(data) || data.length === 0) {
//       showAlert('No Accelerometer data to display.');
//       return;
//     }
//
//     // Inspect the first few entries for debugging
//     console.log('Sample Accelerometer Data:', data.slice(0, 5));
//
//     // Prepare data
//     const timestamps = [];
//     const x = [];
//     const y = [];
//     const z = [];
//
//     data.forEach((entry, index) => {
//       let timeString;
//
//       if (entry.Date) {
//         // Extract time from 'Date' field
//         timeString = extractTime(entry.Date);
//       } else {
//         console.warn(`Missing 'Date' field at index ${index}:`, entry);
//         timeString = '00:00:00'; // Default time
//       }
//
//       // Validate timeString format using regex
//       const timeRegex = /^([01]?\d|2[0-3]):([0-5]\d):([0-5]\d)$/;
//       if (!timeRegex.test(timeString)) {
//         console.warn(`Invalid time string at index ${index}:`, timeString);
//         timeString = '00:00:00'; // Default time or skip this entry
//       }
//
//       // Push validated or default time
//       timestamps.push(timeString);
//       x.push(parseFloat(entry.X) || 0);
//       y.push(parseFloat(entry.Y) || 0);
//       z.push(parseFloat(entry.Z) || 0);
//     });
//
//     // Check if timestamps are correct
//     console.log('Processed Timestamps:', timestamps.slice(0, 10));
//
//     // Create a single chart wrapper
//     const accelChartWrapper = createElement('div', { className: 'chart-wrapper' });
//     const accelCanvas = createElement('canvas');
//     accelChartWrapper.appendChild(accelCanvas);
//
//     // Append titles and chart
//     elements.chartContainer.appendChild(createElement('h2', {}, 'Accelerometer Data'));
//     elements.chartContainer.appendChild(accelChartWrapper);
//
//
//     const accelChart = new Chart(accelCanvas.getContext('2d'), {
//       type: 'line',
//       data: {
//         labels: timestamps.slice(0, 10),
//         datasets: [
//           {
//             label: 'X Coordinate',
//             data: x.slice(0, 10),
//             borderColor: 'rgba(255, 99, 132, 1)', // Red
//             backgroundColor: 'rgba(255, 99, 132, 0.2)',
//             fill: false,
//             borderWidth: 2
//           },
//           {
//             label: 'Y Coordinate',
//             data: y.slice(0, 10),
//             borderColor: 'rgba(54, 162, 235, 1)', // Blue
//             backgroundColor: 'rgba(54, 162, 235, 0.2)',
//             fill: false,
//             borderWidth: 2
//           },
//           {
//             label: 'Z Coordinate',
//             data: z.slice(0, 10),
//             borderColor: 'rgba(75, 192, 192, 1)', // Teal
//             backgroundColor: 'rgba(75, 192, 192, 0.2)',
//             fill: false,
//             borderWidth: 2
//           }
//         ]
//       },
//       options: {
//         responsive: true,
//         maintainAspectRatio: false,
//         animation: false,
//         scales: {
//           x: {
//             display: true,
//             title: { display: true, text: 'Time (H:MM:SS)' },
//             ticks: {
//               maxRotation: 0,
//               minRotation: 0
//             }
//           },
//           y: {
//             display: true,
//             title: { display: true, text: 'Coordinate Value' }
//           }
//         },
//         plugins: {
//           legend: { display: true, position: 'top' },
//           zoom: { // Add this section
//             zoom: {
//               wheel: {
//                 enabled: true,
//               },
//               pinch: {
//                 enabled: true
//               },
//               mode: 'xy',
//             },
//             pan: {
//               enabled: true,
//               mode: 'xy',
//             },
//             onZoom: ({ chart }) => {
//               toggleVisibility(elements.resetZoomBtn, true);
//             }
//           }
//         }
//       }
//     });
//
//
//     // Initialize sliding window state
//     state.slidingWindow.accelerometer = {
//       currentIndex: 0,
//       intervalId: null,
//       data: { timestamps, x, y, z },
//       charts: { accelChart }
//     };
//
//     // Start sliding window updates
//     state.slidingWindow.accelerometer.intervalId = setInterval(() => {
//       updateAccelerometerCharts();
//     }, 1000); // Update every second
//
//     // toggleVisibility(elements.resetZoomBtn, true);
//   };
//
//   /**
//    * Updates the Accelerometer charts based on the sliding window.
//    */
//   const updateAccelerometerCharts = () => {
//     const sliding = state.slidingWindow.accelerometer;
//     const windowSize = 10;
//     const totalDataPoints = sliding.data.x.length;
//
//     // Calculate new window start and end indices
//     const start = sliding.currentIndex;
//     let end = start + windowSize;
//
//     // Loop back to the start if we've reached the end
//     if (end > totalDataPoints) {
//       end = totalDataPoints;
//       sliding.currentIndex = 0; // Reset for next cycle
//     } else {
//       sliding.currentIndex += 1; // Move the window forward by one
//     }
//
//     // Slice the data and labels for the current window
//     const windowLabels = sliding.data.timestamps.slice(start, end);
//     const windowX = sliding.data.x.slice(start, end);
//     const windowY = sliding.data.y.slice(start, end);
//     const windowZ = sliding.data.z.slice(start, end);
//
//     // Update Accelerometer Chart
//     sliding.charts.accelChart.data.labels = windowLabels;
//     sliding.charts.accelChart.data.datasets[0].data = windowX;
//     sliding.charts.accelChart.data.datasets[1].data = windowY;
//     sliding.charts.accelChart.data.datasets[2].data = windowZ;
//     sliding.charts.accelChart.update();
//   };
//
//   /**
//    * Handles renaming a project.
//    * @param {Object} project - The project object.
//    */
//   const renameProject = (project) => {
//     const newName = prompt('Enter the new project name:', project.name);
//     if (newName && newName.trim() !== '') {
//       api.updateProject(project.id, { name: newName.trim() })
//           .then(responseData => {
//             if (responseData && responseData.project) {
//               // Update local state
//               const projectIndex = state.projects.findIndex(p => p.id === project.id);
//               if (projectIndex !== -1) {
//                 state.projects[projectIndex].name = responseData.project.name;
//               }
//               // Update UI
//               const projectTile = document.querySelector(`[data-project-id="${project.id}"]`);
//               if (projectTile) {
//                 projectTile.querySelector('h3').textContent = responseData.project.name;
//               }
//               showAlert('Project renamed successfully.');
//             }
//           })
//           .catch(error => {
//             console.error('Error renaming project:', error);
//             showAlert('Error renaming project: ' + (error.message || 'Unknown error'));
//           });
//     } else {
//       showAlert('Project name cannot be empty.');
//     }
//   };
//
//   // =========================
//   // ======= DELETING =========
//   // =========================
//
//   /**
//    * Prompts the user to confirm project deletion.
//    * @param {Object} project - The project object.
//    */
//   const confirmDeleteProject = (project) => {
//     console.log('Confirming delete for project:', project);
//     if (!project || !project.id) {
//       console.error('Invalid project object:', project);
//       return;
//     }
//     state.projectToDelete = project;
//     const modal = document.getElementById('myModal');
//     if (!modal) {
//       console.error('Modal element not found');
//       return;
//     }
//     toggleVisibility(modal, true);
//   };
//
//   /**
//    * Handles the deletion of a project after confirmation.
//    */
//   const handleDeleteProject = async () => {
//     const project = state.projectToDelete;
//     if (!project || !project.id) {
//       console.error('No valid project selected for deletion');
//       return;
//     }
//
//     try {
//       const response = await api.deleteProject(project.id);
//
//       if (response && response.message) {
//         // Update local state
//         state.projects = state.projects.filter(p => p.id !== project.id);
//
//         // Remove the project tile from the UI
//         const projectTile = document.querySelector(`[data-project-id="${project.id}"]`);
//         if (projectTile) {
//           projectTile.remove();
//         } else {
//           console.warn('Project tile not found in DOM');
//         }
//
//         // Close the modal
//         toggleVisibility(elements.modal, false);
//
//         // Show success message
//         showAlert(response.message);
//       } else {
//         showAlert('An unexpected error occurred.');
//       }
//     } catch (error) {
//       console.error('Delete project error:', error);
//       showAlert('Error deleting project: ' + (error.message || 'Unknown error'));
//     } finally {
//       // Clean up
//       state.projectToDelete = null;
//     }
//   };
//
//   // =========================
//   // ======= MODAL ============
//   // =========================
//
//   // Close Modal on 'X' Click
//   elements.closeModalBtn.addEventListener('click', () => {
//     toggleVisibility(elements.modal, false);
//     state.projectToDelete = null;
//   });
//
//   // Close Modal on 'Cancel' Click
//   elements.cancelDeleteBtn.addEventListener('click', () => {
//     toggleVisibility(elements.modal, false);
//     state.projectToDelete = null;
//   });
//
//   // Confirm Deletion
//
//   // Add a debug log to verify the button is correctly selected
//   console.log('Confirm Delete Button:', elements.confirmDeleteBtn);
//
//   if (elements.confirmDeleteBtn) {
//     if (!elements.confirmDeleteBtn.dataset.listenerAttached) {
//       elements.confirmDeleteBtn.addEventListener('click', handleDeleteProject);
//       elements.confirmDeleteBtn.dataset.listenerAttached = 'true';
//     }
//   } else {
//     console.error('Confirm Delete Button not found!');
//   }
//
//   // =========================
//   // ======= CREATE PROJECT ===
//   // =========================
//
//   /**
//    * Handles the creation of a new project.
//    */
//   const handleCreateProject = () => {
//     const projectName = elements.projectNameInput.value.trim();
//
//     // Validations
//     if (!projectName) {
//       showAlert('Please enter a project name.');
//       return;
//     }
//
//     if (!state.selectedMode) {
//       showAlert('Please select a project mode.');
//       return;
//     }
//
//     if (state.selectedSensors.length === 0) {
//       showAlert('Please select at least one sensor.');
//       return;
//     }
//
//     if (state.selectedMode === 'Offline') {
//       for (const sensor of state.selectedSensors) {
//         if (!state.csvFiles[sensor]) {
//           showAlert(`Please upload a CSV file for ${sensor}.`);
//           return;
//         }
//       }
//     }
//
//     if (state.selectedMode === 'Real-Time') {
//       // Handle Real-Time project creation by redirecting based on selected sensors
//       const sensors = state.selectedSensors;
//
//       if (sensors.length === 1) {
//         // Single sensor: redirect immediately
//         redirectToSensorIP(sensors[0]);
//       } else if (sensors.length > 1) {
//         // Multiple sensors: navigate to sensor tiles screen
//         navigateToRealTimeSensorTiles(sensors);
//       }
//
//       // Notify the user
//       showAlert('Real-Time project created. Redirecting to sensor dashboards.');
//
//       // Reset the form
//       resetCreateProjectForm();
//
//       // Exit the function to prevent further execution
//       return;
//     }
//
//     // Prepare form data for Offline projects
//     const formData = new FormData();
//     formData.append('name', projectName);
//     formData.append('mode', state.selectedMode);
//     formData.append('sensors', JSON.stringify(state.selectedSensors));
//
//     if (state.selectedMode === 'Offline') {
//       state.selectedSensors.forEach(sensor => {
//         if (state.csvFiles[sensor]) {
//           formData.append('csvFiles', state.csvFiles[sensor]);
//         }
//       });
//     }
//
//     // Send API request for Offline projects
//     api.createProject(formData)
//         .then(responseData => {
//           if (responseData && responseData.project) {
//             state.projects.push(responseData.project);
//             renderProjects();
//             showAlert('Project created successfully.');
//             resetCreateProjectForm();
//           }
//         })
//         .catch(error => {
//           console.error('Error creating project:', error);
//           showAlert('Error creating project: ' + (error.message || 'Unknown error'));
//         });
//   };
//
//   /**
//    * Navigates to a Real-Time sensor tiles screen.
//    * @param {Array} sensors - Array of selected sensor names.
//    */
//   const navigateToRealTimeSensorTiles = (sensors) => {
//     // Clear existing content
//     clearElement(elements.chartContainer);
//
//     // Create a container for sensor tiles
//     const sensorsContainer = createElement('div', { className: 'sensors-container' });
//
//     sensors.forEach(sensorName => {
//       // Create a sensor tile
//       const sensorTile = createElement('div', { className: 'sensor-tile', 'data-sensor-name': sensorName });
//
//       // Set inner HTML for the sensor tile
//       sensorTile.innerHTML = `
//         <h3>${sensorName}</h3>
//         <p>Click to view ${sensorName} dashboard</p>
//       `;
//
//       // Add event listener for clicking the sensor tile
//       sensorTile.addEventListener('click', () => {
//         redirectToSensorIP(sensorName);
//       });
//
//       // Append the sensor tile to the sensors container
//       sensorsContainer.appendChild(sensorTile);
//     });
//
//     // Append the sensors container to the chartContainer
//     elements.chartContainer.appendChild(createElement('h2', {}, 'Select Sensor to View Dashboard'));
//     elements.chartContainer.appendChild(sensorsContainer);
//
//     // Update the current view
//     state.currentView = 'sensorTiles';
//
//     // Show chart container and hide dashboard
//     toggleVisibility(elements.dashboard, false);
//     toggleVisibility(elements.chartContainer, true);
//     toggleVisibility(elements.backToDashboard, true);
//
//     // Update the "Back to Dashboard" button's behavior
//     updateBackToDashboardButton();
//   };
//
//   /**
//    * Resets the project creation form and hides the sidebar.
//    */
//   const resetCreateProjectForm = () => {
//     elements.sidebar.classList.add('hidden');
//     elements.createProjectBtn.classList.remove('hidden');
//
//     elements.projectNameInput.value = '';
//     state.selectedMode = null;
//     state.selectedSensors = [];
//     state.csvFiles = {};
//
//     elements.modeSelectors.forEach(mode => {
//       mode.checked = false;
//     });
//
//     elements.sensorOptions.forEach(sensor => {
//       sensor.checked = false;
//       sensor.disabled = true;
//     });
//
//     toggleVisibility(elements.heartRateCSVContainer, false);
//     toggleVisibility(elements.accelerometerCSVContainer, false);
//   };
//
//   // =========================
//   // ======= EVENT LISTENERS ===
//   // =========================
//
//   // Create Project Button Click
//   elements.createProjectBtn.addEventListener('click', () => {
//     elements.sidebar.classList.remove('hidden');
//     elements.createProjectBtn.classList.add('hidden');
//   });
//
//   // Mode Selection Change
//   elements.modeSelectors.forEach(mode => {
//     mode.addEventListener('change', (event) => {
//       state.selectedMode = event.target.value;
//       toggleVisibility(
//           elements.heartRateCSVContainer,
//           state.selectedMode === 'Offline' && document.getElementById('heartRate').checked
//       );
//       toggleVisibility(
//           elements.accelerometerCSVContainer,
//           state.selectedMode === 'Offline' && document.getElementById('accelerometer').checked
//       );
//     });
//   });
//
//   // Sensor Selection Change
//   elements.sensorOptions.forEach(sensor => {
//     sensor.addEventListener('change', (event) => {
//       const sensorName = event.target.value;
//       if (event.target.checked) {
//         state.selectedSensors.push(sensorName);
//         if (state.selectedMode === 'Offline') {
//           toggleVisibility(
//               sensorName === 'Heart Rate' ? elements.heartRateCSVContainer : elements.accelerometerCSVContainer,
//               true
//           );
//         }
//       } else {
//         state.selectedSensors = state.selectedSensors.filter(s => s !== sensorName);
//         if (state.selectedMode === 'Offline') {
//           toggleVisibility(
//               sensorName === 'Heart Rate' ? elements.heartRateCSVContainer : elements.accelerometerCSVContainer,
//               false
//           );
//           delete state.csvFiles[sensorName];
//           const fileInput = sensorName === 'Heart Rate' ? elements.heartRateCSVFileInput : elements.accelerometerCSVFileInput;
//           fileInput.value = '';
//         }
//       }
//     });
//   });
//
//   // CSV File Inputs Change
//   elements.heartRateCSVFileInput.addEventListener('change', (event) => {
//     const file = event.target.files[0];
//     if (file) {
//       state.csvFiles['Heart Rate'] = file;
//     } else {
//       delete state.csvFiles['Heart Rate'];
//     }
//   });
//
//   elements.accelerometerCSVFileInput.addEventListener('change', (event) => {
//     const file = event.target.files[0];
//     if (file) {
//       state.csvFiles['Accelerometer'] = file;
//     } else {
//       delete state.csvFiles['Accelerometer'];
//     }
//   });
//
//   // Done Button Click
//   elements.doneBtn.addEventListener('click', handleCreateProject);
//
//   // =========================
//   // ======= CHARTS ==========
//   // =========================
//
//   /**
//    * (All chart-related functions are defined above.)
//    */
//
//   // =========================
//   // ======= RUN INIT ========
//   // =========================
//
//   initializeApp();
// });



document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // =========================
  // ======= STATE ===========
  // =========================
  const state = {
    projects: [],
    selectedMode: null,
    selectedSensors: [],
    csvFiles: {},
    projectToDelete: null,
    currentProjectId: null, // Track the current project being viewed
    currentProjectData: null, // Store fetched project data
    currentView: 'dashboard', // Possible values: 'dashboard', 'sensorTiles', 'sensorGraph'
    // Sliding window state
    slidingWindow: {
      heartRate: {
        currentIndex: 0,
        intervalId: null,
      },
      accelerometer: {
        currentIndex: 0,
        intervalId: null,
      },
    },
  };

  // =========================
  // ======= ELEMENTS ========
  // =========================
  const elements = {
    createProjectBtn: document.getElementById('createProjectBtn'),
    modal: document.getElementById('myModal'),
    closeModalBtn: document.querySelector('.modal .close'),
    confirmDeleteBtn: document.getElementById('confirmDeleteProject'),
    cancelDeleteBtn: document.getElementById('cancelDeleteProject'),
    sidebar: document.getElementById('sidebar'),
    sensorOptions: document.querySelectorAll('input[name="sensor"]'),
    backToDashboardBtn: document.getElementById('backToDashboard'),
    heartRateCSVContainer: document.getElementById('heartRateCSVContainer'),
    accelerometerCSVContainer: document.getElementById('accelerometerCSVContainer'),
    heartRateCSVFileInput: document.getElementById('heartRateCSVFileInput'),
    accelerometerCSVFileInput: document.getElementById('accelerometerCSVFileInput'),
    doneBtn: document.getElementById('doneBtn'),
    projectNameInput: document.getElementById('projectName'),
    modeSelectors: document.querySelectorAll('input[name="mode"]'),
    dashboard: document.getElementById('dashboard'),
    chartContainer: document.getElementById('chartContainer'),
    backToDashboard: document.getElementById('backToDashboard'),
    resetZoomBtn: document.getElementById('resetZoomBtn'),
    sensorVideo: document.getElementById('sensorVideo'),
  };

  // =========================
  // ======= API CALLS =======
  // =========================
  const api = {
    baseUrl: 'http://localhost:3000/api',

    getProjects: async () => {
      try {
        const response = await fetch(`${api.baseUrl}/projects`);
        if (!response.ok) throw new Error('Failed to fetch projects.');
        return await response.json();
      } catch (error) {
        console.error(error);
        alert(error.message);
      }
    },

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
      }
    },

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
      }
    },

    deleteProject: async (projectId) => {
      try {
        const response = await fetch(`${api.baseUrl}/projects/${projectId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to delete project');
        }

        return await response.json();
      } catch (error) {
        console.error('API delete error:', error);
        throw error; // Re-throw to be caught in handleDeleteProject
      }
    },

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
      }
    },
  };

  // =========================
  // ======= HELPERS =========
  // =========================

  /**
   * Toggles the visibility of an element by adding/removing the 'hidden' class.
   * @param {HTMLElement} element
   * @param {boolean} forceShow - If true, removes 'hidden'. If false, adds 'hidden'.
   */
  const toggleVisibility = (element, forceShow = null) => {
    if (forceShow === null) {
      element.classList.toggle('hidden');
    } else if (forceShow) {
      element.classList.remove('hidden');
    } else {
      element.classList.add('hidden');
    }
    console.log(`Element visibility toggled: ${element.id || element.className}, Hidden: ${element.classList.contains('hidden')}`);
  };

  /**
   * Clears all child elements from a parent element.
   * @param {HTMLElement} parent
   */
  const clearElement = (parent) => {
    parent.innerHTML = '';
  };

  /**
   * Displays an alert with the given message.
   * @param {string} message
   */
  const showAlert = (message) => {
    alert(message);
  };

  /**
   * Creates a DOM element with specified attributes and children.
   * @param {string} tag - The HTML tag name.
   * @param {Object} attributes - Key-value pairs of attributes.
   * @param  {...any} children - Child nodes or text.
   * @returns {HTMLElement}
   */
  const createElement = (tag, attributes = {}, ...children) => {
    const element = document.createElement(tag);
    for (const attr in attributes) {
      if (attr === 'className') {
        element.className = attributes[attr];
      } else if (attr === 'innerHTML') {
        element.innerHTML = attributes[attr];
      } else {
        element.setAttribute(attr, attributes[attr]);
      }
    }
    children.forEach(child => {
      if (typeof child === 'string') {
        element.appendChild(document.createTextNode(child));
      } else if (child instanceof HTMLElement) {
        element.appendChild(child);
      }
    });
    return element;
  };

  /**
   * Extracts the 'H:MM:SS' portion from a given time string.
   * Handles formats with single or double-digit hours.
   * @param {string} timeStr
   * @returns {string} - 'H:MM:SS' or '00:00:00' if extraction fails.
   */
  const extractTime = (timeStr) => {
    const timeMatch = timeStr.match(/(\d{1,2}:\d{2}:\d{2})/);
    if (timeMatch) {
      return timeMatch[1];
    }
    console.warn(`Could not extract time from string: ${timeStr}`);
    return '00:00:00';
  };

  /**
   * Redirects the user to the appropriate IP address based on sensor name.
   * @param {string} sensorName
   */
  const redirectToSensorIP = (sensorName) => {
    if (sensorName === 'Heart Rate') {
      window.open('http://192.168.228.20', '_blank'); // Redirect to Heart Rate IP
    } else if (sensorName === 'Accelerometer') {
      window.open('http://192.168.228.21', '_blank'); // Redirect to Accelerometer IP
    } else {
      console.warn(`Unknown sensor type: ${sensorName}`);
      showAlert(`Unknown sensor type: ${sensorName}`);
    }
  };

  // =========================
  // ======= INIT ============
  // =========================

  /**
   * Initializes the application by loading projects.
   */
  const initializeApp = async () => {
    await loadProjects();
  };

  // =========================
  // ======= PROJECTS =========
  // =========================

  /**
   * Loads projects from the backend and renders them.
   */
  const loadProjects = async () => {
    const projectsData = await api.getProjects();
    if (projectsData) {
      state.projects = projectsData;
      renderProjects();
    }
  };

  /**
   * Renders all projects onto the dashboard.
   */
  const renderProjects = () => {
    clearElement(elements.dashboard);
    state.projects.forEach(project => {
      const projectTile = createProjectTile(project);
      elements.dashboard.appendChild(projectTile);
    });
  };

  /**
   * Creates a project tile element.
   * @param {Object} project
   * @returns {HTMLElement}
   */
  const createProjectTile = (project) => {
    // Create the project div element
    const projectDiv = createElement('div', { className: 'widget', 'data-project-id': project.id });

    // Set the inner HTML content
    projectDiv.innerHTML = `
      <img src="second.png" alt="Project ${project.id}">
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

    // Add event listener for the menu icon
    const widgetMenuIcon = projectDiv.querySelector('.widget-menu i');
    const widgetOptions = projectDiv.querySelector('.widget-options');

    // Toggle the visibility of the options menu
    widgetMenuIcon.addEventListener('click', (event) => {
      event.stopPropagation();
      // Hide other open menus
      document.querySelectorAll('.widget-options.show').forEach(menu => {
        if (menu !== widgetOptions) {
          menu.classList.remove('show');
        }
      });
      widgetOptions.classList.toggle('show');
    });

    // Add event listener for option clicks using delegation
    projectDiv.addEventListener('click', (event) => {
      const optionElement = event.target.closest('.widget-option');
      if (optionElement) {
        const option = optionElement.getAttribute('data-option');
        console.log('Option clicked:', option, 'Project:', project); // Debug log
        handleProjectOption(option, project);
        // Hide the options menu after selection
        const widgetOptions = optionElement.closest('.widget-options');
        if (widgetOptions) {
          widgetOptions.classList.remove('show');
        }
      }
    });

    return projectDiv;
  };

  /**
   * Handles actions based on the selected widget option.
   * @param {string} option - The selected option ('view', 'rename', 'delete').
   * @param {Object} project - The project object.
   */
  const handleProjectOption = (option, project) => {
    switch (option) {
      case 'view':
        viewProject(project);
        break;
      case 'rename':
        renameProject(project);
        break;
      case 'delete':
        confirmDeleteProject(project);
        break;
      default:
        console.warn(`Unknown option: ${option}`);
    }
  };

  /**
   * Handles viewing a project.
   * @param {Object} project
   */
  const viewProject = (project) => {
    if (project.mode === 'Real-Time') {
      handleRealTimeView(project);
    } else if (project.mode === 'Offline') {
      fetchAndDisplayOfflineData(project);
    } else {
      showAlert('Unknown project mode.');
    }
  };

  /**
   * Handles viewing a Real-Time project.
   * For single sensor: redirect immediately.
   * For multiple sensors: display sensor tiles.
   * @param {Object} project
   */
  const handleRealTimeView = (project) => {
    const sensorCount = project.Sensors.length;

    if (sensorCount === 1) {
      // Single sensor: redirect immediately
      const sensor = project.Sensors[0];
      redirectToSensorIP(sensor.name);
    } else if (sensorCount > 1) {
      // Multiple sensors: render sensor tiles
      renderRealTimeSensorTiles(project.Sensors);
    } else {
      showAlert('No sensors associated with this project.');
    }
  };

  /**
   * Renders sensor tiles for Real-Time projects with multiple sensors.
   * @param {Array} sensors - Array of sensor objects.
   */
  const renderRealTimeSensorTiles = (sensors) => {
    // Clear existing content
    clearElement(elements.chartContainer);

    // Create a container for sensor tiles
    const sensorsContainer = createElement('div', { className: 'sensors-container' });

    sensors.forEach(sensor => {
      // Create a sensor tile
      const sensorTile = createElement('div', { className: 'sensor-tile', 'data-sensor-name': sensor.name });

      // Set inner HTML for the sensor tile
      sensorTile.innerHTML = `
        <h3>${sensor.name}</h3>
        <p>Click to view ${sensor.name} dashboard</p>
      `;

      // Add event listener for clicking the sensor tile
      sensorTile.addEventListener('click', () => {
        redirectToSensorIP(sensor.name);
      });

      // Append the sensor tile to the sensors container
      sensorsContainer.appendChild(sensorTile);
    });

    // Append the sensors container to the chartContainer
    elements.chartContainer.appendChild(createElement('h2', {}, 'Select Sensor to View Dashboard'));
    elements.chartContainer.appendChild(sensorsContainer);

    // Update the current view
    state.currentView = 'sensorTiles';

    // Show chart container and hide dashboard
    toggleVisibility(elements.dashboard, false);
    toggleVisibility(elements.chartContainer, true);
    toggleVisibility(elements.backToDashboard, true);

    // Update the "Back to Dashboard" button's behavior
    updateBackToDashboardButton();
  };

  /**
   * Fetches offline data from the backend and displays either sensor tiles or charts based on the number of sensors.
   * @param {Object} project
   */
  const fetchAndDisplayOfflineData = async (project) => {
    try {
      // Set the current project ID and store fetched data
      state.currentProjectId = project.id;

      // Show chart container and hide dashboard
      toggleVisibility(elements.dashboard, false);
      toggleVisibility(elements.chartContainer, true);
      toggleVisibility(elements.backToDashboard, true);
      clearElement(elements.chartContainer);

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
        renderSensorTiles(project.Sensors, data);
        state.currentView = 'sensorTiles';
      } else {
        showAlert('No sensors associated with this project.');
      }

      // Update the "Back to Dashboard" button based on current view
      updateBackToDashboardButton();
    } catch (error) {
      console.error(error);
      showAlert(error.message);
    }
  };

  /**
   * Updates the "Back to Dashboard" button's click handler based on the current view.
   */
  const updateBackToDashboardButton = () => {
    elements.backToDashboard.onclick = () => {
      if (state.currentView === 'sensorGraph') {
        // Navigate back to Sensor Tiles
        clearSlidingWindowIntervals();
        clearElement(elements.chartContainer);
        const currentProject = state.projects.find(p => p.id === state.currentProjectId);
        if (currentProject && state.currentProjectData) {
          renderSensorTiles(currentProject.Sensors, state.currentProjectData);
          state.currentView = 'sensorTiles';
          updateBackToDashboardButton(); // Update handler for new view
        } else {
          showAlert('Current project not found.');
        }
      } else if (state.currentView === 'sensorTiles') {
        // Navigate back to Main Dashboard
        clearSlidingWindowIntervals();
        toggleVisibility(elements.dashboard, true);
        toggleVisibility(elements.chartContainer, false);
        toggleVisibility(elements.backToDashboard, false);
        state.currentProjectId = null;
        state.currentProjectData = null;
        state.currentView = 'dashboard';
      }

      elements.sensorVideo.classList.add('hidden'); // Hide video when navigating away
      elements.sensorVideo.pause();
    };
  };

  /**
   * Handles resetting zoom on all charts and hides the Reset Zoom button.
   */
  const handleResetZoom = () => {
    // Reset Heart Rate Charts
    if (state.slidingWindow.heartRate.charts.gsrChart) {
      state.slidingWindow.heartRate.charts.gsrChart.resetZoom();
    }
    if (state.slidingWindow.heartRate.charts.hrChart) {
      state.slidingWindow.heartRate.charts.hrChart.resetZoom();
    }

    // Reset Accelerometer Chart
    if (state.slidingWindow.accelerometer.charts.accelChart) {
      state.slidingWindow.accelerometer.charts.accelChart.resetZoom();
    }

    // Hide the Reset Zoom button after resetting
    toggleVisibility(elements.resetZoomBtn, false);

    console.log('Zoom has been reset on all charts.');
  };

  // Event Listener for Reset Zoom Button
  if (elements.resetZoomBtn) {
    if (!elements.resetZoomBtn.dataset.listenerAttached) {
      elements.resetZoomBtn.addEventListener('click', handleResetZoom);
      elements.resetZoomBtn.dataset.listenerAttached = 'true';
      console.log('Reset Zoom event listener attached.');
    }
  } else {
    console.error('Reset Zoom Button not found!');
  }

  /**
   * Clears all sliding window intervals to prevent memory leaks.
   */
  const clearSlidingWindowIntervals = () => {
    const { slidingWindow } = state;
    for (const sensor in slidingWindow) {
      if (slidingWindow[sensor].intervalId) {
        clearInterval(slidingWindow[sensor].intervalId);
        slidingWindow[sensor].intervalId = null;
        slidingWindow[sensor].currentIndex = 0;
      }
    }
  };

  /**
   * Renders individual sensor tiles based on the project's sensors.
   * @param {Array} sensors - Array of sensor objects associated with the project.
   * @param {Object} data - The fetched data containing sensor information.
   */
  const renderSensorTiles = (sensors, data) => {
    // Create a container for sensor tiles
    const sensorsContainer = createElement('div', { className: 'sensors-container' });

    sensors.forEach(sensor => {
      // Create a sensor tile
      const sensorTile = createElement('div', { className: 'sensor-tile', 'data-sensor-name': sensor.name });

      // Set inner HTML for the sensor tile
      sensorTile.innerHTML = `
        <h3>${sensor.name}</h3>
        <p>Click to view ${sensor.name} data</p>
      `;

      // Add event listener for clicking the sensor tile
      sensorTile.addEventListener('click', () => {
        handleSensorTileClick(sensor.name, data);
      });

      // Append the sensor tile to the sensors container
      sensorsContainer.appendChild(sensorTile);
    });

    // Append the sensors container to the chartContainer
    elements.chartContainer.appendChild(createElement('h2', {}, 'Select Sensor to View Data'));
    elements.chartContainer.appendChild(sensorsContainer);
  };

  /**
   * Handles the click event on a sensor tile to display its respective charts.
   * @param {string} sensorName - The name of the sensor clicked.
   * @param {Object} data - The fetched data containing sensor information.
   */
  const handleSensorTileClick = (sensorName, data) => {
    // Clear the chartContainer to display the sensor's charts
    clearElement(elements.chartContainer);

    // Determine which sensor's data to plot
    if (sensorName === 'Heart Rate' && data.heartRate) {
      plotHeartRateData(data.heartRate);
    } else if (sensorName === 'Accelerometer' && data.accelerometer) {
      plotAccelerometerData(data.accelerometer);
    } else {
      console.warn(`No data available for sensor: ${sensorName}`);
      showAlert(`No data available for sensor: ${sensorName}`);
      return;
    }

    // Update the current view
    state.currentView = 'sensorGraph';

    // Update the "Back to Dashboard" button's behavior
    updateBackToDashboardButton();
  };

  /**
   * Plots Heart Rate data using Chart.js with a sliding window of size 10.
   * @param {Array} data - Array of data objects with GSR and HR.
   */
  const plotHeartRateData = (data) => {
    if (!Array.isArray(data) || data.length === 0) {
      showAlert('No Heart Rate data to display.');
      return;
    }

    // Inspect the first few entries for debugging
    console.log('Sample Heart Rate Data:', data.slice(0, 5));

    // Prepare data
    const timestamps = [];
    const gsr = [];
    const hr = [];

    data.forEach((entry, index) => {
      let timeString;

      if (entry.Actual_Time) {
        // Assuming 'Actual_Time' is in 'YYYY-MM-DD HH:MM:SS.mmmmmm+TZ' format
        // Extract 'HH:MM:SS' using the helper function
        timeString = extractTime(entry.Actual_Time);
      } else if (entry.Timestamp) {
        // Assuming 'Timestamp' is in 'HH:MM:SS.mmmmmm+TZ' or similar format
        // Extract 'HH:MM:SS' using the helper function
        timeString = extractTime(entry.Timestamp);
      } else {
        console.warn(`Missing time fields at index ${index}:`, entry);
        timeString = '00:00:00'; // Default time
      }

      // Validate timeString format using regex
      const timeRegex = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;
      if (!timeRegex.test(timeString)) {
        console.warn(`Invalid time string at index ${index}:`, timeString);
        timeString = '00:00:00'; // Default time or skip this entry
      }

      // Push validated or default time
      timestamps.push(timeString);
      gsr.push(parseFloat(entry.GSR) || 0);
      hr.push(parseFloat(entry.HR) || 0);
    });

    // Check if timestamps are correct
    console.log('Processed Timestamps:', timestamps.slice(0, 10));

    // Create chart wrappers using CSS Grid
    const chartsContainer = createElement('div', { className: 'heart-rate-charts-container' });

    const gsrChartWrapper = createElement('div', { className: 'chart-wrapper' });
    const hrChartWrapper = createElement('div', { className: 'chart-wrapper' });

    const gsrCanvas = createElement('canvas');
    const hrCanvas = createElement('canvas');

    gsrChartWrapper.appendChild(gsrCanvas);
    hrChartWrapper.appendChild(hrCanvas);

    // Append titles and charts
    elements.chartContainer.appendChild(createElement('h2', {}, 'Heart Rate Data'));
    chartsContainer.appendChild(gsrChartWrapper);
    chartsContainer.appendChild(hrChartWrapper);
    elements.chartContainer.appendChild(chartsContainer);

    // Initialize charts with zoom and pan
    const gsrChart = new Chart(gsrCanvas.getContext('2d'), {
      type: 'line',
      data: {
        labels: timestamps.slice(0, 10),
        datasets: [{
          label: 'GSR',
          data: gsr.slice(0, 10),
          borderColor: 'rgba(255, 99, 132, 1)',
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          fill: false,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
          x: {
            display: true,
            title: { display: true, text: 'Time (HH:MM:SS)' },
            ticks: {
              maxRotation: 0,
              minRotation: 0
            }
          },
          y: {
            display: true,
            title: { display: true, text: 'GSR' }
          }
        },
        plugins: {
          legend: { display: true, position: 'top' },
          zoom: { // Add this section
            zoom: {
              wheel: {
                enabled: true, // Enable zooming with the mouse wheel
              },
              pinch: {
                enabled: true // Enable zooming with pinch gestures (for touch devices)
              },
              mode: 'xy', // Allow zooming on both x and y axes
            },
            pan: {
              enabled: true,
              mode: 'xy',
            },
            onZoom: ({ chart }) => {
              toggleVisibility(elements.resetZoomBtn, true);
            }
          }
        }
      }
    });

    const hrChart = new Chart(hrCanvas.getContext('2d'), {
      type: 'line',
      data: {
        labels: timestamps.slice(0, 10),
        datasets: [{
          label: 'Heart Rate',
          data: hr.slice(0, 10),
          borderColor: 'rgba(54, 162, 235, 1)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          fill: false,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
          x: {
            display: true,
            title: { display: true, text: 'Time (HH:MM:SS)' },
            ticks: {
              maxRotation: 0,
              minRotation: 0
            }
          },
          y: {
            display: true,
            title: { display: true, text: 'Heart Rate' }
          }
        },
        plugins: {
          legend: { display: true, position: 'top' },
          zoom: { // Add this section
            zoom: {
              wheel: {
                enabled: true,
              },
              pinch: {
                enabled: true
              },
              mode: 'xy',
            },
            pan: {
              enabled: true,
              mode: 'xy',
            },
            onZoom: ({ chart }) => {
              toggleVisibility(elements.resetZoomBtn, true);
            }
          }
        }
      }
    });

    // Initialize sliding window state
    state.slidingWindow.heartRate = {
      currentIndex: 0,
      intervalId: null,
      data: { timestamps, gsr, hr },
      charts: { gsrChart, hrChart }
    };

    // Start sliding window updates
    state.slidingWindow.heartRate.intervalId = setInterval(() => {
      updateHeartRateCharts();
    }, 1000); // Update every second
  };

  /**
   * Updates the Heart Rate charts based on the sliding window.
   */
  const updateHeartRateCharts = () => {
    const sliding = state.slidingWindow.heartRate;
    const windowSize = 10;
    const totalDataPoints = sliding.data.gsr.length;

    // Calculate new window start and end indices
    const start = sliding.currentIndex;
    let end = start + windowSize;

    // Loop back to the start if we've reached the end
    if (end > totalDataPoints) {
      end = totalDataPoints;
      sliding.currentIndex = 0; // Reset for next cycle
    } else {
      sliding.currentIndex += 1; // Move the window forward by one
    }

    // Slice the data and labels for the current window
    const windowLabels = sliding.data.timestamps.slice(start, end);
    const windowGsr = sliding.data.gsr.slice(start, end);
    const windowHr = sliding.data.hr.slice(start, end);

    // Update GSR Chart
    sliding.charts.gsrChart.data.labels = windowLabels;
    sliding.charts.gsrChart.data.datasets[0].data = windowGsr;
    sliding.charts.gsrChart.update();

    // Update Heart Rate Chart
    sliding.charts.hrChart.data.labels = windowLabels;
    sliding.charts.hrChart.data.datasets[0].data = windowHr;
    sliding.charts.hrChart.update();
  };

  /**
   * Plots Accelerometer data using Chart.js with a sliding window of size 10.
   * @param {Array} data - Array of data objects with X, Y, Z.
   */

  const forceReflow = (element) => {
    element.style.display = 'none';
    element.offsetHeight; // Trigger reflow
    element.style.display = 'block';
  };

  const plotAccelerometerData = (data) => {
    if (!Array.isArray(data) || data.length === 0) {
      showAlert('No Accelerometer data to display.');
      return;
    }
    console.log("Before showing video");
    elements.sensorVideo.classList.remove('hidden');
    forceReflow(elements.sensorVideo);

    elements.sensorVideo.style.width = '150px';
    elements.sensorVideo.style.height = '100px';
    setTimeout(() => {
      elements.sensorVideo.play();
      console.log('Video dimensions after delay:', elements.sensorVideo.offsetWidth, elements.sensorVideo.offsetHeight);
    }, 100); // Adjust delay if needed
    console.log('Video element dimensions:', elements.sensorVideo.offsetWidth, elements.sensorVideo.offsetHeight);

    elements.sensorVideo.play();
    console.log("After showing video");
    // Inspect the first few entries for debugging
    console.log('Sample Accelerometer Data:', data.slice(0, 5));

    elements.sensorVideo.addEventListener('loadedmetadata', () => {
      console.log('Video loaded metadata:', elements.sensorVideo.offsetWidth, elements.sensorVideo.offsetHeight);
      elements.sensorVideo.play(); // Play the video once loaded
    });

    // Prepare data
    const timestamps = [];
    const x = [];
    const y = [];
    const z = [];

    data.forEach((entry, index) => {
      let timeString;

      if (entry.Date) {
        // Extract time from 'Date' field
        timeString = extractTime(entry.Date);
      } else {
        console.warn(`Missing 'Date' field at index ${index}:`, entry);
        timeString = '00:00:00'; // Default time
      }

      // Validate timeString format using regex
      const timeRegex = /^([01]?\d|2[0-3]):([0-5]\d):([0-5]\d)$/;
      if (!timeRegex.test(timeString)) {
        console.warn(`Invalid time string at index ${index}:`, timeString);
        timeString = '00:00:00'; // Default time or skip this entry
      }

      // Push validated or default time
      timestamps.push(timeString);
      x.push(parseFloat(entry.X) || 0);
      y.push(parseFloat(entry.Y) || 0);
      z.push(parseFloat(entry.Z) || 0);
    });

    // Check if timestamps are correct
    console.log('Processed Timestamps:', timestamps.slice(0, 10));

    // Create a single chart wrapper
    const accelChartWrapper = createElement('div', { className: 'chart-wrapper' });
    const accelCanvas = createElement('canvas');
    accelChartWrapper.appendChild(accelCanvas);

    // Append titles and chart
    elements.chartContainer.appendChild(createElement('h2', {}, 'Accelerometer Data'));
    elements.chartContainer.appendChild(accelChartWrapper);

    // Initialize chart with multiple datasets
    const accelChart = new Chart(accelCanvas.getContext('2d'), {
      type: 'line',
      data: {
        labels: timestamps.slice(0, 10),
        datasets: [
          {
            label: 'X Coordinate',
            data: x.slice(0, 10),
            borderColor: 'rgba(255, 99, 132, 1)', // Red
            backgroundColor: 'rgba(255, 99, 132, 0.2)',
            fill: false,
            borderWidth: 2
          },
          {
            label: 'Y Coordinate',
            data: y.slice(0, 10),
            borderColor: 'rgba(54, 162, 235, 1)', // Blue
            backgroundColor: 'rgba(54, 162, 235, 0.2)',
            fill: false,
            borderWidth: 2
          },
          {
            label: 'Z Coordinate',
            data: z.slice(0, 10),
            borderColor: 'rgba(75, 192, 192, 1)', // Teal
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
            fill: false,
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
          x: {
            display: true,
            title: { display: true, text: 'Time (H:MM:SS)' },
            ticks: {
              maxRotation: 0,
              minRotation: 0
            }
          },
          y: {
            display: true,
            title: { display: true, text: 'Coordinate Value' }
          }
        },
        plugins: {
          legend: { display: true, position: 'top' },
          zoom: { // Add this section
            zoom: {
              wheel: {
                enabled: true,
              },
              pinch: {
                enabled: true
              },
              mode: 'xy',
            },
            pan: {
              enabled: true,
              mode: 'xy',
            },
            onZoom: ({ chart }) => {
              toggleVisibility(elements.resetZoomBtn, true);
            }
          }
        }
      }
    });

    // Initialize sliding window state
    state.slidingWindow.accelerometer = {
      currentIndex: 0,
      intervalId: null,
      data: { timestamps, x, y, z },
      charts: { accelChart }
    };

    // Start sliding window updates
    state.slidingWindow.accelerometer.intervalId = setInterval(() => {
      updateAccelerometerCharts();
    }, 1000); // Update every second

    // Removed unconditional visibility toggle
    // toggleVisibility(elements.resetZoomBtn, true);
  };

  /**
   * Updates the Accelerometer charts based on the sliding window.
   */
  const updateAccelerometerCharts = () => {
    const sliding = state.slidingWindow.accelerometer;
    const windowSize = 10;
    const totalDataPoints = sliding.data.x.length;

    // Calculate new window start and end indices
    const start = sliding.currentIndex;
    let end = start + windowSize;

    // Loop back to the start if we've reached the end
    if (end > totalDataPoints) {
      end = totalDataPoints;
      sliding.currentIndex = 0; // Reset for next cycle
    } else {
      sliding.currentIndex += 1; // Move the window forward by one
    }

    // Slice the data and labels for the current window
    const windowLabels = sliding.data.timestamps.slice(start, end);
    const windowX = sliding.data.x.slice(start, end);
    const windowY = sliding.data.y.slice(start, end);
    const windowZ = sliding.data.z.slice(start, end);

    // Update Accelerometer Chart
    sliding.charts.accelChart.data.labels = windowLabels;
    sliding.charts.accelChart.data.datasets[0].data = windowX;
    sliding.charts.accelChart.data.datasets[1].data = windowY;
    sliding.charts.accelChart.data.datasets[2].data = windowZ;
    sliding.charts.accelChart.update();
  };

  /**
   * Handles renaming a project.
   * @param {Object} project - The project object.
   */
  const renameProject = (project) => {
    const newName = prompt('Enter the new project name:', project.name);
    if (newName && newName.trim() !== '') {
      api.updateProject(project.id, { name: newName.trim() })
          .then(responseData => {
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
          })
          .catch(error => {
            console.error('Error renaming project:', error);
            showAlert('Error renaming project: ' + (error.message || 'Unknown error'));
          });
    } else {
      showAlert('Project name cannot be empty.');
    }
  };

  // =========================
  // ======= DELETING =========
  // =========================

  /**
   * Prompts the user to confirm project deletion.
   * @param {Object} project - The project object.
   */
  const confirmDeleteProject = (project) => {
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
  };

  /**
   * Handles the deletion of a project after confirmation.
   */
  const handleDeleteProject = async () => {
    const project = state.projectToDelete;
    if (!project || !project.id) {
      console.error('No valid project selected for deletion');
      return;
    }

    try {
      const response = await api.deleteProject(project.id);

      if (response && response.message) {
        // Update local state
        state.projects = state.projects.filter(p => p.id !== project.id);

        // Remove the project tile from the UI
        const projectTile = document.querySelector(`[data-project-id="${project.id}"]`);
        if (projectTile) {
          projectTile.remove();
        } else {
          console.warn('Project tile not found in DOM');
        }

        // Close the modal
        toggleVisibility(elements.modal, false);

        // Show success message
        showAlert(response.message);
      } else {
        showAlert('An unexpected error occurred.');
      }
    } catch (error) {
      console.error('Delete project error:', error);
      showAlert('Error deleting project: ' + (error.message || 'Unknown error'));
    } finally {
      // Clean up
      state.projectToDelete = null;
    }
  };

  // =========================
  // ======= MODAL ============
  // =========================

  // Close Modal on 'X' Click
  elements.closeModalBtn.addEventListener('click', () => {
    toggleVisibility(elements.modal, false);
    state.projectToDelete = null;
  });

  // Close Modal on 'Cancel' Click
  elements.cancelDeleteBtn.addEventListener('click', () => {
    toggleVisibility(elements.modal, false);
    state.projectToDelete = null;
  });

  // Confirm Deletion

  // Add a debug log to verify the button is correctly selected
  console.log('Confirm Delete Button:', elements.confirmDeleteBtn);

  if (elements.confirmDeleteBtn) {
    if (!elements.confirmDeleteBtn.dataset.listenerAttached) {
      elements.confirmDeleteBtn.addEventListener('click', handleDeleteProject);
      elements.confirmDeleteBtn.dataset.listenerAttached = 'true';
    }
  } else {
    console.error('Confirm Delete Button not found!');
  }

  // =========================
  // ======= CREATE PROJECT ===
  // =========================

  /**
   * Handles the creation of a new project.
   */
  const handleCreateProject = () => {
    const projectName = elements.projectNameInput.value.trim();

    // Validations
    if (!projectName) {
      showAlert('Please enter a project name.');
      return;
    }

    if (!state.selectedMode) {
      showAlert('Please select a project mode.');
      return;
    }

    if (state.selectedSensors.length === 0) {
      showAlert('Please select at least one sensor.');
      return;
    }

    if (state.selectedMode === 'Offline') {
      for (const sensor of state.selectedSensors) {
        if (!state.csvFiles[sensor]) {
          showAlert(`Please upload a CSV file for ${sensor}.`);
          return;
        }
      }
    }

    if (state.selectedMode === 'Real-Time') {
      // Handle Real-Time project creation by redirecting based on selected sensors
      const sensors = state.selectedSensors;

      if (sensors.length === 1) {
        // Single sensor: redirect immediately
        redirectToSensorIP(sensors[0]);
      } else if (sensors.length > 1) {
        // Multiple sensors: navigate to sensor tiles screen
        navigateToRealTimeSensorTiles(sensors);
      }

      // Notify the user
      showAlert('Real-Time project created. Redirecting to sensor dashboards.');

      // Reset the form
      resetCreateProjectForm();

      // Exit the function to prevent further execution
      return;
    }

    // Prepare form data for Offline projects
    const formData = new FormData();
    formData.append('name', projectName);
    formData.append('mode', state.selectedMode);
    formData.append('sensors', JSON.stringify(state.selectedSensors));

    if (state.selectedMode === 'Offline') {
      state.selectedSensors.forEach(sensor => {
        if (state.csvFiles[sensor]) {
          formData.append('csvFiles', state.csvFiles[sensor]);
        }
      });
    }

    // Send API request for Offline projects
    api.createProject(formData)
        .then(responseData => {
          if (responseData && responseData.project) {
            state.projects.push(responseData.project);
            renderProjects();
            showAlert('Project created successfully.');
            resetCreateProjectForm();
          }
        })
        .catch(error => {
          console.error('Error creating project:', error);
          showAlert('Error creating project: ' + (error.message || 'Unknown error'));
        });
  };

  /**
   * Navigates to a Real-Time sensor tiles screen.
   * @param {Array} sensors - Array of selected sensor names.
   */
  const navigateToRealTimeSensorTiles = (sensors) => {
    // Clear existing content
    clearElement(elements.chartContainer);

    // Create a container for sensor tiles
    const sensorsContainer = createElement('div', { className: 'sensors-container' });

    sensors.forEach(sensorName => {
      // Create a sensor tile
      const sensorTile = createElement('div', { className: 'sensor-tile', 'data-sensor-name': sensorName });

      // Set inner HTML for the sensor tile
      sensorTile.innerHTML = `
        <h3>${sensorName}</h3>
        <p>Click to view ${sensorName} dashboard</p>
      `;

      // Add event listener for clicking the sensor tile
      sensorTile.addEventListener('click', () => {
        redirectToSensorIP(sensorName);
      });

      // Append the sensor tile to the sensors container
      sensorsContainer.appendChild(sensorTile);
    });

    // Append the sensors container to the chartContainer
    elements.chartContainer.appendChild(createElement('h2', {}, 'Select Sensor to View Dashboard'));
    elements.chartContainer.appendChild(sensorsContainer);

    // Update the current view
    state.currentView = 'sensorTiles';

    // Show chart container and hide dashboard
    toggleVisibility(elements.dashboard, false);
    toggleVisibility(elements.chartContainer, true);
    toggleVisibility(elements.backToDashboard, true);

    // Update the "Back to Dashboard" button's behavior
    updateBackToDashboardButton();
  };

  /**
   * Resets the project creation form and hides the sidebar.
   */
  const resetCreateProjectForm = () => {
    elements.sidebar.classList.add('hidden');
    elements.createProjectBtn.classList.remove('hidden');

    elements.projectNameInput.value = '';
    state.selectedMode = null;
    state.selectedSensors = [];
    state.csvFiles = {};

    elements.modeSelectors.forEach(mode => {
      mode.checked = false;
    });

    elements.sensorOptions.forEach(sensor => {
      sensor.checked = false;
      sensor.disabled = true;
    });

    toggleVisibility(elements.heartRateCSVContainer, false);
    toggleVisibility(elements.accelerometerCSVContainer, false);
  };

  // =========================
  // ======= EVENT LISTENERS ===
  // =========================

  // Create Project Button Click
  elements.createProjectBtn.addEventListener('click', () => {
    elements.sidebar.classList.remove('hidden');
    elements.createProjectBtn.classList.add('hidden');
  });

  // Mode Selection Change
  elements.modeSelectors.forEach(mode => {
    mode.addEventListener('change', (event) => {
      state.selectedMode = event.target.value;
      toggleVisibility(
          elements.heartRateCSVContainer,
          state.selectedMode === 'Offline' && document.getElementById('heartRate').checked
      );
      toggleVisibility(
          elements.accelerometerCSVContainer,
          state.selectedMode === 'Offline' && document.getElementById('accelerometer').checked
      );
    });
  });

  // Sensor Selection Change
  elements.sensorOptions.forEach(sensor => {
    sensor.addEventListener('change', (event) => {
      const sensorName = event.target.value;
      if (event.target.checked) {
        state.selectedSensors.push(sensorName);
        if (state.selectedMode === 'Offline') {
          toggleVisibility(
              sensorName === 'Heart Rate' ? elements.heartRateCSVContainer : elements.accelerometerCSVContainer,
              true
          );
        }
      } else {
        state.selectedSensors = state.selectedSensors.filter(s => s !== sensorName);
        if (state.selectedMode === 'Offline') {
          toggleVisibility(
              sensorName === 'Heart Rate' ? elements.heartRateCSVContainer : elements.accelerometerCSVContainer,
              false
          );
          delete state.csvFiles[sensorName];
          const fileInput = sensorName === 'Heart Rate' ? elements.heartRateCSVFileInput : elements.accelerometerCSVFileInput;
          fileInput.value = '';
        }
      }
    });
  });

  // CSV File Inputs Change
  elements.heartRateCSVFileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
      state.csvFiles['Heart Rate'] = file;
    } else {
      delete state.csvFiles['Heart Rate'];
    }
  });

  elements.accelerometerCSVFileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
      state.csvFiles['Accelerometer'] = file;
    } else {
      delete state.csvFiles['Accelerometer'];
    }
  });

  // Done Button Click
  elements.doneBtn.addEventListener('click', handleCreateProject);

  // =========================
  // ======= CHARTS ==========
  // =========================

  /**
   * (All chart-related functions are defined above.)
   */

  // =========================
  // ======= RUN INIT ========
  // =========================

  initializeApp();
});
