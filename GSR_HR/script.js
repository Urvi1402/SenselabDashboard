let charts = [];
let csvData;
let currentIndex = 0;
const initialDataPoints = 10; // Number of data points to display at a time
const movingAverageWindowSize = 5; // Window size for moving average
let plottingInterval;

// Handle CSV File Upload
document.getElementById('uploadCSV').addEventListener('change', function(event) {
    const file = event.target.files[0];
    if (file) {
        plotCSVData('Heart Rate', file);  // Pass the uploaded file to plotCSVData function
        document.getElementById('chartContainer').classList.remove('hidden'); // Show chart container
        document.getElementById('backToDashboard').classList.remove('hidden'); // Show back button
    }
});

// In Heart Rate page's script.js
document.getElementById('backToDashboard').addEventListener('click', function() {
    document.getElementById('chartContainer').classList.add('hidden');
    document.getElementById('backToDashboard').classList.add('hidden');
    charts.forEach(chart => chart.destroy());
    charts = [];
    currentIndex = 0;
    document.getElementById('chartContainer').innerHTML = '';
    clearInterval(plottingInterval);
});

// Function to plot sensor data
function plotCSVData(sensor, csvFile) {
    console.log("IN HR PLOT");
    console.log(`Plotting data for sensor: ${sensor}`);

    // Reset previous charts and data
    charts.forEach(chart => chart.destroy());
    charts = [];
    currentIndex = 0;
    document.getElementById('chartContainer').innerHTML = '';

    readCsvFile(csvFile).then(() => {
        let chartTypes = [];

        // Determine chart types based on sensor
        if (sensor === 'Accelerometer') {
            chartTypes = ['X', 'Y', 'Z'];
        } else if (sensor === 'Heart Rate') {
            chartTypes = ['GSR', 'HR']; // Include both GSR and HR
        } else {
            console.error('Unknown sensor type:', sensor);
            return;
        }

        // Initialize charts for the selected sensor
        initializeCharts(chartTypes, sensor);

        // Start plotting the data for the selected sensor
        startPlotting(chartTypes, sensor);

    }).catch(error => {
        console.error('Error reading CSV data:', error);
    });
}

// Function to read the CSV file selected by the user
function readCsvFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = function (event) {
            const csvString = event.target.result;
            console.log('Raw CSV content:\n', csvString); // Log raw content
            csvData = parseCSV(csvString, 'Heart Rate');
            resolve();
        };
        reader.onerror = function (error) {
            reject(error);
        };
        reader.readAsText(file);
    });
}

// Function to parse CSV data (updated for comma-separated values)
function parseCSV(csvString, sensor) {
    const lines = csvString.trim().split('\n');
    console.log(`Total lines in CSV: ${lines.length}`);
    const parsedData = [];

    for (let i = 1; i < lines.length; i++) { // Start from 1 to skip headers
        const line = lines[i].trim();
        if (line === '') {
            console.log(`Skipping empty line ${i}`);
            continue; // Skip empty lines
        }
        const values = line.split(','); // Split by comma
        console.log(`Line ${i} values:`, values);

        if (sensor === 'Accelerometer') {
            if (values.length < 5) {
                console.log(`Skipping line ${i}: Not enough columns for Accelerometer`);
                continue; // Ensure enough columns
            }
            parsedData.push({
                timestamp: values[1].trim(),
                X: parseFloat(values[2].trim()),
                Y: parseFloat(values[3].trim()),
                Z: parseFloat(values[4].trim())
            });
        } else if (sensor === 'Heart Rate') {
            if (values.length < 5) { // Ensure at least 5 columns based on your CSV
                console.log(`Skipping line ${i}: Not enough columns for Heart Rate`);
                continue; // Ensure enough columns
            }
            const timestamp = values[0].trim();
            const gsr = parseFloat(values[1].trim());
            const hr = parseFloat(values[2].trim());
            const actual_time = values[4].trim(); // Extract Actual_Time

            if (isNaN(gsr) || isNaN(hr)) {
                console.log(`Skipping line ${i}: Invalid GSR or HR values`);
                continue; // Skip if GSR or HR is not a number
            }

            parsedData.push({
                timestamp: timestamp,
                GSR: gsr,
                HR: hr,
                actual_time: actual_time // Include Actual_Time for labels
            });
        }
    }

    console.log('Parsed CSV data:', parsedData);
    return parsedData;
}

// Function to calculate the moving average
function calculateMovingAverage(data, windowSize) {
    let result = [];
    for (let i = 0; i < data.length; i++) {
        if (i < windowSize - 1) {
            result.push(null); // Not enough data points for the moving average
            continue;
        }
        let sum = 0;
        for (let j = 0; j < windowSize; j++) {
            sum += data[i - j];
        }
        result.push(sum / windowSize);
    }
    return result;
}

