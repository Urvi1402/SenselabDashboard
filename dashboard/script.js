let charts = [];
let csvData;
let currentIndex = 0;
const initialDataPoints = 10; // Number of data points to display at a time
const movingAverageWindowSize = 5; // Window size for moving average
let plottingInterval; // Declare plottingInterval

document.addEventListener('DOMContentLoaded', () => {
  let projectCount = 0;  // Initialize project count to track project numbers
  let projectToDelete = null;  // Variable to store the project to delete
  let projectNames = {};  // Object to store project names
  let projects = [];  // Array to store all project details (name, mode, sensors, etc.)

  const createProjectBtn = document.getElementById('createProjectBtn');
  const modal = document.getElementById('myModal');  // Modal for delete confirmation
  const closeModalBtn = document.querySelector('.modal .close');
  const confirmDeleteBtn = document.getElementById('confirmDeleteProject');
  const cancelDeleteBtn = document.getElementById('cancelDeleteProject');
  const sidebar = document.getElementById('sidebar');
  const sensorOptions = document.querySelectorAll('input[name="sensor"]');
  const backToDashboardBtn = document.getElementById('backToDashboard');
  const heartRateCSVContainer = document.getElementById('heartRateCSVContainer');
  const accelerometerCSVContainer = document.getElementById('accelerometerCSVContainer');
  let heartRateCSVFile = null;
  let accelerometerCSVFile = null;
  let selectedMode = null;
  let selectedSensors = [];

  // Initially hide sidebar and disable sensor options
  sidebar.classList.add('hidden');
  sensorOptions.forEach(option => option.disabled = true);
  backToDashboardBtn.classList.add('hidden');

  // Handle showing the sidebar when the "Create New Project" button is clicked
  createProjectBtn.addEventListener('click', function () {
    sidebar.classList.remove('hidden');
    createProjectBtn.classList.add('hidden');
  });

  // Enable sensors and toggle CSV inputs based on mode and sensor selection
  const modeSelectors = document.querySelectorAll('input[name="mode"]');
  modeSelectors.forEach(mode => {
    mode.addEventListener('change', function () {
      selectedMode = this.value;
      if (selectedMode === 'Offline') {
        heartRateCSVContainer.classList.add('hidden');
        accelerometerCSVContainer.classList.add('hidden'); // Hide CSV input containers initially
      }
      sensorOptions.forEach(option => option.disabled = false);  // Enable sensors once mode is selected
    });
  });

  // Toggle CSV input fields based on selected sensors
  sensorOptions.forEach(sensor => {
    sensor.addEventListener('change', function () {
      if (document.getElementById('heartRate').checked) {
        heartRateCSVContainer.classList.remove('hidden');  // Show Heart Rate CSV input
      } else {
        heartRateCSVContainer.classList.add('hidden');  // Hide Heart Rate CSV input
        heartRateCSVFile = null;  // Reset Heart Rate CSV file if deselected
      }

      if (document.getElementById('accelerometer').checked) {
        accelerometerCSVContainer.classList.remove('hidden');  // Show Accelerometer CSV input
      } else {
        accelerometerCSVContainer.classList.add('hidden');  // Hide Accelerometer CSV input
        accelerometerCSVFile = null;  // Reset Accelerometer CSV file if deselected
      }
    });
  });

  // Store selected CSV files for each sensor
  document.getElementById('heartRateCSVFileInput').addEventListener('change', function (event) {
    heartRateCSVFile = event.target.files[0];
  });

  document.getElementById('accelerometerCSVFileInput').addEventListener('change', function (event) {
    accelerometerCSVFile = event.target.files[0];
  });

  // When 'Done' button is clicked
  document.getElementById('doneBtn').addEventListener('click', function () {
    selectedSensors = [];
    if (document.getElementById('heartRate').checked) selectedSensors.push('Heart Rate');
    if (document.getElementById('accelerometer').checked) selectedSensors.push('Accelerometer');

    // Validate if CSV files are provided for selected sensors in Offline mode
    if (selectedMode === 'Offline') {
      if (selectedSensors.includes('Heart Rate') && !heartRateCSVFile) {
        alert('Please select a CSV file for Heart Rate.');
        return;
      }
      if (selectedSensors.includes('Accelerometer') && !accelerometerCSVFile) {
        alert('Please select a CSV file for Accelerometer.');
        return;
      }
    }

    // Validate mode and sensor selection
    if (!selectedMode || selectedSensors.length === 0) {
      alert('Please select a mode and at least one sensor.');
      return;
    }

    // Create new project tile
    projectCount++;
    const projectName = `Project ${projectCount}`;
    projectNames[projectCount] = projectName;

    projects.push({
      id: projectCount,
      name: projectName,
      mode: selectedMode,
      sensors: selectedSensors,
      csvFiles: {
        heartRateCSVFile: selectedMode === 'Offline' && selectedSensors.includes('Heart Rate') ? heartRateCSVFile : null,
        accelerometerCSVFile: selectedMode === 'Offline' && selectedSensors.includes('Accelerometer') ? accelerometerCSVFile : null
      }
    });

    createProjectTile(selectedMode, selectedSensors, projects[projects.length - 1].csvFiles, projectCount);

    // Hide sidebar and reset selections
    sidebar.classList.add('hidden');
    createProjectBtn.classList.remove('hidden');
    selectedMode = null;
    selectedSensors = [];
    sensorOptions.forEach(option => option.disabled = true);
  });

  // Function to create a project tile
  function createProjectTile(mode, sensors, csvFiles, projectNumber) {
    const dashboard = document.getElementById('dashboard');
    const projectDiv = document.createElement('div');
    projectDiv.classList.add('widget');
    projectDiv.dataset.projectId = projectNumber; // Assign project ID for deletion

    projectDiv.innerHTML = `
      <img src="second.png" alt="Project ${projectNumber}">
      <h3>${projectNames[projectNumber]}</h3>
      <p>Sensors: ${sensors.join(', ')}</p>
      <div class="widget-menu">
        <i class="fas fa-ellipsis-v"></i>
        <div class="widget-options hidden">
          <div class="widget-option" data-option="view">View</div>
          <div class="widget-option" data-option="rename">Rename</div>
          <div class="widget-option" data-option="delete">Delete</div>
        </div>
      </div>
    `;

    // Toggle widget options visibility
    const widgetMenuIcon = projectDiv.querySelector('.widget-menu i');
    widgetMenuIcon.addEventListener('click', function (event) {
      event.stopPropagation(); // Prevent event bubbling
      const widgetOptions = projectDiv.querySelector('.widget-options');
      widgetOptions.classList.toggle('show');
    });

    // Handle "View" option
    projectDiv.querySelector('[data-option="view"]').addEventListener('click', function () {
      if (sensors.length === 1) {
        // If only one sensor is selected, plot directly
        redirectToGraph(sensors[0], mode, csvFiles);
      } else {
        // If multiple sensors, display individual sensor tiles
        displaySensorTiles(sensors, mode, csvFiles);
        backToDashboardBtn.classList.remove('hidden');  // Show "Back to Dashboard" button
      }
    });

    // Handle "Rename" option
    projectDiv.querySelector('[data-option="rename"]').addEventListener('click', function () {
      renameProject(projectDiv, projectNumber);
    });

    // Handle "Delete" option with modal confirmation
    projectDiv.querySelector('[data-option="delete"]').addEventListener('click', function () {
      projectToDelete = projectDiv;  // Store reference to the project to delete
      modal.style.display = 'block';  // Show the modal for delete confirmation
    });

    // Append the new project tile to the dashboard
    dashboard.appendChild(projectDiv);
  }

  // Function to display sensor tiles
  function displaySensorTiles(sensors, mode, csvFiles) {
    const dashboard = document.getElementById('dashboard');
    dashboard.innerHTML = '';  // Clear the current dashboard content

    sensors.forEach(sensor => {
      const sensorDiv = document.createElement('div');
      sensorDiv.classList.add('widget');
      sensorDiv.innerHTML = `
        <img src="second.png" alt="${sensor}">
        <h3>${sensor}</h3>
      `;

      sensorDiv.addEventListener('click', function () {
        redirectToGraph(sensor, mode, csvFiles);
      });

      dashboard.appendChild(sensorDiv);
    });
  }

  // Function to redirect to correct graph based on sensor and mode
  function redirectToGraph(sensor, mode, csvFiles) {
    if (mode === 'Real Time') {
      if (sensor === 'Heart Rate') {
        window.location.href = 'http://192.168.193.21/';  // Example heart rate real-time URL
      } else if (sensor === 'Accelerometer') {
        window.location.href = 'http://192.168.193.20/';  // Example accelerometer real-time URL
      }
    } else if (mode === 'Offline') {
      // Show chartContainer and hide dashboard
      document.getElementById('dashboard').classList.add('hidden');
      document.getElementById('chartContainer').classList.remove('hidden');
      document.getElementById('backToDashboard').classList.remove('hidden');

      // Plot the CSV data
      if (sensor === 'Heart Rate' && csvFiles.heartRateCSVFile) {
        plotCSVData('Heart Rate', csvFiles.heartRateCSVFile);
      } else if (sensor === 'Accelerometer' && csvFiles.accelerometerCSVFile) {
        plotCSVData('Accelerometer', csvFiles.accelerometerCSVFile);
      } else {
        alert('No CSV file provided for this sensor!');
      }
    }
  }

  // Function to plot sensor data from a selected CSV file
  function plotCSVData(sensor, csvFile) {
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
        chartTypes = ['GSR', 'HR'];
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
        // Determine sensor type based on the presence of columns
        if (file.name.toLowerCase().includes('heart')) {
          csvData = parseCSV(event.target.result, 'Heart Rate');
        } else if (file.name.toLowerCase().includes('acc')) {
          csvData = parseCSV(event.target.result, 'Accelerometer');
        } else {
          alert('Unable to determine sensor type from file name. Please ensure the file name includes "heart" or "acc".');
          csvData = [];
          resolve();
          return;
        }
        resolve();
      };
      reader.onerror = function (error) {
        reject(error);
      };
      reader.readAsText(file);
    });
  }

  // Function to parse CSV data
  function parseCSV(csvString, sensor) {
    const lines = csvString.trim().split('\n');
    const parsedData = [];

    for (let i = 1; i < lines.length; i++) { // Start from 1 to skip headers
      const values = lines[i].split(',');

      // Validate based on sensor type
      if (sensor === 'Accelerometer') {
        if (values.length < 5) {
          console.warn(`Skipping line ${i}: Not enough columns for Accelerometer`);
          continue;
        }
        parsedData.push({
          timestamp: values[1].trim(),
          X: parseFloat(values[2].trim()),
          Y: parseFloat(values[3].trim()),
          Z: parseFloat(values[4].trim())
        });
      } else if (sensor === 'Heart Rate') {
        if (values.length < 5) {
          console.warn(`Skipping line ${i}: Not enough columns for Heart Rate`);
          continue;
        }
        parsedData.push({
          timestamp: values[0].trim(),
          GSR: parseFloat(values[1].trim()),
          HR: parseFloat(values[2].trim()),
          actual_time: values[4].trim()
        });
      } else {
        console.error(`Unknown sensor type: ${sensor}`);
        return [];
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
        return entry.actual_time ? formatTime(entry.actual_time.split(' ')[1].split('.')[0]) : 'N/A';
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

  // Helper function to format time (e.g., from "14:31:29" to "14:31")
  function formatTime(timeStr) {
    return timeStr.slice(0, 5); // Extract "HH:MM"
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
          x: {
            display: true,
            title: { display: true, text: 'Time' }
          },
          y: {
            display: true,
            title: { display: true, text: label }
          }
        },
        plugins: {
          legend: { display: true, position: 'top' }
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
      const time = sensor === 'Heart Rate'
          ? (entry.actual_time ? formatTime(entry.actual_time.split(' ')[1].split('.')[0]) : 'N/A')
          : (entry.timestamp ? entry.timestamp.split(' ')[1] : 'N/A');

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
          const movingAverage = calculateMovingAverage([...currentData, value], movingAverageWindowSize).slice(-1)[0];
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

  // Function to rename a project
  function renameProject(projectDiv, projectNumber) {
    const newName = prompt('Enter the new project name:', projectNames[projectNumber] || `Project ${projectNumber}`);
    if (newName && newName.trim() !== '') {
      projectNames[projectNumber] = newName;  // Store the new name
      projectDiv.querySelector('h3').textContent = newName;  // Update the project tile title
    }
  }

  // Modal functionality
  closeModalBtn.addEventListener('click', function () {
    modal.style.display = 'none';
  });

  cancelDeleteBtn.addEventListener('click', function () {
    modal.style.display = 'none';
  });

  confirmDeleteBtn.addEventListener('click', function () {
    if (projectToDelete) {
      // Find the project in the projects array and remove it
      const projectId = parseInt(projectToDelete.dataset.projectId, 10);
      projects = projects.filter(project => project.id !== projectId);

      // Remove the project tile from the DOM
      projectToDelete.remove();

      // Reset the variable
      projectToDelete = null;
    }

    // Hide the modal
    modal.style.display = 'none';

    // Refresh the dashboard to update the displayed projects
    showDashboard();
  });

  // Handle Back to Dashboard button click
  backToDashboardBtn.addEventListener('click', function () {
    showDashboard();  // Return to the main dashboard when clicked
  });

  // Function to return to the dashboard view
  function showDashboard() {
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('chartContainer').classList.add('hidden');
    document.getElementById('backToDashboard').classList.add('hidden');
    document.getElementById('chartContainer').innerHTML = '';  // Clear previous charts
    charts = [];  // Reset charts array
    currentIndex = 0;  // Reset data index
    clearInterval(plottingInterval); // Ensure the interval is cleared
  }
});
