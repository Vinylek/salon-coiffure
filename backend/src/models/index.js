const sequelize = require("../config/db");
const User = require("./User");
const Service = require("./Service");
const Hairdresser = require("./Hairdresser");
const Appointment = require("./Appointment");

User.hasMany(Appointment, { foreignKey: "userId", onDelete: "CASCADE" });
Appointment.belongsTo(User, { foreignKey: "userId" });

Service.hasMany(Appointment, { foreignKey: "serviceId" });
Appointment.belongsTo(Service, { foreignKey: "serviceId" });

Hairdresser.hasMany(Appointment, { foreignKey: "hairdresserId" });
Appointment.belongsTo(Hairdresser, { foreignKey: "hairdresserId" });

module.exports = {
  sequelize,
  User,
  Service,
  Hairdresser,
  Appointment,
};
