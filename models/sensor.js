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
            onDelete: 'CASCADE', // Add this line
            hooks: true,          // Necessary for cascading deletes in many-to-many
        });

        Sensor.hasMany(models.SensorFile, {
            foreignKey: 'sensor_id',
            as: 'sensorFiles',
            onDelete: 'CASCADE', // Add this line
            hooks: true,          // Necessary for cascading deletes
        });
    };

    return Sensor;
};
