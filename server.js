// server.js

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const models = require('./models'); // Import all models from models/index.js
const sequelize = require('./sequelize'); // Sequelize instance
const fs = require('fs');
const csv = require('csv-parser');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Set up multer for file uploads with validation
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = 'uploads/';
        // Ensure the upload directory exists
        fs.mkdirSync(uploadPath, { recursive: true });
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        // Use the original file name with a timestamp
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB limit
    fileFilter: function (req, file, cb) {
        console.log('--- File Upload Attempt ---');
        console.log('Original Name:', file.originalname);
        console.log('MIME Type:', file.mimetype);
        console.log('Extension:', path.extname(file.originalname).toLowerCase());

        const filetypes = /csv$/;
        const mimeTypes = ['text/csv', 'application/vnd.ms-excel', 'application/csv', 'text/plain', 'application/octet-stream'];

        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

        if (extname && mimeTypes.includes(file.mimetype)) {
            console.log('File accepted.');
            return cb(null, true);
        }

        console.log('File rejected: Only CSV files are allowed!');
        cb(new Error('Only CSV files are allowed!'));
    }
});

// Test Route
app.get('/', (req, res) => {
    res.send('Sensor Dashboard Backend is running.');
});

// Create a new project
app.post('/api/projects', upload.array('csvFiles'), async (req, res) => {
    try {
        const { name, mode, sensors } = req.body;
        let sensorArray;

        try {
            sensorArray = JSON.parse(sensors); // Convert sensors from JSON string to array
            if (!Array.isArray(sensorArray)) {
                throw new Error('Sensors should be an array.');
            }
        } catch (parseError) {
            return res.status(400).json({ message: 'Invalid sensors format. Expected a JSON array.' });
        }

        if (mode === 'Offline') {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ message: 'CSV files are required for Offline mode.' });
            }

            // Validate that the number of CSV files matches the number of sensors
            if (req.files.length !== sensorArray.length) {
                return res.status(400).json({ message: 'Number of CSV files does not match number of selected sensors.' });
            }
        }

        // Start a transaction
        const result = await sequelize.transaction(async (t) => {
            // Create the project
            const project = await models.Project.create({ name, mode}, { transaction: t });

            // Iterate over sensors and handle associations
            for (let i = 0; i < sensorArray.length; i++) {
                const sensorName = sensorArray[i];

                // Find or create the sensor
                const [sensor, created] = await models.Sensor.findOrCreate({
                    where: { name: sensorName },
                    defaults: { name: sensorName },
                    transaction: t,
                });

                // Associate sensor with project via ProjectSensors
                await project.addSensor(sensor, { transaction: t });

                // If in Offline mode, associate SensorFiles
                if (mode === 'Offline') {
                    const file = req.files[i]; // Assuming order matches
                    await models.SensorFile.create({
                        project_id: project.id,
                        sensor_id: sensor.id,
                        file_path: file.path
                    }, { transaction: t });
                }
            }

            return project;
        });

        // After the transaction block
        const createdProject = await models.Project.findByPk(result.id, {
            include: [{
                model: models.Sensor,
                through: { attributes: [] } // Exclude join table attributes
            }]
        });

        res.status(201).json({
            message: 'Project created successfully.',
            project: createdProject
        });

    } catch (error) {
        console.error('Error creating project:', error);

        // Handle Multer file upload errors
        if (error instanceof multer.MulterError) {
            return res.status(400).json({ message: error.message });
        }

        // Handle Sequelize validation errors
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({ message: error.message });
        }

        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
});

