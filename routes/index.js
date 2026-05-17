const express = require("express");
const router = express.Router();
const { registerPost,registerGet,LoginGet, LoginPost } = require("../controllers/login");
const { IndexGet } = require("../controllers/PalavrioskaController");
const {SalaPrivadaPost,postCriarSala,encontrarSala,getTreinar,CriarSala,OffOnGame} = require("../controllers/gametype");
const { getPerfil, getPerfilDe, postAvatar, getAvatar, uploadAvatarOpcional } = require("../controllers/perfilController");
const { getComoFunciona, apiPalavraTreino, apiVerificarTreino } = require("../controllers/treinar");
const { amigosGet, amigosAdicionar, amigosRemover } = require("../controllers/controllerAmigos");
const { configGet, configPost } = require("../controllers/configController");



function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect("/login");
  }
  next();
}

router.get("/", IndexGet);
router.get("/login", LoginGet);
router.get("/register", registerGet);
router.post("/login", LoginPost);
router.post("/register", uploadAvatarOpcional, registerPost);
router.get("/Palavrioska", IndexGet);

router.get("/jogar", requireAuth, (req, res) => {
  res.render("jogar", {
    user: req.session.user,
    loggedIn: "Logout"
  });
});

router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});
router.get("/jogar/multiplayer/sala/:codigo", requireAuth, (req, res) => {
  const codigo = req.params.codigo;
  res.render("jogo_competitivo", {
    user: req.session.user,
    loggedIn: "Logout",
    tipo: "multiplayer",
    codigoSala: req.params.codigo.toUpperCase(),
    jogadorNome: req.session.user.username,
    codigo:codigo
  });
});
router.get("/configuracoes",requireAuth, configGet);
router.post("/configuracoes",requireAuth, configPost);
router.post("/sala-privada",requireAuth, SalaPrivadaPost);
router.get("/jogar/:tipo", requireAuth, OffOnGame);
router.get("/jogar/multiplayer/encontrar", requireAuth,CriarSala);
router.get("/perfil", requireAuth, getPerfil);
router.post("/perfil/avatar", requireAuth, postAvatar);
router.get("/perfil/avatar/:userId", getAvatar);
router.get("/treinar", requireAuth, getTreinar);
router.get("/api/treinar/palavra", requireAuth, apiPalavraTreino);
router.post("/api/treinar/verificar", requireAuth, apiVerificarTreino);
router.get("/como-funciona", requireAuth, getComoFunciona);
router.post("/criar-sala", requireAuth, postCriarSala);
router.get("/encontrar-sala", requireAuth, encontrarSala);
router.get("/perfil/amigos", requireAuth, amigosGet);
router.post("/perfil/amigos/adicionar", requireAuth, amigosAdicionar);
router.post("/perfil/amigos/remover", requireAuth, amigosRemover);
router.get("/perfil/:username", requireAuth, getPerfilDe);
module.exports = router;