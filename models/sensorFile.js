// models/sensorFile.js

module.exports = (sequelize, DataTypes) => {
    const SensorFile = sequelize.define('SensorFile', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        project_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Projects',
                key: 'id',
            },
        },
        sensor_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Sensors',
                key: 'id',
            },
        },
        file_path: {
            type: DataTypes.STRING(500),
            allowNull: false,
        }
    }, {
        tableName: 'SensorFiles',
        timestamps: false,
    });

    SensorFile.associate = function(models) {
        SensorFile.belongsTo(models.Project, {
            foreignKey: 'project_id',
            as: 'project',
            onDelete: 'CASCADE', // Add this line
        });

        SensorFile.belongsTo(models.Sensor, {
            foreignKey: 'sensor_id',
            as: 'sensor',
            onDelete: 'CASCADE', // Add this line
        });
    };

    return SensorFile;
};
