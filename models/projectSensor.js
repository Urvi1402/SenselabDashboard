// models/projectSensor.js

module.exports = (sequelize, DataTypes) => {
    const ProjectSensor = sequelize.define('ProjectSensor', {
        project_id: {
            type: DataTypes.INTEGER,
            references: {
                model: 'Projects',
                key: 'id',
            },
            primaryKey: true,
        },
        sensor_id: {
            type: DataTypes.INTEGER,
            references: {
                model: 'Sensors',
                key: 'id',
            },
            primaryKey: true,
        }
    }, {
        tableName: 'ProjectSensors',
        timestamps: false,
    });

    return ProjectSensor;
};
