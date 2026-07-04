const express = require("express");
const { body } = require("express-validator");
const {
  getAvailability,
  createAppointment,
  listMyAppointments,
  listAllAppointments,
  cancelAppointment,
} = require("../controllers/appointmentController");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/availability", requireAuth, getAvailability);

router.post(
  "/",
  requireAuth,
  [
    body("serviceId").isInt().withMessage("Le service est requis."),
    body("hairdresserId").optional({ checkFalsy: true }).isInt(),
    body("startAt").isISO8601().withMessage("La date/heure du rendez-vous est invalide."),
  ],
  createAppointment
);

router.get("/me", requireAuth, listMyAppointments);
router.get("/", requireAuth, requireAdmin, listAllAppointments);
router.delete("/:id", requireAuth, cancelAppointment);

module.exports = router;
