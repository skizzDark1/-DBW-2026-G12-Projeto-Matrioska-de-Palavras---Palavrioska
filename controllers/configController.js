const configPost = (req, res) => {
    const configuracoes = {
        musicaJogo: !!req.body.musicaJogo,
        corFavoritaAtiva: !!req.body.corFavoritaAtiva,
        corFavorita: req.body.corFavorita || "#f5ec31",
        entradaSalasPrivadas: !!req.body.entradaSalasPrivadas,
        perfilPublico: !!req.body.perfilPublico,
        permitirMultijogador: !!req.body.permitirMultijogador,
        mostrarEstatisticas: !!req.body.mostrarEstatisticas
    };

    // guardar na BD ou sessão

    res.redirect("/configuracoes");
};
const configGet = (req, res) => {
    res.render("configuracoes", {
        loggedIn: "Logout",
        user: req.session.user,
        configuracoes: {
            musicaJogo: true,
            corFavoritaAtiva: true,
            corFavorita: "#f5ec31",
            entradaSalasPrivadas: true,
            perfilPublico: true,
            permitirMultijogador: true,
            mostrarEstatisticas: true
        }
    });
};
module.exports = {configGet, configPost};