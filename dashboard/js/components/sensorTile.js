// /dashboard/js/components/sensorTile.js
import { createElement, toggleVisibility, showAlert, clearElement } from '../utils.js';
import { redirectToSensorIP } from '../utils.js';
import { state } from '../state.js';
import { plotHeartRateData, plotAccelerometerData } from './chart.js';
import { clearSlidingWindowIntervals } from './projectTile.js';
import { renderProjects } from './projectTile.js'; // Import renderProjects

export function initializeSensorTiles(sensors, data = null) {
    const chartContainer = document.getElementById('chartContainer');
    const dashboard = document.getElementById('dashboard');
    const backToDashboardBtn = document.getElementById('backToDashboard');

    clearElement(chartContainer);
    const sensorsContainer = createElement('div', { className: 'sensors-container' });

    sensors.forEach(sensor => {
        const sensorTile = createElement('div', { className: 'sensor-tile', 'data-sensor-name': sensor.name || sensor });

        // Determine the image source based on the sensor name
        let imgSrc = '../assets/first.png'; // Default to 'first.png' for all sensors

        // if (sensor.name === 'Heart Rate' || sensor.name === 'Accelerometer') {
        //     imgSrc = '../assets/first.png'; // Use 'first.png' for both Heart Rate and Accelerometer
        // } else {
        //     switch (sensor.name || sensor) {
        //         case 'Position Locator':
        //             imgSrc = '../assets/first.png';
        //             break;
        //         case 'Image Sensor':
        //             imgSrc = '../assets/second.png';
        //             break;
        //         case 'Video':
        //             imgSrc = '../assets/first.png';
        //             break;
        //         // Add more cases as needed for other sensors
        //         default:
        //             imgSrc = '../assets/first.png'; // Fallback image
        //     }
        // }

        sensorTile.innerHTML = `
            <img src="${imgSrc}" alt="${sensor.name || sensor} Icon" class="sensor-icon">
            <h3>${sensor.name || sensor}</h3>
            <p>Click to view ${sensor.name || sensor} dashboard</p>
        `;

        sensorTile.addEventListener('click', () => {
            clearElement(chartContainer);
            if (data) {
                if (sensor.name === 'Heart Rate' && data.heartRate) {
                    clearSlidingWindowIntervals();
                    plotHeartRateData(data.heartRate);
                    state.currentView = 'sensorGraph';
                } else if (sensor.name === 'Accelerometer' && data.accelerometer) {
                    clearSlidingWindowIntervals();
                    plotAccelerometerData(data.accelerometer);
                    state.currentView = 'sensorGraph';
                } else {
                    showAlert(`No offline data available for ${sensor.name}. Redirecting to real-time dashboard.`);
                    redirectToSensorIP(sensor.name || sensor);
                }
            } else {
                redirectToSensorIP(sensor.name || sensor);
            }
        });

        sensorsContainer.appendChild(sensorTile);
    });

    chartContainer.appendChild(createElement('h2', {}, 'Select Sensor to View Dashboard'));
    chartContainer.appendChild(sensorsContainer);

    state.currentView = 'sensorTiles';

    toggleVisibility(dashboard, false);
    toggleVisibility(chartContainer, true);
    toggleVisibility(backToDashboardBtn, true);

    // Remove video if present
    const chartWrapper = document.querySelector('.chart-wrapper');
    if (chartWrapper) {
        const sensorVideo = chartWrapper.querySelector('video');
        if (sensorVideo) {
            sensorVideo.pause();
            chartWrapper.removeChild(sensorVideo);
        }
    }
}
