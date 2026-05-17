
const express = require("express");
const router = express.Router();

const { registerPost, registerGet, LoginGet, LoginPost } = require("../controllers/login");
const { uploadAvatarOpcional } = require("../controllers/perfilController");

// --- Login -------------------------------------------------------------------
router.get("/login", LoginGet);
router.post("/login", LoginPost);

// --- Registo -----------------------------------------------------------------
router.get("/register", registerGet);
router.post("/register", uploadAvatarOpcional, registerPost);

// --- Logout ------------------------------------------------------------------
router.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/login");
    });
});

module.exports = router;
