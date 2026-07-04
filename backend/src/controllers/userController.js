const { User, Appointment } = require("../models");

async function listClients(req, res) {
  try {
    const clients = await User.findAll({
      where: { role: "client" },
      attributes: ["id", "name", "email", "phone", "createdAt"],
      order: [["name", "ASC"]],
    });

    const withStats = await Promise.all(
      clients.map(async (client) => {
        const appointmentsCount = await Appointment.count({ where: { userId: client.id } });
        return { ...client.toJSON(), appointmentsCount };
      })
    );

    return res.json(withStats);
  } catch (err) {
    console.error("Erreur listClients:", err);
    return res.status(500).json({ message: "Erreur serveur lors de la récupération des clients." });
  }
}

module.exports = { listClients };
