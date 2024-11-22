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
        // const imgSrc = 'assets/second.png'; // Default to 'first.png' for all sensors
        // console.log(imgSrc);

        let imgSrc = 'assets/second.png'; // Default image

        if (sensor.name === 'Accelerometer') {
            imgSrc = 'assets/acc.jpg';
        } else if (sensor.name === 'Heart Rate') {
            imgSrc = 'assets/heartrate.jpg';
        } // other cases can be added for more sensor types if needed

        // sensorTile.innerHTML = `
        //     <img src="assets/second.png" alt="${sensor.name || sensor} Icon" class="sensor-icon">
        //     <h3>${sensor.name || sensor}</h3>
        //     <p>Click to view ${sensor.name || sensor} dashboard</p>
        // `;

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
    toggleVisibility(document.getElementById('createProjectBtn'), false);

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
