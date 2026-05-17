
const express = require("express");
const router = express.Router();

const { configGet, configPost } = require("../controllers/configController");
const { requireAuth } = require("./middleware");

router.get("/configuracoes", requireAuth, configGet);
router.post("/configuracoes", requireAuth, configPost);

module.exports = router;
