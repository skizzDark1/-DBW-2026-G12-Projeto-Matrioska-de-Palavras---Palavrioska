const {getTreinar} = require("./gametype");
const getComoFunciona = (req, res) => {
    if (req.session.user) {
        res.render("como-funciona", {
            user: req.session.user,loggedIn:"Logout"
        });
    }};
module.exports = {getComoFunciona};