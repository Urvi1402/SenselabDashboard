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
            onDelete: 'CASCADE',
            // hooks: true, // Removed to prevent recursive deletions
        });

        Project.hasMany(models.SensorFile, {
            foreignKey: 'project_id',
            as: 'sensorFiles',
            onDelete: 'CASCADE',
            // hooks: true, // Removed to prevent recursive deletions
        });
    };

    return Project;
};
