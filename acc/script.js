//
// let charts = [];
// let csvData;
// let currentIndex = 0;
// const initialDataPoints = 10;
// const movingAverageWindowSize = 5;
//
// document.addEventListener('DOMContentLoaded', function () {
//     fetchCsvData('acc_data.csv');
//     window.addEventListener('resize', resizeCharts);
// });
//
// async function fetchCsvData(url) {
//     try {
//         const response = await fetch(url);
//         const csvString = await response.text();
//         csvData = parseCSV(csvString);
//         initializeCharts();
//         startPlotting();
//     } catch (error) {
//         console.error('Error fetching CSV data:', error);
//     }
// }
// function parseCSV(csvData) {
//     const lines = csvData.split('\n');
//     const data = [];
//
//     for (let i = 1; i < lines.length; i++) {
//         const values = lines[i].split(',');
//         if (values.length < 5) continue; // Ensure there are enough values
//         const obj = {
//             timestamp: values[1],
//             X: parseFloat(values[2]),
//             Y: parseFloat(values[3]),
//             Z: parseFloat(values[4])
//         };
//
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
// // Initialize the charts
// function initializeCharts() {
//     const chartContainer = document.getElementById('chartContainer');
//     chartContainer.innerHTML = '';
//
//     const chartTypes = ['X', 'Y', 'Z'];
//
//     const initialData = csvData.slice(0, initialDataPoints);
//     const initialLabels = initialData.map(entry => entry.timestamp.split(' ')[1]);
//
//     chartTypes.forEach(type => {
//         const chartWrapper = document.createElement('div');
//         chartWrapper.className = 'chart-wrapper';
//         const canvas = document.createElement('canvas');
//         chartWrapper.appendChild(canvas);
//         chartContainer.appendChild(chartWrapper);
//
//         const ctx = canvas.getContext('2d');
//         const initialValues = initialData.map(entry => entry[type]);
//         const movingAverageData = calculateMovingAverage(initialValues, movingAverageWindowSize);
//
//         charts.push(createChart(ctx, type, initialLabels, initialValues, movingAverageData));
//     });
//
//     resizeCharts();
//     console.log('Charts initialized:', charts.length);
// }
//
// // // Create a new canvas element and add it to the container
// // function createCanvas(container, label) {
// //     const canvas = document.createElement('canvas');
// //     canvas.id = label.toLowerCase() + 'Chart';
// //     container.appendChild(canvas);
// //     return canvas.getContext('2d');
// // }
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
// function resizeCharts() {
//     charts.forEach(chart => {
//         chart.resize();
//     });
// }
//
// // Start plotting the data every 1 second
// function startPlotting() {
//     setInterval(plotData, 1000);
// }
//
// function plotData() {
//     if (currentIndex < csvData.length) {
//         const entry = csvData[currentIndex];
//         const timestamp = entry.timestamp;
//         const xValue = entry.X;
//         const yValue = entry.Y;
//         const zValue = entry.Z;
//
//         if (isNaN(xValue) || isNaN(yValue) || isNaN(zValue)) {
//             console.error('Invalid data point at index', currentIndex, ':', entry);
//             currentIndex++;
//             return;
//         }
//
//         console.log(`Data point ${currentIndex}:`, { xValue, yValue, zValue });
//
//         const time = timestamp.split(' ')[1];
//
//         // Update chart data with moving average
//         updateChartData(charts[0], time, xValue, calculateMovingAverage([...charts[0].data.datasets[0].data, xValue], movingAverageWindowSize).slice(-1)[0]);
//         updateChartData(charts[1], time, yValue, calculateMovingAverage([...charts[1].data.datasets[0].data, yValue], movingAverageWindowSize).slice(-1)[0]);
//         updateChartData(charts[2], time, zValue, calculateMovingAverage([...charts[2].data.datasets[0].data, zValue], movingAverageWindowSize).slice(-1)[0]);
//
//         currentIndex++;
//     } else {
//         console.log('No more data to plot.');
//     }
//
//     console.log('Plotting data point:', currentIndex);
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
//
//     console.log(`Updated ${chart.canvas.id}:`, value, movingAverageValue);
// }


let charts = [];
let csvData;
let currentIndex = 0;
const initialDataPoints = 10; // Number of data points to display at a time
const movingAverageWindowSize = 5; // Window size for moving average

document.addEventListener('DOMContentLoaded', function () {
    fetchCsvData('acc_data.csv'); // Update this line to point to your CSV file
});

async function fetchCsvData(url) {
    try {
        const response = await fetch(url);
        const csvString = await response.text();
        csvData = parseCSV(csvString);
        initializeCharts();
        startPlotting(); // Call startPlotting here
    } catch (error) {
        console.error('Error fetching CSV data:', error);
    }
}

function parseCSV(csvData) {
    const lines = csvData.split('\n');
    const data = [];

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length < 5) continue; // Ensure there are enough values
        const obj = {
            timestamp: values[1],
            X: parseFloat(values[2]),
            Y: parseFloat(values[3]),
            Z: parseFloat(values[4])
        };

        data.push(obj);
    }

    console.log('Parsed CSV data:', data);
    return data;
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

// Initialize the charts
function initializeCharts() {
    const chartContainer = document.getElementById('chartContainer');
    chartContainer.innerHTML = '';

    const chartTypes = ['X', 'Y', 'Z'];

    const initialData = csvData.slice(0, initialDataPoints);
    const initialLabels = initialData.map(entry => entry.timestamp.split(' ')[1]);

    chartTypes.forEach(type => {
        const chartWrapper = document.createElement('div');
        chartWrapper.className = 'chart-wrapper';
        const canvas = document.createElement('canvas');
        chartWrapper.appendChild(canvas);
        chartContainer.appendChild(chartWrapper);

        const ctx = canvas.getContext('2d');
        const initialValues = initialData.map(entry => entry[type]);
        const movingAverageData = calculateMovingAverage(initialValues, movingAverageWindowSize);

        charts.push(createChart(ctx, type, initialLabels, initialValues, movingAverageData));
    });

    // Remove the resizeCharts call from here
}

// Create a new canvas element and add it to the container
// function createCanvas(container, label) {
//     const canvas = document.createElement('canvas');
//     canvas.id = label.toLowerCase() + 'Chart';
//     container.appendChild(canvas);
//     return canvas.getContext('2d');
// }

// Create a new chart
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

// Start plotting the data every 1 second
function startPlotting() {
    setInterval(plotData, 1000);
}

function plotData() {
    if (currentIndex < csvData.length) {
        const entry = csvData[currentIndex];
        const timestamp = entry.timestamp;
        const time = timestamp.split(' ')[1];

        ['X', 'Y', 'Z'].forEach((type, index) => {
            const value = entry[type];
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
        // clearInterval(plottingInterval);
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


