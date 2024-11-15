// models/sensor.js

module.exports = (sequelize, DataTypes) => {
    const Sensor = sequelize.define('Sensor', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        }

    }, {
        tableName: 'Sensors',
        timestamps: false,
    });

    Sensor.associate = function(models) {
        Sensor.belongsToMany(models.Project, {
            through: models.ProjectSensor,
            foreignKey: 'sensor_id',
            otherKey: 'project_id',
            onDelete: 'CASCADE',
            // hooks: true, // Removed to prevent recursive deletions
        });

        Sensor.hasMany(models.SensorFile, {
            foreignKey: 'sensor_id',
            as: 'sensorFiles',
            onDelete: 'CASCADE',
            // hooks: true, // Removed to prevent recursive deletions
        });
    };

    return Sensor;
};
