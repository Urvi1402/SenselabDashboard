// /dashboard/js/components/sensorTile.js
import { createElement, toggleVisibility, showAlert, clearElement } from '../utils.js';
import { redirectToSensorIP } from '../utils.js';
import { state } from '../state.js';
import { plotHeartRateData, plotAccelerometerData } from './chart.js';
import { clearSlidingWindowIntervals } from './projectTile.js';

/**
 * Initializes sensor tiles based on selected sensors.
 * @param {Array} sensors - Array of sensor objects or sensor names.
 * @param {Object} data - Optional data object for offline projects.
 */
export function initializeSensorTiles(sensors, data = null) {
    const chartContainer = document.getElementById('chartContainer');
    const dashboard = document.getElementById('dashboard');
    const backToDashboardBtn = document.getElementById('backToDashboard');

    // Clear existing content
    clearElement(chartContainer);
    // Create a container for sensor tiles
    const sensorsContainer = createElement('div', { className: 'sensors-container' });

    sensors.forEach(sensor => {
        // Create a sensor tile
        const sensorTile = createElement('div', { className: 'sensor-tile', 'data-sensor-name': sensor.name || sensor });

        // Set inner HTML for the sensor tile
        sensorTile.innerHTML = `
      <h3>${sensor.name || sensor}</h3>
      <p>Click to view ${sensor.name || sensor} dashboard</p>
    `;

        // Add event listener for clicking the sensor tile
        sensorTile.addEventListener('click', () => {
            clearElement(chartContainer); // Clear container once at the beginning
            if (data) {  // Offline mode, show charts
                if (sensor.name === 'Heart Rate' && data.heartRate) {
                    clearSlidingWindowIntervals(); // Important: clear intervals
                    plotHeartRateData(data.heartRate);
                    state.currentView = 'sensorGraph';
                } else if (sensor.name === 'Accelerometer' && data.accelerometer) {
                    clearSlidingWindowIntervals(); // Important: clear intervals
                    plotAccelerometerData(data.accelerometer);
                    state.currentView = 'sensorGraph';
                } else {
                    showAlert(`No offline data available for ${sensor.name}. Redirecting to real-time dashboard.`);
                    redirectToSensorIP(sensor.name || sensor);
                }
            } else {  // Real-time mode, redirect to IP
                redirectToSensorIP(sensor.name || sensor);
            }
        });

        // Append the sensor tile to the sensors container
        sensorsContainer.appendChild(sensorTile);
    });

    // Append the sensors container to the chartContainer
    chartContainer.appendChild(createElement('h2', {}, 'Select Sensor to View Dashboard'));
    chartContainer.appendChild(sensorsContainer);

    // Update the current view
    state.currentView = 'sensorTiles';

    // Show chart container and hide dashboard
    toggleVisibility(dashboard, false);
    toggleVisibility(chartContainer, true);
    toggleVisibility(backToDashboardBtn, true);
    const chartWrapper = document.querySelector('.chart-wrapper');
    if (chartWrapper) { // Check if chartWrapper exists
        const sensorVideo = chartWrapper.querySelector('video');
        if (sensorVideo) { // Check if sensorVideo exists
            sensorVideo.pause();
            chartWrapper.removeChild(sensorVideo);
        }
    }

    // clearElement(chartContainer);

}