// Function to initialize the charts
function initializeCharts(chartTypes, sensor) {
    const chartContainer = document.getElementById('chartContainer');
    chartContainer.innerHTML = '';  // Clear existing charts

    const initialData = csvData.slice(0, initialDataPoints);
    const initialLabels = initialData.map(entry => {
        // Use 'Actual_Time' for labels if available
        return entry.actual_time ? entry.actual_time.split(' ')[1].split('.')[0] : entry.timestamp;
    });

    chartTypes.forEach(type => {
        console.log(`Initializing chart for ${type}`);

        const chartWrapper = document.createElement('div');
        chartWrapper.className = 'chart-wrapper';
        const canvas = document.createElement('canvas');
        chartWrapper.appendChild(canvas);
        chartContainer.appendChild(chartWrapper);

        const ctx = canvas.getContext('2d');
        let initialValues = [];
        let movingAverageData = [];

        if (sensor === 'Accelerometer') {
            initialValues = initialData.map(entry => entry[type]);
            movingAverageData = calculateMovingAverage(initialValues, movingAverageWindowSize);
        } else if (sensor === 'Heart Rate') {
            initialValues = initialData.map(entry => entry[type]);
            movingAverageData = calculateMovingAverage(initialValues, movingAverageWindowSize);
        }

        charts.push(createChart(ctx, type, initialLabels, initialValues, movingAverageData));
    });
}

// Function to create a new chart
function createChart(ctx, label, labels, data, movingAverageData) {
    console.log(`Creating chart for: ${label}`);

    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: label,
                data: data,
                borderColor: 'rgba(75, 192, 192, 1)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                borderWidth: 2, // Increased border width for better visibility
                pointRadius: 3, // Increased point size
                pointHoverRadius: 6 // Larger hover size
            },
                {
                    label: `${label} Moving Average`,
                    data: movingAverageData,
                    borderColor: 'rgba(255, 165, 0, 1)',
                    backgroundColor: 'rgba(255, 165, 0, 0.2)',
                    borderWidth: 2,
                    pointRadius: 3,
                    pointHoverRadius: 6
                }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false, // Allows the chart to fill its container
            scales: {
                x: {
                    display: true,
                    title: {
                        display: true,
                        text: 'Time',
                        font: { size: 16 }
                    },
                    ticks: { font: { size: 14 } }
                },
                y: {
                    display: true,
                    title: {
                        display: true,
                        text: label,
                        font: { size: 16 }
                    },
                    ticks: { font: { size: 14 } }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: { font: { size: 14 } }
                }
            },
            interaction: {
                mode: 'index',
                intersect: false,
            },
            tooltips: {
                enabled: true,
                mode: 'nearest',
                intersect: false
            }
        }
    });
}

// Start plotting the data every 1 second
function startPlotting(chartTypes, sensor) {
    plottingInterval = setInterval(() => plotData(chartTypes, sensor), 1000);
}

// Function to plot data
function plotData(chartTypes, sensor) {
    if (currentIndex < csvData.length) {
        const entry = csvData[currentIndex];
        const timestamp = entry.timestamp;
        const time = entry.actual_time ? entry.actual_time.split(' ')[1].split('.')[0] : entry.timestamp;

        chartTypes.forEach((type, index) => {
            let value;
            if (sensor === 'Accelerometer') {
                value = entry[type];
            } else if (sensor === 'Heart Rate') {
                value = entry[type];
            }

            if (isNaN(value)) {
                console.error(`Invalid ${type} value at index ${currentIndex}:`, entry);
            } else {
                const currentData = charts[index].data.datasets[0].data;
                const movingAverageData = calculateMovingAverage([...currentData, value], movingAverageWindowSize).slice(-1)[0];
                updateChartData(charts[index], time, value, movingAverageData);
            }
        });

        console.log(`Data point ${currentIndex}:`, entry);
        currentIndex++;
    } else {
        console.log('No more data to plot.');
        clearInterval(plottingInterval);
    }
}

// Function to update chart data
function updateChartData(chart, label, value, movingAverageValue) {
    if (chart.data.labels.length >= initialDataPoints) {
        chart.data.labels.shift();
        chart.data.datasets[0].data.shift();
        chart.data.datasets[1].data.shift();
    }
    chart.data.labels.push(label);
    chart.data.datasets[0].data.push(value);
    chart.data.datasets[1].data.push(movingAverageValue);
    chart.update();

    console.log(`${chart.canvas.id} data:`, chart.data.datasets[0].data);
}


