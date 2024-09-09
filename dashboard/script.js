//original
// class Widget {
//   constructor(id, data, redirectPath = '') {
//     this.id = id;
//     this.data = data;
//     this.redirectPath = redirectPath;
//   }
//
//   render() {
//     const widgetElement = document.getElementById(this.id);
//     const imageHtml = this.data.image ? `<img src="${this.data.image}" alt="${this.data.title}">` : '';
//     widgetElement.innerHTML = `${imageHtml}<h3>${this.data.title}</h3>`;
//
//     if (this.redirectPath) {
//       widgetElement.style.cursor = 'pointer';
//       widgetElement.addEventListener('click', () => {
//         console.log(`Redirecting to ${this.redirectPath}`);
//         window.location.href = this.redirectPath;
//       });
//     }
//   }
// }
//
// const widgetData = [
//   {
//     id: 'project1',
//     data: {
//       title: 'Project 1',
//       image: 'first.png'
//     },
//     redirectPath: 'project1.html'
//   },
//   // Add more project data as needed
// ];
//
// widgetData.forEach(({ id, data, redirectPath }) => {
//   const widget = new Widget(id, data, redirectPath);
//   widget.render();
// });
//
//
// Ensure that the script runs after the DOM is fully loaded



//
//
// document.addEventListener('DOMContentLoaded', () => {
//
//   let projectCount = 0;  // Initialize project count to track project numbers
//
//   const createProjectBtn = document.getElementById('createProjectBtn');
//   const pageTitle = document.getElementById('pageTitle');  // Reference to the title element
//
//   // Hide sidebar initially with the hidden class
//   document.getElementById('sidebar').classList.add('hidden');
//
//   // Handle showing the sidebar when the "Create New Project" button is clicked
//   createProjectBtn.addEventListener('click', function () {
//     document.getElementById('sidebar').classList.remove('hidden');  // Show the sidebar
//     createProjectBtn.classList.add('hidden');  // Hide the create project button
//   });
//
//   // Handle Done button to hide the sidebar, show the create project button, and create a new project
//   document.getElementById('doneBtn').addEventListener('click', function () {
//     const selectedSensors = [];
//     if (document.getElementById('heartRate').checked) selectedSensors.push('Heart Rate');
//     if (document.getElementById('accelerometer').checked) selectedSensors.push('Accelerometer');
//
//     if (selectedSensors.length > 0) {
//       projectCount++;  // Increment project count each time a new project is created
//       createProjectTile(selectedSensors, projectCount);  // Pass project count to createProjectTile function
//     }
//
//     // Hide sidebar and show the create project button again (only on the dashboard)
//     document.getElementById('sidebar').classList.add('hidden');
//     createProjectBtn.classList.remove('hidden');
//   });
//
//   // Function to create new project tiles dynamically
//   function createProjectTile(sensors, projectNumber) {
//     const dashboard = document.getElementById('dashboard');
//
//     // Create a new project div
//     const projectDiv = document.createElement('div');
//     projectDiv.classList.add('widget');
//
//     // Set project details (using dynamic project number)
//     projectDiv.innerHTML = `
//       <img src="second.png" alt="Project ${projectNumber}">
//       <h3>Project ${projectNumber}</h3>  <!-- Display project number -->
//     `;
//
//     // Add click event to the project to display the sensor tiles
//     projectDiv.addEventListener('click', function () {
//       displaySensorTiles(sensors, projectNumber);  // Pass the project number to displaySensorTiles function
//     });
//
//     // Append the new project tile to the dashboard
//     dashboard.appendChild(projectDiv);
//   }
//
//   // Function to display sensor tiles when a project is clicked
//   function displaySensorTiles(sensors, projectNumber) {
//     const dashboard = document.getElementById('dashboard');
//     dashboard.innerHTML = '';  // Clear the current dashboard to display the sensor tiles
//
//     // Update the page title to reflect the selected project
//     pageTitle.textContent = `Project ${projectNumber}`;
//
//     sensors.forEach(sensor => {
//       const sensorDiv = document.createElement('div');
//       sensorDiv.classList.add('widget');
//
//       // Set the same image for both Heart Rate and Accelerometer
//       const imageSrc = 'second.png'; // Path to the second.png image
//
//       sensorDiv.innerHTML = `
//       <img src="${imageSrc}" alt="${sensor}">
//       <h3>${sensor}</h3>
//       <div class="widget-menu" data-widget-id="${sensor}">
//         <i class="fas fa-ellipsis-v"></i>
//         <div class="widget-options hidden"> <!-- Options start hidden -->
//           <div class="widget-option" data-option="realTime">Real Time</div>
//           <div class="widget-option" data-option="offline">Offline</div>
//         </div>
//       </div>
//     `;
//
//       // Append sensor div to the dashboard
//       dashboard.appendChild(sensorDiv);
//
//       // Attach event listener for the 3-dot icon to show/hide options
//       const widgetMenu = sensorDiv.querySelector('.widget-menu');  // Select the whole menu div
//       widgetMenu.addEventListener('click', function (event) {
//         event.stopPropagation();  // Prevent the click from bubbling up to the sensor div
//         const widgetOptions = this.querySelector('.widget-options');
//         widgetOptions.classList.toggle('show');  // Toggle the 'show' class instead of 'hidden'
//       });
//
//       // Attach functionality to each sensor (real-time and offline)
//       attachSensorHandlers(sensorDiv, sensor);
//     });
//   }
//
//   // Attach real-time and offline functionality to sensor widgets
//   function attachSensorHandlers(sensorDiv, sensor) {
//     const realTimeOption = sensorDiv.querySelector('[data-option="realTime"]');
//     const offlineOption = sensorDiv.querySelector('[data-option="offline"]');
//
//     // Real-time redirection (open in a new tab)
//     realTimeOption.addEventListener('click', function () {
//       if (sensor === 'Accelerometer') {
//         window.open('http://192.168.193.20/', '_blank');  // Open in a new tab
//       } else if (sensor === 'Heart Rate') {
//         window.open('http://192.168.193.21/', '_blank');  // Open in a new tab
//       }
//     });
//
//     // Offline graph plotting (open in a new tab)
//     offlineOption.addEventListener('click', function () {
//       if (sensor === 'Accelerometer') {
//         window.open('../acc/index.html', '_blank');  // Open accelerometer graph page
//       } else if (sensor === 'Heart Rate') {
//         window.open('../GSR_HR/index.html', '_blank');  // Open heart rate graph page
//       }
//     });
//   }
// });




