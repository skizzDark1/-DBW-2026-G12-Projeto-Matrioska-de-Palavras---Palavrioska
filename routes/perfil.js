
const express = require("express");
const router = express.Router();

const {
    getPerfil,
    getPerfilDe,
    postAvatar,
    getAvatar
} = require("../controllers/perfilController");

const {
    amigosGet,
    amigosAdicionar,
    amigosRemover
} = require("../controllers/controllerAmigos");

const { requireAuth } = require("./middleware");

// --- Perfil próprio + avatar -------------------------------------------------
router.get("/perfil", requireAuth, getPerfil);
router.post("/perfil/avatar", requireAuth, postAvatar);
router.get("/perfil/avatar/:userId", getAvatar);

// --- Amigos: declarar ANTES de "/perfil/:username" para não ser apanhado ----
router.get("/perfil/amigos", requireAuth, amigosGet);
router.post("/perfil/amigos/adicionar", requireAuth, amigosAdicionar);
router.post("/perfil/amigos/remover", requireAuth, amigosRemover);

// --- Perfil de outros (rota dinâmica, deve vir por último) -------------------
router.get("/perfil/:username", requireAuth, getPerfilDe);

module.exports = router;
