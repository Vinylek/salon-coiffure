const { Op } = require("sequelize");
const { Appointment, Hairdresser } = require("../models");

const OPENING_HOUR = 9;
const CLOSING_HOUR = 19;
const SLOT_STEP_MINUTES = 30;
const CANCELLATION_WINDOW_HOURS = 2;

// Le salon est fermé le dimanche (0 = dimanche en JS)
function isBusinessDay(date) {
  return date.getDay() !== 0;
}

function isWithinBusinessHours(startAt, endAt) {
  const start = new Date(startAt);
  const end = new Date(endAt);

  if (!isBusinessDay(start)) return false;

  const openingBoundary = new Date(start);
  openingBoundary.setHours(OPENING_HOUR, 0, 0, 0);

  const closingBoundary = new Date(start);
  closingBoundary.setHours(CLOSING_HOUR, 0, 0, 0);

  return start >= openingBoundary && end <= closingBoundary;
}

// Liste des créneaux de départ possibles (toutes les 30 min) pour une date donnée
function buildDaySlots(dateStr, durationMinutes) {
  const slots = [];
  const [year, month, day] = dateStr.split("-").map(Number);

  let cursor = new Date(year, month - 1, day, OPENING_HOUR, 0, 0, 0);
  const closing = new Date(year, month - 1, day, CLOSING_HOUR, 0, 0, 0);

  while (true) {
    const end = new Date(cursor.getTime() + durationMinutes * 60000);
    if (end > closing) break;
    slots.push({ start: new Date(cursor), end });
    cursor = new Date(cursor.getTime() + SLOT_STEP_MINUTES * 60000);
  }

  return slots;
}

function rangesOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

// Retourne true si le coiffeur (ou n'importe quel coiffeur actif si hairdresserId est null)
// est disponible sur le créneau [startAt, endAt)
async function isSlotAvailable({ startAt, endAt, hairdresserId, excludeAppointmentId }) {
  const whereClause = {
    status: "confirmed",
    [Op.and]: [
      { startAt: { [Op.lt]: endAt } },
      { endAt: { [Op.gt]: startAt } },
    ],
  };

  if (excludeAppointmentId) {
    whereClause.id = { [Op.ne]: excludeAppointmentId };
  }

  if (hairdresserId) {
    const conflict = await Appointment.findOne({
      where: { ...whereClause, hairdresserId },
    });
    return !conflict;
  }

  // Aucun coiffeur précisé : le créneau est considéré disponible s'il existe
  // au moins un coiffeur actif sans conflit sur ce créneau (ou aucun coiffeur
  // n'a encore été assigné, dans ce cas on ne peut pas garantir de conflit).
  const activeHairdressers = await Hairdresser.findAll({ where: { active: true } });
  if (activeHairdressers.length === 0) return true;

  const conflictingAppointments = await Appointment.findAll({
    where: {
      ...whereClause,
      hairdresserId: { [Op.ne]: null },
    },
  });
  const busyHairdresserIds = new Set(conflictingAppointments.map((a) => a.hairdresserId));

  return activeHairdressers.some((h) => !busyHairdresserIds.has(h.id));
}

module.exports = {
  OPENING_HOUR,
  CLOSING_HOUR,
  SLOT_STEP_MINUTES,
  CANCELLATION_WINDOW_HOURS,
  isBusinessDay,
  isWithinBusinessHours,
  buildDaySlots,
  rangesOverlap,
  isSlotAvailable,
};
