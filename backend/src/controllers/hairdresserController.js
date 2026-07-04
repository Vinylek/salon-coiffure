const { validationResult } = require("express-validator");
const { Hairdresser, Appointment } = require("../models");

async function listHairdressers(req, res) {
  try {
    const hairdressers = await Hairdresser.findAll({
      where: { active: true },
      order: [["name", "ASC"]],
    });
    return res.json(hairdressers);
  } catch (err) {
    console.error("Erreur listHairdressers:", err);
    return res.status(500).json({ message: "Erreur serveur lors de la récupération des coiffeurs." });
  }
}

async function createHairdresser(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Données invalides.", errors: errors.array() });
    }

    const { name, photoUrl } = req.body;
    const hairdresser = await Hairdresser.create({ name, photoUrl });
    return res.status(201).json(hairdresser);
  } catch (err) {
    console.error("Erreur createHairdresser:", err);
    return res.status(500).json({ message: "Erreur serveur lors de la création du coiffeur." });
  }
}

async function deleteHairdresser(req, res) {
  try {
    const hairdresser = await Hairdresser.findByPk(req.params.id);
    if (!hairdresser) {
      return res.status(404).json({ message: "Coiffeur introuvable." });
    }

    const futureAppointments = await Appointment.count({
      where: { hairdresserId: hairdresser.id, status: "confirmed" },
    });
    if (futureAppointments > 0) {
      // On désactive plutôt que de supprimer pour conserver l'historique des rendez-vous
      await hairdresser.update({ active: false });
      return res.json({ message: "Coiffeur désactivé (des rendez-vous futurs lui sont associés)." });
    }

    await hairdresser.destroy();
    return res.json({ message: "Coiffeur supprimé." });
  } catch (err) {
    console.error("Erreur deleteHairdresser:", err);
    return res.status(500).json({ message: "Erreur serveur lors de la suppression du coiffeur." });
  }
}

module.exports = { listHairdressers, createHairdresser, deleteHairdresser };
