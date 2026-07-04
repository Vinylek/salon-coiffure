const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Service = sequelize.define(
  "Service",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    duration: {
      type: DataTypes.ENUM("30", "60"),
      allowNull: false,
      defaultValue: "30",
    },
    imageUrl: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "/placeholder-service.png",
    },
  },
  {
    tableName: "services",
    timestamps: true,
  }
);

module.exports = Service;
