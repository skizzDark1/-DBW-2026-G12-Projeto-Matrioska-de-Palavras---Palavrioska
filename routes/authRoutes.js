const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

router.get("/registar", authController.mostrarRegisto);
router.post("/registar", authController.registar);

module.exports = router;