// controllers/perfilController.js
const { findByUsername } = require("../models/users");

 const getPerfil = (req, res) => {
    const username = req.session.user?.username || "User1";
    const user = findByUsername(username);
    const lengths = user.wordLengths;
     const labels = ['3 letras', '4 letras', '5 letras', '6+ letras'];
     const values = [
         lengths[3] || 0,
         lengths[4] || 0,
         lengths[5] || 0,
         (lengths[6] || 0) + (lengths[7] || 0)
     ];

    if (!user) {
        return res.status(404).send("Utilizador não encontrado");
    }

    const hours = Math.floor(user.playTimeMinutes / 60);
    const minutes = user.playTimeMinutes % 60;

    res.render("perfil", {
        user: {
            ...user,
            playTimeFormatted: `${hours}h ${minutes}m`
        }
    ,loggedIn:"Logout",wordStats:{labels, values}})
};
 module.exports = {getPerfil};