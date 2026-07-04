const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Hairdresser = sequelize.define(
  "Hairdresser",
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
    photoUrl: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "/placeholder-avatar.png",
    },
    active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    tableName: "hairdressers",
    timestamps: true,
  }
);

module.exports = Hairdresser;