// Get all projects
app.get('/api/projects', async (req, res) => {
    try {
        const projects = await models.Project.findAll({
            include: [{
                model: models.Sensor,
                through: { attributes: [] } // Exclude join table attributes
            }]
        });
        res.json(projects);
    } catch (error) {
        console.error('Error fetching projects:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

// Get a single project by ID
app.get('/api/projects/:id', async (req, res) => {
    try {
        const project = await models.Project.findByPk(req.params.id, {
            include: [{
                model: models.Sensor,
                through: { attributes: [] }
            }, {
                model: models.SensorFile,
                as: 'sensorFiles',
                include: [{
                    model: models.Sensor,
                    as: 'sensor'
                }]
            }]
        });
        if (!project) {
            return res.status(404).json({ message: 'Project not found.' });
        }
        res.json(project);
    } catch (error) {
        console.error('Error fetching project:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});
// Update Project Route Correction
app.put('/api/projects/:id', upload.array('csvFiles'), async (req, res) => {
    try {
        const { name, mode, sensors } = req.body;
        let sensorArray;

        try {
            sensorArray = JSON.parse(sensors); // Convert sensors from JSON string to array
            if (!Array.isArray(sensorArray)) {
                throw new Error('Sensors should be an array.');
            }
        } catch (parseError) {
            return res.status(400).json({ message: 'Invalid sensors format. Expected a JSON array.' });
        }

        const project = await models.Project.findByPk(req.params.id, {
            include: [{
                model: models.SensorFile,
                as: 'sensorFiles'
            }]
        });
        if (!project) {
            return res.status(404).json({ message: 'Project not found.' });
        }

        if (mode === 'Offline') {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ message: 'CSV files are required for Offline mode.' });
            }

            // Validate that the number of CSV files matches the number of sensors
            if (req.files.length !== sensorArray.length) {
                return res.status(400).json({ message: 'Number of CSV files does not match number of selected sensors.' });
            }
        }

        // Start a transaction
        const result = await sequelize.transaction(async (t) => {
            // Update the project
            await project.update({ name: name || project.name, mode: mode || project.mode }, { transaction: t });

            // Sync sensors: Remove old associations and add new ones
            await project.setSensors([]); // Remove existing associations

            for (let i = 0; i < sensorArray.length; i++) {
                const sensorName = sensorArray[i];

                // Find or create the sensor
                const [sensor, created] = await models.Sensor.findOrCreate({
                    where: { name: sensorName },
                    defaults: { name: sensorName },
                    transaction: t,
                });

                // Associate sensor with project via ProjectSensors
                await project.addSensor(sensor, { transaction: t });

                // If in Offline mode, associate SensorFiles
                if (mode === 'Offline') {
                    const file = req.files[i]; // Assuming order matches
                    await models.SensorFile.create({
                        project_id: project.id,
                        sensor_id: sensor.id,
                        file_path: file.path
                    }, { transaction: t });
                }
            }



            return project;
        });

        // After the transaction block
        const createdProject = await models.Project.findByPk(result.id, {
            include: [{
                model: models.Sensor,
                through: { attributes: [] } // Exclude join table attributes
            }]
        });

        res.status(200).json({
            message: 'Project updated successfully.',
            project: createdProject
        });

    } catch (error) {
        console.error('Error updating project:', error);

        // Handle Multer file upload errors
        if (error instanceof multer.MulterError) {
            return res.status(400).json({ message: error.message });
        }

        // Handle Sequelize validation errors
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({ message: error.message });
        }

        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
});

// DELETE /api/projects/:id
app.delete('/api/projects/:id', async (req, res) => {
    console.log(`Received DELETE request for project ID: ${req.params.id}`);
    try {
        const project = await models.Project.findByPk(req.params.id, {
            include: [{
                model: models.SensorFile,
                as: 'sensorFiles'
            }]
        });

        if (!project) {
            console.log(`Project with ID ${req.params.id} not found.`);
            return res.status(404).json({ message: 'Project not found.' });
        }

        console.log(`Found project: ${project.name}. Proceeding to delete.`);

        // Log the number of associated SensorFiles
        const sensorFilesCount = project.sensorFiles ? project.sensorFiles.length : 0;
        console.log(`Deleting ${sensorFilesCount} associated sensor file(s).`);

        // Attempt to delete SensorFiles
        await models.SensorFile.destroy({ where: { project_id: project.id } });
        console.log(`Deleted ${sensorFilesCount} associated sensor file(s).`);

        // Proceed to delete the project
        await project.destroy();
        console.log(`Project with ID ${req.params.id} deleted successfully.`);

        res.status(200).json({ message: 'Project deleted successfully.' });
    } catch (error) {
        console.error(`Error deleting project with ID ${req.params.id}:`, error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
});

// Fetch Project Data Enhancement
app.get('/api/projects/:id/data', async (req, res) => {
    try {
        const project = await models.Project.findByPk(req.params.id, {
            include: [{
                model: models.Sensor,
                through: { attributes: [] }
            }, {
                model: models.SensorFile,
                as: 'sensorFiles',
                include: [{
                    model: models.Sensor,
                    as: 'sensor'
                }]
            }]
        });
        if (!project) {
            return res.status(404).json({ message: 'Project not found.' });
        }

        if (project.mode !== 'Offline') {
            return res.status(400).json({ message: 'Data is only available for Offline projects.' });
        }

        if (!project.sensorFiles || project.sensorFiles.length === 0) {
            return res.status(400).json({ message: 'No CSV files found for this project.' });
        }

        let allData = {};

        for (let sensorFile of project.sensorFiles) {
            const sensorName = sensorFile.sensor.name;
            const filePath = sensorFile.file_path;

            // Check if file exists before parsing
            if (!fs.existsSync(filePath)) {
                console.warn(`File not found: ${filePath}`);
                continue;
            }

            if (sensorName === 'Heart Rate') {
                allData.heartRate = await parseCSVFile(filePath, 'Heart Rate');
            } else if (sensorName === 'Accelerometer') {
                allData.accelerometer = await parseCSVFile(filePath, 'Accelerometer');
            } else {
                console.warn(`No handler for sensor: ${sensorName}`);
            }
        }

        res.json(allData);
    } catch (error) {
        console.error('Error fetching project data:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

// Helper function to parse CSV files
function parseCSVFile(filePath, sensorType) {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => {
                resolve(results);
            })
            .on('error', (err) => {
                reject(err);
            });
    });
}

// Global Error Handler (Optional but recommended)
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

// Sync Database and Start Server
const PORT = process.env.PORT || 3000;

sequelize.sync()
    .then(() => {
        console.log('Database synced.');
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}.`);
        });
    })
    .catch(error => {
        console.error('Error syncing database:', error);
    });
