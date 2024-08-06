//
// const csvFileInput = document.getElementById('csvFileInput');
// const plotButton = document.getElementById('plotButton');
//
// let hrChart, gsrChart;
// let csvData;
// let currentIndex = 0;
// const maxDataPoints = 10; // Maximum number of data points to display at a time
// const movingAverageWindowSize = 5; // Window size for moving average
//
// document.addEventListener('DOMContentLoaded', function () {
//     fetchCsvData('user.csv');
// });
//
// async function fetchCsvData(url) {
//     try {
//         const response = await fetch(url);
//         const csvString = await response.text();
//         const data = parseCSV(csvString);
//         initializeCharts();
//         startPlotting(data);  // Pass parsed data to plotting function
//     } catch (error) {
//         console.error('Error fetching CSV data:', error);
//     }
// }
//
// function parseCSV(csvString) {
//     const lines = csvString.trim().split('\n');
//     const parsedData = [];
//     for (let i = 1; i < lines.length; i++) {
//         const values = lines[i].split(',');
//         const obj = {
//             timestamp: values[0].trim(),
//             gsr: parseFloat(values[1].trim()),
//             hr: parseFloat(values[2].trim())
//         };
//         parsedData.push(obj);
//     }
//     console.log('Parsed CSV data:', parsedData);
//     return parsedData;
// }
//
// let plottingInterval;
//
// function startPlotting(data) {
//     csvData = data;  // Assign data to global variable
//     plottingInterval = setInterval(plotData, 1000);
// }
//
// function plotData() {
//     if (currentIndex < csvData.length) {
//         const entry = csvData[currentIndex];
//         const timestamp = entry.timestamp;
//         const hrValue = entry.hr;
//         const gsrValue = entry.gsr;
//
//         if (isNaN(hrValue) || isNaN(gsrValue)) {
//             console.error('Invalid data point at index', currentIndex, ':', entry);
//             currentIndex++;
//             return;
//         }
//
//         console.log(`Plotting data point ${currentIndex}: HR=${hrValue}, GSR=${gsrValue}`);
//
//         // Update chart data with moving average
//         const hrMovingAverage = calculateMovingAverage([...hrChart.data.datasets[0].data, hrValue], movingAverageWindowSize).slice(-1)[0];
//         const gsrMovingAverage = calculateMovingAverage([...gsrChart.data.datasets[0].data, gsrValue], movingAverageWindowSize).slice(-1)[0];
//
//         updateChartData(hrChart, timestamp, hrValue, hrMovingAverage);
//         updateChartData(gsrChart, timestamp, gsrValue, gsrMovingAverage);
//
//         currentIndex++;
//     } else {
//         console.log('No more data to plot.');
//         clearInterval(plottingInterval);  // Clear interval using its ID
//     }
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
//     const hrCtx = document.getElementById('hrGraph').getContext('2d');
//     const gsrCtx = document.getElementById('gsrGraph').getContext('2d');
//
//     hrChart = new Chart(hrCtx, {
//         type: 'line',
//         data: {
//             labels: [],
//             datasets: [{
//                 label: 'Heart Rate',
//                 data: [],
//                 borderColor: 'rgba(75, 192, 192, 1)',
//                 backgroundColor: 'rgba(75, 192, 192, 0.2)',
//                 borderWidth: 1
//             },
//                 {
//                     label: 'HR Moving Average',
//                     data: [],
//                     borderColor: 'rgba(255, 165, 0, 1)',
//                     backgroundColor: 'rgba(255, 165, 0, 0.2)',
//                     borderWidth: 1
//                 }]
//         },
//         options: {
//             responsive: true,
//             scales: {
//                 x: {
//                     display: true,
//                     title: {
//                         display: true,
//                         text: 'Time'
//                     }
//                 },
//                 y: {
//                     display: true,
//                     title: {
//                         display: true,
//                         text: 'Heart Rate'
//                     }
//                 }
//             }
//         }
//     });
//
//     gsrChart = new Chart(gsrCtx, {
//         type: 'line',
//         data: {
//             labels: [],
//             datasets: [{
//                 label: 'GSR',
//                 data: [],
//                 borderColor: 'rgba(255, 99, 132, 1)',
//                 backgroundColor: 'rgba(255, 99, 132, 0.2)',
//                 borderWidth: 1
//             },
//                 {
//                     label: 'GSR Moving Average',
//                     data: [],
//                     borderColor: 'rgba(255, 165, 0, 1)',
//                     backgroundColor: 'rgba(255, 165, 0, 0.2)',
//                     borderWidth: 1
//                 }]
//         },
//         options: {
//             responsive: true,
//             scales: {
//                 x: {
//                     display: true,
//                     title: {
//                         display: true,
//                         text: 'Time'
//                     }
//                 },
//                 y: {
//                     display: true,
//                     title: {
//                         display: true,
//                         text: 'GSR'
//                     }
//                 }
//             }
//         }
//     });
// }
//
// function updateChartData(chart, label, value, movingAverageValue) {
//     if (chart.data.labels.length >= maxDataPoints) {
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
//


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


