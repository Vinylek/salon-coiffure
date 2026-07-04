const { validationResult } = require("express-validator");
const { Service, Appointment } = require("../models");

async function listServices(req, res) {
  try {
    const services = await Service.findAll({ order: [["name", "ASC"]] });
    return res.json(services);
  } catch (err) {
    console.error("Erreur listServices:", err);
    return res.status(500).json({ message: "Erreur serveur lors de la récupération des services." });
  }
}

async function createService(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Données invalides.", errors: errors.array() });
    }

    const { name, description, price, duration, imageUrl } = req.body;
    const service = await Service.create({ name, description, price, duration, imageUrl });
    return res.status(201).json(service);
  } catch (err) {
    console.error("Erreur createService:", err);
    return res.status(500).json({ message: "Erreur serveur lors de la création du service." });
  }
}

async function updateService(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Données invalides.", errors: errors.array() });
    }

    const service = await Service.findByPk(req.params.id);
    if (!service) {
      return res.status(404).json({ message: "Service introuvable." });
    }

    const { name, description, price, duration, imageUrl } = req.body;
    await service.update({
      name: name ?? service.name,
      description: description ?? service.description,
      price: price ?? service.price,
      duration: duration ?? service.duration,
      imageUrl: imageUrl ?? service.imageUrl,
    });

    return res.json(service);
  } catch (err) {
    console.error("Erreur updateService:", err);
    return res.status(500).json({ message: "Erreur serveur lors de la mise à jour du service." });
  }
}

async function deleteService(req, res) {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) {
      return res.status(404).json({ message: "Service introuvable." });
    }

    const futureAppointments = await Appointment.count({
      where: { serviceId: service.id, status: "confirmed" },
    });
    if (futureAppointments > 0) {
      return res.status(409).json({
        message: "Impossible de supprimer ce service : des rendez-vous y sont associés.",
      });
    }

    await service.destroy();
    return res.json({ message: "Service supprimé." });
  } catch (err) {
    console.error("Erreur deleteService:", err);
    return res.status(500).json({ message: "Erreur serveur lors de la suppression du service." });
  }
}

module.exports = { listServices, createService, updateService, deleteService };
