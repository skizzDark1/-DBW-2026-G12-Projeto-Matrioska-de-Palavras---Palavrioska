
const express = require("express");
const router = express.Router();

const { getTreinar } = require("../controllers/gametype");
const {
    getComoFunciona,
    apiPalavraTreino,
    apiVerificarTreino
} = require("../controllers/treinar");

const { requireAuth } = require("./middleware");

// --- Página principal --------------------------------------------------------
router.get("/treinar", requireAuth, getTreinar);

// --- API: usada pelo cliente para o treino local (sem socket) ---------------
router.get("/api/treinar/palavra", requireAuth, apiPalavraTreino);
router.post("/api/treinar/verificar", requireAuth, apiVerificarTreino);

// --- Página "Como funciona" --------------------------------------------------
router.get("/como-funciona", requireAuth, getComoFunciona);

module.exports = router;
