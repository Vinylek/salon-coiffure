const express = require("express");
const { body } = require("express-validator");
const { register, login, me } = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Le nom est requis."),
    body("email").isEmail().withMessage("Email invalide."),
    body("password").isLength({ min: 6 }).withMessage("Le mot de passe doit contenir au moins 6 caractères."),
    body("phone").optional({ checkFalsy: true }).isString(),
  ],
  register
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Email invalide."),
    body("password").notEmpty().withMessage("Le mot de passe est requis."),
  ],
  login
);

router.get("/me", requireAuth, me);

module.exports = router;