// document.addEventListener('DOMContentLoaded', () => {
//
//   let projectCount = 0;  // Initialize project count to track project numbers
//
//   const createProjectBtn = document.getElementById('createProjectBtn');
//   const pageTitle = document.querySelector('header h1');  // Reference to the title element
//
//   // Hide sidebar initially with the hidden class
//   document.getElementById('sidebar').classList.add('hidden');
//
//   // Handle showing the sidebar when the "Create New Project" button is clicked
//   createProjectBtn.addEventListener('click', function () {
//     document.getElementById('sidebar').classList.remove('hidden');  // Show the sidebar
//     createProjectBtn.classList.add('hidden');  // Hide the create project button
//   });
//
//   // Handle Done button to hide the sidebar, show the create project button, and create a new project
//   document.getElementById('doneBtn').addEventListener('click', function () {
//     const selectedSensors = [];
//     if (document.getElementById('heartRate').checked) selectedSensors.push('Heart Rate');
//     if (document.getElementById('accelerometer').checked) selectedSensors.push('Accelerometer');
//
//     if (selectedSensors.length > 0) {
//       projectCount++;  // Increment project count each time a new project is created
//       createProjectTile(selectedSensors, projectCount);  // Pass project count to createProjectTile function
//     }
//
//     // Hide sidebar and show the create project button again (only on the dashboard)
//     document.getElementById('sidebar').classList.add('hidden');
//     createProjectBtn.classList.remove('hidden');
//   });
//
//   // Function to create new project tiles dynamically
//   function createProjectTile(sensors, projectNumber) {
//     const dashboard = document.getElementById('dashboard');
//
//     // Create a new project div
//     const projectDiv = document.createElement('div');
//     projectDiv.classList.add('widget');
//
//     // Set project details (using dynamic project number)
//     projectDiv.innerHTML = `
//       <img src="second.png" alt="Project ${projectNumber}">
//       <h3>Project ${projectNumber}</h3>  <!-- Display project number -->
//     `;
//
//     // Add click event to the project to display the sensor tiles
//     projectDiv.addEventListener('click', function () {
//       displaySensorTiles(sensors, projectNumber);  // Pass the project number to displaySensorTiles function
//     });
//
//     // Append the new project tile to the dashboard
//     dashboard.appendChild(projectDiv);
//   }
//
//   // Function to display sensor tiles when a project is clicked
//   function displaySensorTiles(sensors, projectNumber) {
//     const dashboard = document.getElementById('dashboard');
//     dashboard.innerHTML = '';  // Clear the current dashboard to display the sensor tiles
//
//     // Update the page title to reflect the selected project
//     pageTitle.textContent = `Project ${projectNumber}`;
//
//     // Hide the create project button when viewing a project
//     createProjectBtn.classList.add('hidden');
//
//     // Create a "Back" button with arrow icon to return to the dashboard
//     const backButton = document.createElement('button');
//     // backButton.innerHTML = `<img src="path-to-arrow-icon.png" alt="Back" class="back-icon"> Back to Dashboard`;  // Add the arrow icon here
//     backButton.innerHTML = '<i class="fas fa-arrow-left"></i> Back to Dashboard'; // Font Awesome icon
//     backButton.classList.add('back-btn');
//     backButton.addEventListener('click', function () {
//       showDashboard();  // Return to the dashboard
//     });
//     dashboard.appendChild(backButton);
//
//     sensors.forEach(sensor => {
//       const sensorDiv = document.createElement('div');
//       sensorDiv.classList.add('widget');
//
//       // Set the same image for both Heart Rate and Accelerometer
//       const imageSrc = 'second.png'; // Path to the second.png image
//
//       sensorDiv.innerHTML = `
//       <img src="${imageSrc}" alt="${sensor}">
//       <h3>${sensor}</h3>
//       <div class="widget-menu" data-widget-id="${sensor}">
//         <i class="fas fa-ellipsis-v"></i>
//         <div class="widget-options hidden"> <!-- Options start hidden -->
//           <div class="widget-option" data-option="realTime">Real Time</div>
//           <div class="widget-option" data-option="offline">Offline</div>
//         </div>
//       </div>
//     `;
//
//       // Append sensor div to the dashboard
//       dashboard.appendChild(sensorDiv);
//
//       // Attach event listener for the 3-dot icon to show/hide options
//       const widgetMenu = sensorDiv.querySelector('.widget-menu');  // Select the whole menu div
//       widgetMenu.addEventListener('click', function (event) {
//         event.stopPropagation();  // Prevent the click from bubbling up to the sensor div
//         const widgetOptions = this.querySelector('.widget-options');
//         widgetOptions.classList.toggle('show');  // Toggle the 'show' class instead of 'hidden'
//       });
//
//       // Attach functionality to each sensor (real-time and offline)
//       attachSensorHandlers(sensorDiv, sensor);
//     });
//   }
//
//   // Function to return to the dashboard view
//   function showDashboard() {
//     pageTitle.textContent = "Hi, I'm IMHI SenseLab";  // Reset the page title to default
//     createProjectBtn.classList.remove('hidden');  // Show the create project button again
//     document.getElementById('dashboard').innerHTML = '';  // Clear current content
//
//     // Load previously created projects
//     for (let i = 1; i <= projectCount; i++) {
//       createProjectTile(['Accelerometer'], i);  // Example with dummy data for sensors
//     }
//   }
//
//   // Attach real-time and offline functionality to sensor widgets
//   function attachSensorHandlers(sensorDiv, sensor) {
//     const realTimeOption = sensorDiv.querySelector('[data-option="realTime"]');
//     const offlineOption = sensorDiv.querySelector('[data-option="offline"]');
//
//     // Real-time redirection (open in a new tab)
//     realTimeOption.addEventListener('click', function () {
//       if (sensor === 'Accelerometer') {
//         window.open('http://192.168.193.20/', '_blank');  // Open in a new tab
//       } else if (sensor === 'Heart Rate') {
//         window.open('http://192.168.193.21/', '_blank');  // Open in a new tab
//       }
//     });
//
//     // Offline graph plotting (open in a new tab)
//     offlineOption.addEventListener('click', function () {
//       if (sensor === 'Accelerometer') {
//         window.open('../acc/index.html', '_blank');  // Open accelerometer graph page
//       } else if (sensor === 'Heart Rate') {
//         window.open('../GSR_HR/index.html', '_blank');  // Open heart rate graph page
//       }
//     });
//   }
//
// });


