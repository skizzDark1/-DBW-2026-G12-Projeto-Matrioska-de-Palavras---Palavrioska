const amigosGet = (req, res) => {
    const amigos = [
        { nome: "João", username: "joao", cor: "#A014F6" },
        { nome: "Tiago", username: "tiago", cor: "#E01E1E" },
        { nome: "Ana", username: "ana", cor: "#E148A8" },
        { nome: "Diogo", username: "diogo", cor: "#2448D8" }
    ];

    const pesquisa = (req.query.q || "").trim().toLowerCase();

    const amigosFiltrados = pesquisa
        ? amigos.filter(amigo => amigo.nome.toLowerCase().includes(pesquisa))
        : amigos;

    res.render("amigos", {
        amigos: amigosFiltrados,
        pesquisa,
        loggedIn:"Logout"
    });
};
module.exports = {amigosGet};