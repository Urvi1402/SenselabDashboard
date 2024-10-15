

let charts = [];
let csvData;
let currentIndex = 0;
const initialDataPoints = 10; // Number of data points to display at a time
const movingAverageWindowSize = 5; // Window size for moving average
let plottingInterval;


function plotCSVData(sensor, csvFile) {
    console.log("IN ACC PLOT");
    console.log(`Plotting data for sensor: ${sensor}`);

    readCsvFile(csvFile).then(() => {
        let chartTypes = [];

        if (sensor === 'Accelerometer') {
            chartTypes = ['X', 'Y', 'Z'];
        } else if (sensor === 'Heart Rate') {
            chartTypes = ['HR'];
        } else {
            console.error('Unknown sensor type:', sensor);
            return;
        }

        initializeCharts(chartTypes, sensor);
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
            csvData = parseCSV(csvString);
            resolve();
        };
        reader.onerror = function (error) {
            reject(error);
        };
        reader.readAsText(file);
    });
}

function parseCSV(csvString, sensor) {
    const lines = csvString.trim().split('\n');
    const parsedData = [];

    for (let i = 1; i < lines.length; i++) { // Start from 1 to skip headers
        const values = lines[i].split(',');

        if (sensor === 'Accelerometer') {
            if (values.length < 5) continue; // Ensure enough columns
            parsedData.push({
                timestamp: values[1].trim(),
                X: parseFloat(values[2].trim()),
                Y: parseFloat(values[3].trim()),
                Z: parseFloat(values[4].trim())
            });
        } else if (sensor === 'Heart Rate') {
            if (values.length < 3) continue; // Ensure enough columns
            parsedData.push({
                timestamp: values[0].trim(),
                HR: parseFloat(values[2].trim())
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
        if (sensor === 'Accelerometer') {
            return entry.timestamp.split(' ')[1];
        } else if (sensor === 'Heart Rate') {
            return entry.timestamp.split(' ')[1];
        }
    });

    chartTypes.forEach(type => {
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
    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: label,
                data: data,
                borderColor: 'rgba(75, 192, 192, 1)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                borderWidth: 1
            },
                {
                    label: `${label} Moving Average`,
                    data: movingAverageData,
                    borderColor: 'rgba(255, 165, 0, 1)',
                    backgroundColor: 'rgba(255, 165, 0, 0.2)',
                    borderWidth: 1
                }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { display: true, title: { display: true, text: 'Time' } },
                y: { display: true, title: { display: true, text: label } }
            },
            plugins: { legend: { display: true, position: 'top' } }
        }
    });
}

// Updated function definition
function startPlotting(chartTypes, sensor) {
    plottingInterval = setInterval(() => plotData(chartTypes, sensor), 1000);
}

// Function to plot data
function plotData(chartTypes, sensor) {
    if (currentIndex < csvData.length) {
        const entry = csvData[currentIndex];
        const timestamp = entry.timestamp;
        const time = timestamp.split(' ')[1];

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
                const movingAverage = calculateMovingAverage([...charts[index].data.datasets[0].data, value], movingAverageWindowSize).slice(-1)[0];
                updateChartData(charts[index], time, value, movingAverage);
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