//
// document.addEventListener('DOMContentLoaded', () => {
//
//   let projectCount = 0;  // Initialize project count to track project numbers
//
//   const createProjectBtn = document.getElementById('createProjectBtn');
//   const pageTitle = document.querySelector('header h1');  // Reference to the title element
//   const modal = document.getElementById('myModal');
//   const closeModalBtn = document.querySelector('.modal .close');
//   const confirmProjectCreation = document.getElementById('confirmProjectCreation');
//   const dropdownHeader = document.querySelector('.dropdown-header');
//   const dropdown = document.querySelector('.dropdown');
//
//   // Hide sidebar initially with the hidden class
//   document.getElementById('sidebar').classList.add('hidden');
//
//   // Handle showing the modal when the "Create New Project" button is clicked
//   createProjectBtn.addEventListener('click', function () {
//     modal.style.display = 'block';  // Show the modal
//   });
//
//   // Handle closing the modal
//   closeModalBtn.addEventListener('click', function () {
//     modal.style.display = 'none';  // Hide the modal
//   });
//
//   // When the user clicks outside the modal, close it
//   window.onclick = function(event) {
//     if (event.target == modal) {
//       modal.style.display = 'none';
//     }
//   };
//
//   // Confirm project creation and display the sidebar for sensor selection
//   confirmProjectCreation.addEventListener('click', function () {
//     modal.style.display = 'none';  // Hide the modal
//     document.getElementById('sidebar').classList.remove('hidden');  // Show the sidebar
//     createProjectBtn.classList.add('hidden');  // Hide the create project button
//   });
//
//   // Handle Done button to hide the sidebar, show the create project button, and create a new project
//   document.getElementById('doneBtn').addEventListener('click', function () {
//     const selectedSensors = [];
//     if (document.getElementById('heartRate').checked) selectedSensors.push('Heart Rate');
//     if (document.getElementById('accelerometer').checked) selectedSensors.push('Accelerometer');
//
//     if (selectedSensors.length > 0) {
//       projectCount++;  // Increment project count each time a new project is created
//       createProjectTile(selectedSensors, projectCount);  // Pass project count to createProjectTile function
//     }
//
//     // Hide sidebar and show the create project button again (only on the dashboard)
//     document.getElementById('sidebar').classList.add('hidden');
//     createProjectBtn.classList.remove('hidden');
//   });
//
//   // Function to create new project tiles dynamically
//   function createProjectTile(sensors, projectNumber) {
//     const dashboard = document.getElementById('dashboard');
//
//     // Create a new project div
//     const projectDiv = document.createElement('div');
//     projectDiv.classList.add('widget');
//
//     // Set project details (using dynamic project number)
//     projectDiv.innerHTML = `
//       <img src="second.png" alt="Project ${projectNumber}">
//       <h3>Project ${projectNumber}</h3>  <!-- Display project number -->
//     `;
//
//     // Add click event to the project to display the sensor tiles
//     projectDiv.addEventListener('click', function () {
//       displaySensorTiles(sensors, projectNumber);  // Pass the project number to displaySensorTiles function
//     });
//
//     // Append the new project tile to the dashboard
//     dashboard.appendChild(projectDiv);
//   }
//
//   // Function to display sensor tiles when a project is clicked
//   function displaySensorTiles(sensors, projectNumber) {
//     const dashboard = document.getElementById('dashboard');
//     dashboard.innerHTML = '';  // Clear the current dashboard to display the sensor tiles
//
//     // Update the page title to reflect the selected project
//     pageTitle.textContent = `Project ${projectNumber}`;
//
//     // Hide the create project button when viewing a project
//     createProjectBtn.classList.add('hidden');
//
//     // Create a "Back" button with arrow icon to return to the dashboard
//     const backButton = document.createElement('button');
//     backButton.innerHTML = '<i class="fas fa-arrow-left"></i> Back to Dashboard'; // Font Awesome icon
//     backButton.classList.add('back-btn');
//     backButton.addEventListener('click', function () {
//       showDashboard();  // Return to the dashboard
//     });
//     dashboard.appendChild(backButton);
//
//     sensors.forEach(sensor => {
//       const sensorDiv = document.createElement('div');
//       sensorDiv.classList.add('widget');
//
//       // Set the same image for both Heart Rate and Accelerometer
//       const imageSrc = 'second.png'; // Path to the second.png image
//
//       sensorDiv.innerHTML = `
//       <img src="${imageSrc}" alt="${sensor}">
//       <h3>${sensor}</h3>
//       <div class="widget-menu" data-widget-id="${sensor}">
//         <i class="fas fa-ellipsis-v"></i>
//         <div class="widget-options hidden"> <!-- Options start hidden -->
//           <div class="widget-option" data-option="realTime">Real Time</div>
//           <div class="widget-option" data-option="offline">Offline</div>
//         </div>
//       </div>
//     `;
//
//       // Append sensor div to the dashboard
//       dashboard.appendChild(sensorDiv);
//
//       // Attach event listener for the 3-dot icon to show/hide options
//       const widgetMenu = sensorDiv.querySelector('.widget-menu');  // Select the whole menu div
//       widgetMenu.addEventListener('click', function (event) {
//         event.stopPropagation();  // Prevent the click from bubbling up to the sensor div
//         const widgetOptions = this.querySelector('.widget-options');
//         widgetOptions.classList.toggle('show');  // Toggle the 'show' class instead of 'hidden'
//       });
//
//       // Attach functionality to each sensor (real-time and offline)
//       attachSensorHandlers(sensorDiv, sensor);
//     });
//   }
//
//   // Function to return to the dashboard view
//   function showDashboard() {
//     pageTitle.textContent = "Hi, I'm IMHI SenseLab";  // Reset the page title to default
//     createProjectBtn.classList.remove('hidden');  // Show the create project button again
//     document.getElementById('dashboard').innerHTML = '';  // Clear current content
//
//     // Load previously created projects
//     for (let i = 1; i <= projectCount; i++) {
//       createProjectTile(['Accelerometer'], i);  // Example with dummy data for sensors
//     }
//   }
//
//   // Attach real-time and offline functionality to sensor widgets
//   function attachSensorHandlers(sensorDiv, sensor) {
//     const realTimeOption = sensorDiv.querySelector('[data-option="realTime"]');
//     const offlineOption = sensorDiv.querySelector('[data-option="offline"]');
//
//     // Real-time redirection (open in a new tab)
//     realTimeOption.addEventListener('click', function () {
//       if (sensor === 'Accelerometer') {
//         window.open('http://192.168.193.20/', '_blank');  // Open in a new tab
//       } else if (sensor === 'Heart Rate') {
//         window.open('http://192.168.193.21/', '_blank');  // Open in a new tab
//       }
//     });
//
//     // Offline graph plotting (open in a new tab)
//     offlineOption.addEventListener('click', function () {
//       if (sensor === 'Accelerometer') {
//         window.open('../acc/index.html', '_blank');  // Open accelerometer graph page
//       } else if (sensor === 'Heart Rate') {
//         window.open('../GSR_HR/index.html', '_blank');  // Open heart rate graph page
//       }
//     });
//   }
//
//   // Dropdown handling for sensors
//   if (dropdown && dropdownHeader) {
//     dropdownHeader.addEventListener('click', () => {
//       dropdown.classList.toggle('open');
//     });
//   }
// });
//



