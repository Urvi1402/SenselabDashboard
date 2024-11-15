// /dashboard/js/components/chart.js
import { createElement, toggleVisibility, extractTime, showAlert, forceReflow } from '../utils.js';
import { state } from '../state.js';
import { toggleVisibility as toggle } from '../utils.js';

/**
 * Plots Heart Rate data using Chart.js with a sliding window of size 10.
 * @param {Array} data - Array of data objects with GSR and HR.
 */
export function plotHeartRateData(data) {
    if (!Array.isArray(data) || data.length === 0) {
        showAlert('No Heart Rate data to display.');
        return;
    }

    // Prepare data
    const timestamps = [];
    const gsr = [];
    const hr = [];

    data.forEach((entry, index) => {
        let timeString;

        if (entry.Actual_Time) {
            // Extract 'HH:MM:SS' using the helper function
            timeString = extractTime(entry.Actual_Time);
        } else if (entry.Timestamp) {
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

    // Create chart wrappers using CSS Grid
    const chartContainer = document.getElementById('chartContainer');

    const heartRateChartsContainer = createElement('div', { className: 'heart-rate-charts-container' });

    const gsrChartWrapper = createElement('div', { className: 'chart-wrapper' });
    const hrChartWrapper = createElement('div', { className: 'chart-wrapper' });

    const gsrCanvas = createElement('canvas');
    const hrCanvas = createElement('canvas');

    gsrChartWrapper.appendChild(gsrCanvas);
    hrChartWrapper.appendChild(hrCanvas);

    // Append titles and charts
    chartContainer.appendChild(createElement('h2', {}, 'Heart Rate Data'));
    heartRateChartsContainer.appendChild(gsrChartWrapper);
    heartRateChartsContainer.appendChild(hrChartWrapper);
    chartContainer.appendChild(heartRateChartsContainer);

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
                zoom: {
                    zoom: {
                        wheel: { enabled: true },
                        pinch: { enabled: true },
                        mode: 'xy',
                    },
                    pan: {
                        enabled: true,
                        mode: 'xy',
                    },
                    onZoom: () => {
                        toggle(document.getElementById('resetZoomBtn'), true);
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
                zoom: {
                    zoom: {
                        wheel: { enabled: true },
                        pinch: { enabled: true },
                        mode: 'xy',
                    },
                    pan: {
                        enabled: true,
                        mode: 'xy',
                    },
                    onZoom: () => {
                        toggle(document.getElementById('resetZoomBtn'), true);
                    }
                }
            }
        }
    });

    // Store chart instances in state
    state.charts.push(gsrChart, hrChart);

    // Initialize sliding window state
    state.slidingWindow.push({
        type: 'heartRate',
        currentIndex: 0,
        intervalId: setInterval(() => {
            updateHeartRateCharts(timestamps, gsr, hr, gsrChart, hrChart);
        }, 1000) // Update every second
    });
}

/**
 * Updates the Heart Rate charts based on the sliding window.
 * @param {Array} timestamps
 * @param {Array} gsr
 * @param {Array} hr
 * @param {Chart} gsrChart
 * @param {Chart} hrChart
 */
function updateHeartRateCharts(timestamps, gsr, hr, gsrChart, hrChart) {
    const sliding = state.slidingWindow.find(sw => sw.type === 'heartRate');
    if (!sliding) return;

    const windowSize = 10;
    const totalDataPoints = gsr.length;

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
    const windowLabels = timestamps.slice(start, end);
    const windowGsr = gsr.slice(start, end);
    const windowHr = hr.slice(start, end);

    // Update GSR Chart
    gsrChart.data.labels = windowLabels;
    gsrChart.data.datasets[0].data = windowGsr;
    gsrChart.update();

    // Update Heart Rate Chart
    hrChart.data.labels = windowLabels;
    hrChart.data.datasets[0].data = windowHr;
    hrChart.update();
}

/**
 * Plots Accelerometer data using Chart.js with a sliding window of size 10.
 * @param {Array} data - Array of data objects with X, Y, Z.
 */
export function plotAccelerometerData(data) {
    if (!Array.isArray(data) || data.length === 0) {
        showAlert('No Accelerometer data to display.');
        return;
    }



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

// Create the chart wrapper (if it doesn't exist already)
    const chartContainer = document.getElementById('chartContainer');
    let accelChartWrapper = chartContainer.querySelector('.chart-wrapper');
    if (!accelChartWrapper) {
        accelChartWrapper = createElement('div', { className: 'chart-wrapper' });
        chartContainer.appendChild(accelChartWrapper);
    }


    const sensorVideo = document.createElement('video'); // Create the video element dynamically
    sensorVideo.id = 'sensorVideo'; // set ID for the video
    sensorVideo.src = 'assets/acc_instructions.mp4';
    sensorVideo.loop = true;
    sensorVideo.muted = true;
    sensorVideo.autoplay = true;
    sensorVideo.controls = true; // Optional: add controls
    sensorVideo.style.width = '100%';
    sensorVideo.style.maxHeight = '200px';
    sensorVideo.style.marginTop = '20px';

    accelChartWrapper.appendChild(sensorVideo); // Add video to the chart wrapper under the correct wrapper
    sensorVideo.play();

    // Create canvas element
    const accelCanvas = createElement('canvas', {id: 'accelerometerChart'}); // give an id
    accelChartWrapper.appendChild(accelCanvas);

    // Append titles and chart
    chartContainer.appendChild(createElement('h2', {}, 'Accelerometer Data'));
    chartContainer.appendChild(accelChartWrapper);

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
                zoom: {
                    zoom: {
                        wheel: { enabled: true },
                        pinch: { enabled: true },
                        mode: 'xy',
                    },
                    pan: {
                        enabled: true,
                        mode: 'xy',
                    },
                    onZoom: () => {
                        toggleVisibility(document.getElementById('resetZoomBtn'), true);
                    }
                }
            }
        }
    });

    // Store chart instance in state
    state.charts.push(accelChart);

    // Initialize sliding window state
    state.slidingWindow.push({
        type: 'accelerometer',
        currentIndex: 0,
        intervalId: setInterval(() => {
            updateAccelerometerCharts(timestamps, x, y, z, accelChart);
        }, 1000) // Update every second
    });
}

/**
 * Updates the Accelerometer charts based on the sliding window.
 * @param {Array} timestamps
 * @param {Array} x
 * @param {Array} y
 * @param {Array} z
 * @param {Chart} accelChart
 */
function updateAccelerometerCharts(timestamps, x, y, z, accelChart) {
    const sliding = state.slidingWindow.find(sw => sw.type === 'accelerometer');
    if (!sliding) return;

    const windowSize = 10;
    const totalDataPoints = x.length;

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
    const windowLabels = timestamps.slice(start, end);
    const windowX = x.slice(start, end);
    const windowY = y.slice(start, end);
    const windowZ = z.slice(start, end);

    // Update Accelerometer Chart
    accelChart.data.labels = windowLabels;
    accelChart.data.datasets[0].data = windowX;
    accelChart.data.datasets[1].data = windowY;
    accelChart.data.datasets[2].data = windowZ;
    accelChart.update();
}