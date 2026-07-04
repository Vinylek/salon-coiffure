const { validationResult } = require("express-validator");
const { Op } = require("sequelize");
const { Appointment, Service, Hairdresser, User } = require("../models");
const {
  isWithinBusinessHours,
  buildDaySlots,
  isSlotAvailable,
  CANCELLATION_WINDOW_HOURS,
} = require("../utils/schedule");

const APPOINTMENT_INCLUDES = [
  { model: Service, attributes: ["id", "name", "price", "duration"] },
  { model: Hairdresser, attributes: ["id", "name"] },
  { model: User, attributes: ["id", "name", "email", "phone"] },
];

async function getAvailability(req, res) {
  try {
    const { date, serviceId, hairdresserId } = req.query;

    if (!date || !serviceId) {
      return res.status(400).json({ message: "Les paramètres date et serviceId sont requis." });
    }

    const service = await Service.findByPk(serviceId);
    if (!service) {
      return res.status(404).json({ message: "Service introuvable." });
    }

    const duration = Number(service.duration);
    const daySlots = buildDaySlots(date, duration);

    if (daySlots.length === 0) {
      return res.json({ date, slots: [] });
    }

    const results = await Promise.all(
      daySlots.map(async (slot) => {
        const now = new Date();
        if (slot.start < now) {
          return { start: slot.start, end: slot.end, available: false };
        }
        const available = await isSlotAvailable({
          startAt: slot.start,
          endAt: slot.end,
          hairdresserId: hairdresserId || null,
        });
        return { start: slot.start, end: slot.end, available };
      })
    );

    return res.json({ date, slots: results });
  } catch (err) {
    console.error("Erreur getAvailability:", err);
    return res.status(500).json({ message: "Erreur serveur lors du calcul des disponibilités." });
  }
}

async function createAppointment(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Données invalides.", errors: errors.array() });
    }

    const { serviceId, hairdresserId, startAt } = req.body;

    const service = await Service.findByPk(serviceId);
    if (!service) {
      return res.status(404).json({ message: "Service introuvable." });
    }

    if (hairdresserId) {
      const hairdresser = await Hairdresser.findByPk(hairdresserId);
      if (!hairdresser || !hairdresser.active) {
        return res.status(404).json({ message: "Coiffeur introuvable ou indisponible." });
      }
    }

    const start = new Date(startAt);
    if (Number.isNaN(start.getTime())) {
      return res.status(400).json({ message: "Date/heure de rendez-vous invalide." });
    }
    if (start < new Date()) {
      return res.status(400).json({ message: "Impossible de réserver un créneau dans le passé." });
    }

    const durationMinutes = Number(service.duration);
    const end = new Date(start.getTime() + durationMinutes * 60000);

    if (!isWithinBusinessHours(start, end)) {
      return res.status(400).json({
        message: "Le rendez-vous doit être pris entre 9h et 19h, du lundi au samedi.",
      });
    }

    const available = await isSlotAvailable({
      startAt: start,
      endAt: end,
      hairdresserId: hairdresserId || null,
    });
    if (!available) {
      return res.status(409).json({ message: "Ce créneau n'est plus disponible." });
    }

    const appointment = await Appointment.create({
      userId: req.user.id,
      serviceId,
      hairdresserId: hairdresserId || null,
      startAt: start,
      endAt: end,
      status: "confirmed",
    });

    const full = await Appointment.findByPk(appointment.id, { include: APPOINTMENT_INCLUDES });
    return res.status(201).json(full);
  } catch (err) {
    console.error("Erreur createAppointment:", err);
    return res.status(500).json({ message: "Erreur serveur lors de la création du rendez-vous." });
  }
}

async function listMyAppointments(req, res) {
  try {
    const appointments = await Appointment.findAll({
      where: { userId: req.user.id },
      include: APPOINTMENT_INCLUDES,
      order: [["startAt", "DESC"]],
    });
    return res.json(appointments);
  } catch (err) {
    console.error("Erreur listMyAppointments:", err);
    return res.status(500).json({ message: "Erreur serveur lors de la récupération des rendez-vous." });
  }
}

async function listAllAppointments(req, res) {
  try {
    const { from, to } = req.query;
    const where = {};
    if (from || to) {
      where.startAt = {};
      if (from) where.startAt[Op.gte] = new Date(from);
      if (to) where.startAt[Op.lte] = new Date(to);
    }

    const appointments = await Appointment.findAll({
      where,
      include: APPOINTMENT_INCLUDES,
      order: [["startAt", "ASC"]],
    });
    return res.json(appointments);
  } catch (err) {
    console.error("Erreur listAllAppointments:", err);
    return res.status(500).json({ message: "Erreur serveur lors de la récupération des rendez-vous." });
  }
}

async function cancelAppointment(req, res) {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: "Rendez-vous introuvable." });
    }

    const isOwner = appointment.userId === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Vous ne pouvez pas annuler ce rendez-vous." });
    }

    if (appointment.status === "cancelled") {
      return res.status(409).json({ message: "Ce rendez-vous est déjà annulé." });
    }

    if (!isAdmin) {
      const hoursUntilAppointment = (new Date(appointment.startAt) - new Date()) / (1000 * 60 * 60);
      if (hoursUntilAppointment < CANCELLATION_WINDOW_HOURS) {
        return res.status(400).json({
          message: `Annulation impossible : moins de ${CANCELLATION_WINDOW_HOURS}h avant le rendez-vous.`,
        });
      }
    }

    await appointment.update({ status: "cancelled" });
    return res.json({ message: "Rendez-vous annulé." });
  } catch (err) {
    console.error("Erreur cancelAppointment:", err);
    return res.status(500).json({ message: "Erreur serveur lors de l'annulation du rendez-vous." });
  }
}

module.exports = {
  getAvailability,
  createAppointment,
  listMyAppointments,
  listAllAppointments,
  cancelAppointment,
};