document.addEventListener('DOMContentLoaded', () => {
  let projectCount = 0;  // Initialize project count to track project numbers
  let projectToDelete = null;  // Variable to store the project to delete
  let projectNames = {};  // Object to store project names

  const createProjectBtn = document.getElementById('createProjectBtn');
  const pageTitle = document.querySelector('header h1');  // Reference to the title element
  const modal = document.getElementById('myModal');  // Modal for delete confirmation
  const closeModalBtn = document.querySelector('.modal .close');
  const confirmDeleteBtn = document.getElementById('confirmDeleteProject');  // Confirm delete button
  const cancelDeleteBtn = document.getElementById('cancelDeleteProject');  // Cancel delete button
  const sidebar = document.getElementById('sidebar');

  // Initially hide the sidebar
  sidebar.classList.add('hidden');

  // Handle showing the sidebar when the "Create New Project" button is clicked
  createProjectBtn.addEventListener('click', function () {
    sidebar.classList.remove('hidden');  // Show the sidebar
    createProjectBtn.classList.add('hidden');  // Hide the "Create New Project" button
  });

  // Handle Done button to hide the sidebar, show the create project button, and create a new project
  document.getElementById('doneBtn').addEventListener('click', function () {
    const selectedSensors = [];
    if (document.getElementById('heartRate').checked) selectedSensors.push('Heart Rate');
    if (document.getElementById('accelerometer').checked) selectedSensors.push('Accelerometer');

    if (selectedSensors.length > 0) {
      projectCount++;  // Increment project count each time a new project is created
      projectNames[projectCount] = `Project ${projectCount}`;  // Initialize project name with default
      createProjectTile(selectedSensors, projectCount);  // Pass project count to createProjectTile function
    }

    // Hide the sidebar and show the "Create New Project" button again
    sidebar.classList.add('hidden');
    createProjectBtn.classList.remove('hidden');
  });

  // Function to create new project tiles dynamically
  function createProjectTile(sensors, projectNumber) {
    const dashboard = document.getElementById('dashboard');

    // Create a new project div
    const projectDiv = document.createElement('div');
    projectDiv.classList.add('widget');

    // Set project details (using dynamic project number and name)
    const projectTitle = projectNames[projectNumber] || `Project ${projectNumber}`;
    projectDiv.innerHTML = `
      <img src="second.png" alt="${projectTitle}">
      <h3>${projectTitle}</h3>
      <div class="widget-menu">
        <i class="fas fa-ellipsis-v"></i>
        <div class="widget-options hidden">
          <div class="widget-option" data-option="view">View</div>
          <div class="widget-option" data-option="rename">Rename</div>
          <div class="widget-option" data-option="delete">Delete</div>
        </div>
      </div>
    `;

    // Add click event for the widget menu (3-dot menu)
    const widgetMenu = projectDiv.querySelector('.widget-menu');
    widgetMenu.addEventListener('click', function (event) {
      event.stopPropagation();
      const widgetOptions = this.querySelector('.widget-options');
      widgetOptions.classList.toggle('show');
    });

    // Handle View option
    projectDiv.querySelector('[data-option="view"]').addEventListener('click', function () {
      displaySensorTiles(sensors, projectNumber);
    });

    // Handle Rename option
    projectDiv.querySelector('[data-option="rename"]').addEventListener('click', function () {
      renameProject(projectDiv, projectNumber);
    });

    // Handle Delete option with modal confirmation
    projectDiv.querySelector('[data-option="delete"]').addEventListener('click', function () {
      projectToDelete = projectDiv;  // Store reference to the project to delete
      modal.style.display = 'block';  // Show the modal for delete confirmation
    });

    // Append the new project tile to the dashboard
    dashboard.appendChild(projectDiv);
  }

  // Function to rename a project
  function renameProject(projectDiv, projectNumber) {
    const newName = prompt('Enter the new project name:', projectNames[projectNumber] || `Project ${projectNumber}`);
    if (newName) {
      projectNames[projectNumber] = newName; // Store the new name in the projectNames object
      projectDiv.querySelector('h3').textContent = newName; // Update the project tile title
    }
  }

  // Function to display sensor tiles when a project is clicked
  function displaySensorTiles(sensors, projectNumber) {
    const dashboard = document.getElementById('dashboard');
    dashboard.innerHTML = '';  // Clear the current dashboard to display the sensor tiles

    // Get the renamed project title or fallback to default
    const projectTitle = projectNames[projectNumber] || `Project ${projectNumber}`;

    // Update the page title to reflect the selected project
    pageTitle.textContent = projectTitle;

    // Hide the create project button when viewing a project
    createProjectBtn.classList.add('hidden');

    // Create a "Back" button with arrow icon to return to the dashboard
    const backButton = document.createElement('button');
    backButton.innerHTML = '<i class="fas fa-arrow-left"></i> Back to Dashboard'; // Font Awesome icon
    backButton.classList.add('back-btn');
    backButton.addEventListener('click', function () {
      showDashboard();  // Return to the dashboard
    });
    dashboard.appendChild(backButton);

    sensors.forEach(sensor => {
      const sensorDiv = document.createElement('div');
      sensorDiv.classList.add('widget');

      // Set the same image for both Heart Rate and Accelerometer
      const imageSrc = 'second.png'; // Path to the second.png image

      sensorDiv.innerHTML = `
      <img src="${imageSrc}" alt="${sensor}">
      <h3>${sensor}</h3>
      <div class="widget-menu" data-widget-id="${sensor}">
        <i class="fas fa-ellipsis-v"></i>
        <div class="widget-options hidden">
          <div class="widget-option" data-option="realTime">Real Time</div>
          <div class="widget-option" data-option="offline">Offline</div>
        </div>
      </div>
    `;

      dashboard.appendChild(sensorDiv);

      // Attach event listener for the 3-dot icon to show/hide options
      const widgetMenu = sensorDiv.querySelector('.widget-menu');
      widgetMenu.addEventListener('click', function (event) {
        event.stopPropagation();
        const widgetOptions = this.querySelector('.widget-options');
        widgetOptions.classList.toggle('show');
      });

      // Attach real-time and offline functionality
      attachSensorHandlers(sensorDiv, sensor);
    });
  }

  // Function to handle real-time and offline clicks for sensors
  function attachSensorHandlers(sensorDiv, sensor) {
    const realTimeOption = sensorDiv.querySelector('[data-option="realTime"]');
    const offlineOption = sensorDiv.querySelector('[data-option="offline"]');

    realTimeOption.addEventListener('click', function () {
      if (sensor === 'Accelerometer') {
        window.open('http://192.168.193.20/', '_blank');
      } else if (sensor === 'Heart Rate') {
        window.open('http://192.168.193.21/', '_blank');
      }
    });

    offlineOption.addEventListener('click', function () {
      if (sensor === 'Accelerometer') {
        window.open('../acc/index.html', '_blank');
      } else if (sensor === 'Heart Rate') {
        window.open('../GSR_HR/index.html', '_blank');
      }
    });
  }

  // Function to return to the dashboard view
  function showDashboard() {
    document.getElementById('dashboard').innerHTML = '';  // Clear current content
    pageTitle.textContent = "Hi, I'm IMHI SenseLab";  // Reset the page title to default
    createProjectBtn.classList.remove('hidden');  // Show the create project button again

    // Load previously created projects
    for (let i = 1; i <= projectCount; i++) {
      createProjectTile(['Accelerometer'], i);  // Example with dummy data for sensors
    }
  }

  // Modal close functionality
  closeModalBtn.addEventListener('click', function () {
    modal.style.display = 'none';  // Hide the modal
  });

  cancelDeleteBtn.addEventListener('click', function () {
    modal.style.display = 'none';  // Hide modal when cancel is clicked
  });

  // Confirm delete project
  confirmDeleteBtn.addEventListener('click', function () {
    if (projectToDelete) {
      projectToDelete.remove();  // Remove the project tile
      projectToDelete = null;  // Reset the variable
    }
    modal.style.display = 'none';  // Hide the modal
  });
});
