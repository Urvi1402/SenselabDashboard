// models/project.js

module.exports = (sequelize, DataTypes) => {
    const Project = sequelize.define('Project', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        mode: {
            type: DataTypes.ENUM('Real-Time', 'Offline'),
            allowNull: false,
        }
    }, {
        tableName: 'Projects',
        timestamps: false,
    });

    Project.associate = function(models) {
        Project.belongsToMany(models.Sensor, {
            through: models.ProjectSensor,
            foreignKey: 'project_id',
            otherKey: 'sensor_id',
            onDelete: 'CASCADE', // Add this line
            hooks: true,          // Necessary for cascading deletes in many-to-many
        });

        Project.hasMany(models.SensorFile, {
            foreignKey: 'project_id',
            as: 'sensorFiles',
            onDelete: 'CASCADE', // Add this line
            hooks: true,          // Necessary for cascading deletes
        });
    };

    return Project;
};
