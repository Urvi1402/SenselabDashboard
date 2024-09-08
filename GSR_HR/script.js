
let charts = [];
let csvData;
let currentIndex = 0;
const initialDataPoints = 10; // Number of data points to display at a time
const movingAverageWindowSize = 5; // Window size for moving average
let plottingInterval;

document.addEventListener('DOMContentLoaded', function () {
    fetchCsvData('user.csv');
});

async function fetchCsvData(url) {
    try {
        const response = await fetch(url);
        const csvString = await response.text();
        csvData = parseCSV(csvString);
        initializeCharts();
        startPlotting();
    } catch (error) {
        console.error('Error fetching CSV data:', error);
    }
}

function parseCSV(csvString) {
    const lines = csvString.trim().split('\n');
    const parsedData = [];
    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        const obj = {
            timestamp: values[0].trim(),
            gsr: parseFloat(values[1].trim()),
            hr: parseFloat(values[2].trim())
        };
        parsedData.push(obj);
    }
    console.log('Parsed CSV data:', parsedData);
    return parsedData;
}

function calculateMovingAverage(data, windowSize) {
    let result = [];
    for (let i = 0; i < data.length; i++) {
        if (i < windowSize - 1) {
            result.push(null);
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

function initializeCharts() {
    const chartContainer = document.getElementById('chartContainer');
    if (!chartContainer) {
        console.error('Chart container not found');
        return;
    }
    chartContainer.innerHTML = '';

    const chartTypes = ['HR', 'GSR'];
    const colors = {
        HR: { main: 'rgba(75, 192, 192, 1)', background: 'rgba(75, 192, 192, 0.2)' },
        GSR: { main: 'rgba(255, 99, 132, 1)', background: 'rgba(255, 99, 132, 0.2)' }
    };

    const initialData = csvData.slice(0, initialDataPoints);
    const initialLabels = initialData.map(entry => entry.timestamp);

    chartTypes.forEach(type => {
        const chartWrapper = document.createElement('div');
        chartWrapper.className = 'chart-wrapper';
        const canvas = document.createElement('canvas');
        canvas.id = `${type.toLowerCase()}Chart`; // Add an id to the canvas
        chartWrapper.appendChild(canvas);
        chartContainer.appendChild(chartWrapper);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            console.error(`Unable to get 2D context for ${type} chart`);
            return;
        }

        const initialValues = initialData.map(entry => entry[type.toLowerCase()]);
        const movingAverageData = calculateMovingAverage(initialValues, movingAverageWindowSize);

        charts.push(createChart(ctx, type, initialLabels, initialValues, movingAverageData, colors[type]));
    });
}

function createChart(ctx, label, labels, data, movingAverageData, colors) {
    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: label,
                data: data,
                borderColor: colors.main,
                backgroundColor: colors.background,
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

function startPlotting() {
    plottingInterval = setInterval(plotData, 1000);
}

function plotData() {
    if (currentIndex < csvData.length) {
        const entry = csvData[currentIndex];
        const timestamp = entry.timestamp;

        charts.forEach((chart, index) => {
            const type = ['hr', 'gsr'][index];
            const value = entry[type];
            if (isNaN(value)) {
                console.error(`Invalid ${type.toUpperCase()} value at index ${currentIndex}:`, entry);
            } else {
                const movingAverage = calculateMovingAverage([...chart.data.datasets[0].data, value], movingAverageWindowSize).slice(-1)[0];
                updateChartData(chart, timestamp, value, movingAverage);
            }
        });

        console.log(`Data point ${currentIndex}:`, entry);
        currentIndex++;
    } else {
        console.log('No more data to plot.');
        clearInterval(plottingInterval);
    }
}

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
