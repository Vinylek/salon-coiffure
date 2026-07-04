const express = require("express");
const { body } = require("express-validator");
const {
  listServices,
  createService,
  updateService,
  deleteService,
} = require("../controllers/serviceController");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

const serviceValidation = [
  body("name").trim().notEmpty().withMessage("Le nom du service est requis."),
  body("price").isFloat({ min: 0 }).withMessage("Le prix doit être un nombre positif."),
  body("duration").isIn(["30", "60"]).withMessage("La durée doit être 30 ou 60 minutes."),
];

router.get("/", listServices);
router.post("/", requireAuth, requireAdmin, serviceValidation, createService);
router.put("/:id", requireAuth, requireAdmin, updateService);
router.delete("/:id", requireAuth, requireAdmin, deleteService);

module.exports = router;
