

const express = require("express");
const router = express.Router();

const {
    SalaPrivadaPost,
    postCriarSala,
    encontrarSala,
    CriarSala,
    OffOnGame
} = require("../controllers/gametype");

const { requireAuth } = require("./middleware");

// --- Lobby principal ---------------------------------------------------------
router.get("/jogar", requireAuth, (req, res) => {
    res.render("jogar", {
        user: req.session.user,
        loggedIn: "Logout"
    });
});

// --- Escolha de modo (singleplayer / multiplayer) ----------------------------
router.get("/jogar/:tipo", requireAuth, OffOnGame);

// --- Multiplayer: criar / encontrar sala -------------------------------------
router.get("/jogar/multiplayer/encontrar", requireAuth, CriarSala);
router.post("/criar-sala", requireAuth, postCriarSala);
router.get("/encontrar-sala", requireAuth, encontrarSala);

// --- Multiplayer: entrar em sala privada com código --------------------------
router.post("/sala-privada", requireAuth, SalaPrivadaPost);

// --- Sala multiplayer (vista do jogo) ----------------------------------------
router.get("/jogar/multiplayer/sala/:codigo", requireAuth, (req, res) => {
    const codigo = req.params.codigo;
    res.render("jogo_competitivo", {
        user: req.session.user,
        loggedIn: "Logout",
        tipo: "multiplayer",
        codigoSala: codigo.toUpperCase(),
        jogadorNome: req.session.user.username,
        codigo: codigo
    });
});

module.exports = router;