// let charts = [];
// let csvData;
// let currentIndex = 0;
// const initialDataPoints = 10; // Number of data points to display at a time
// const movingAverageWindowSize = 5; // Window size for moving average
//
// // Generalized function to fetch and plot sensor data
// function plotSensorData(csvPath, chartTypes) {
//     fetchCsvData(csvPath).then(() => {
//         initializeCharts(chartTypes);
//         startPlotting(chartTypes);
//     }).catch(error => {
//         console.error('Error fetching CSV data:', error);
//     });
// }
//
// async function fetchCsvData(url) {
//     try {
//         const response = await fetch(url);
//         const csvString = await response.text();
//         csvData = parseCSV(csvString);
//     } catch (error) {
//         console.error('Error fetching CSV data:', error);
//     }
// }
//
// // Corrected CSV parsing for Heart Rate data
// function parseCSV(csvData) {
//     const lines = csvData.split('\n');
//     const data = [];
//
//     for (let i = 1; i < lines.length; i++) {
//         const values = lines[i].split(',');
//         if (values.length < 3) continue;  // Ensure the row contains at least timestamp and HeartRate
//         const obj = {
//             timestamp: values[1],  // Assuming timestamp is in column 2
//             HeartRate: parseFloat(values[2])  // Assuming HeartRate is in column 3
//         };
//         data.push(obj);
//     }
//
//     console.log('Parsed CSV data:', data);
//     return data;
// }
//
// // Function to calculate the moving average
// function calculateMovingAverage(data, windowSize) {
//     let result = [];
//     for (let i = 0; i < data.length; i++) {
//         if (i < windowSize - 1) {
//             result.push(null); // Not enough data points for the moving average
//             continue;
//         }
//         let sum = 0;
//         for (let j = 0; j < windowSize; j++) {
//             sum += data[i - j];
//         }
//         result.push(sum / windowSize);
//     }
//     return result;
// }
//
// // Initialize the charts for Heart Rate
// function initializeCharts(chartTypes) {
//     const chartContainer = document.getElementById('chartContainer');
//     chartContainer.innerHTML = '';
//
//     const initialData = csvData.slice(0, initialDataPoints);
//     const initialLabels = initialData.map(entry => entry.timestamp.split(' ')[1]);  // Extract time for labels
//
//     chartTypes.forEach(type => {
//         const chartWrapper = document.createElement('div');
//         chartWrapper.className = 'chart-wrapper';
//         const canvas = document.createElement('canvas');
//         chartWrapper.appendChild(canvas);
//         chartContainer.appendChild(chartWrapper);
//
//         const ctx = canvas.getContext('2d');
//         const initialValues = initialData.map(entry => entry[type]);  // For HeartRate
//         const movingAverageData = calculateMovingAverage(initialValues, movingAverageWindowSize);
//
//         charts.push(createChart(ctx, type, initialLabels, initialValues, movingAverageData));
//     });
// }
//
// // Create a new chart
// function createChart(ctx, label, labels, data, movingAverageData) {
//     return new Chart(ctx, {
//         type: 'line',
//         data: {
//             labels: labels,
//             datasets: [{
//                 label: label,
//                 data: data,
//                 borderColor: 'rgba(75, 192, 192, 1)',
//                 backgroundColor: 'rgba(75, 192, 192, 0.2)',
//                 borderWidth: 1
//             },
//                 {
//                     label: `${label} Moving Average`,
//                     data: movingAverageData,
//                     borderColor: 'rgba(255, 165, 0, 1)',
//                     backgroundColor: 'rgba(255, 165, 0, 0.2)',
//                     borderWidth: 1
//                 }]
//         },
//         options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             scales: {
//                 x: { display: true, title: { display: true, text: 'Time' } },
//                 y: { display: true, title: { display: true, text: label } }
//             },
//             plugins: { legend: { display: true, position: 'top' } }
//         }
//     });
// }
//
// // Start plotting the data every 1 second
// function startPlotting(chartTypes) {
//     setInterval(() => plotData(chartTypes), 1000);
// }
//
// // Function to plot data points
// function plotData(chartTypes) {
//     if (currentIndex < csvData.length) {
//         const entry = csvData[currentIndex];
//         const timestamp = entry.timestamp;
//         const time = timestamp.split(' ')[1];
//
//         chartTypes.forEach((type, index) => {
//             const value = entry[type];
//             if (isNaN(value)) {
//                 console.error(`Invalid ${type} value at index ${currentIndex}:`, entry);
//             } else {
//                 const movingAverage = calculateMovingAverage([...charts[index].data.datasets[0].data, value], movingAverageWindowSize).slice(-1)[0];
//                 updateChartData(charts[index], time, value, movingAverage);
//             }
//         });
//
//         console.log(`Data point ${currentIndex}:`, entry);
//         currentIndex++;
//     } else {
//         console.log('No more data to plot.');
//     }
// }
//
// // Function to update chart data
// function updateChartData(chart, label, value, movingAverageValue) {
//     if (chart.data.labels.length >= initialDataPoints) {
//         chart.data.labels.shift();
//         chart.data.datasets[0].data.shift();
//         chart.data.datasets[1].data.shift();
//     }
//     chart.data.labels.push(label);
//     chart.data.datasets[0].data.push(value);
//     chart.data.datasets[1].data.push(movingAverageValue);
//     chart.update();
//
//     console.log(`${chart.canvas.id} data:`, chart.data.datasets[0].data);
// }
