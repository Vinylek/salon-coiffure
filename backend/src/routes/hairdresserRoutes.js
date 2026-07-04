const express = require("express");
const { body } = require("express-validator");
const {
  listHairdressers,
  createHairdresser,
  deleteHairdresser,
} = require("../controllers/hairdresserController");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", listHairdressers);
router.post(
  "/",
  requireAuth,
  requireAdmin,
  [body("name").trim().notEmpty().withMessage("Le nom du coiffeur est requis.")],
  createHairdresser
);
router.delete("/:id", requireAuth, requireAdmin, deleteHairdresser);

module.exports = router;
