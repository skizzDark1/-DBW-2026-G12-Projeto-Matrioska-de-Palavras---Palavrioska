// routes/index.js
// Agregador de rotas — monta todos os routers temáticos.
// Cada ficheiro routes/* exporta um express.Router que cuida de um domínio.

const express = require("express");
const router = express.Router();

const { IndexGet } = require("../controllers/PalavrioskaController");

const authRoutes = require("./auth");
const jogoRoutes = require("./jogo");
const treinarRoutes = require("./treinar");
const perfilRoutes = require("./perfil");
const configRoutes = require("./configuracoes");

// Páginas estáticas iniciais
router.get("/", IndexGet);
router.get("/Palavrioska", IndexGet);

// Routers temáticos
router.use(authRoutes);
router.use(jogoRoutes);
router.use(treinarRoutes);
router.use(perfilRoutes);
router.use(configRoutes);

module.exports = router;
