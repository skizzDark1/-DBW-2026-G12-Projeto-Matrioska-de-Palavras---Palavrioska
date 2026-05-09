const IndexGet = (req, res) => {
    if (req.session.user) {
        res.render("Palavrioska", {
            user: req.session.user || null,loggedIn:"Logout"
        });
    }else{
        res.render("Palavrioska", {
            user: req.session.user || null,loggedIn:"Login"
        });
    }
};
module.exports = {IndexGet};
