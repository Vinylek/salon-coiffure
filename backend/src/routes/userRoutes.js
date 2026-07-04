const express = require("express");
const { listClients } = require("../controllers/userController");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/clients", requireAuth, requireAdmin, listClients);

module.exports = router;
