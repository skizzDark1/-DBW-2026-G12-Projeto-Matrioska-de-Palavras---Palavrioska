const { obterSala, encontrarSalaDisponivel,procurarSala } = require("../controllers/salas");
const OffOnGame=(req, res) => {
    const tipo = req.params.tipo;

    if (!["singleplayer", "multiplayer"].includes(tipo)) {
        return res.redirect("/jogar");
    }

    if ("multiplayer".includes(tipo)&&req.session.user) {
        res.render("tipoSala", {
            user: req.session.user,
            loggedIn: "Logout",
            tipo: "multiplayer",
            codigoSala: "",
            jogadorNome: req.session.user.username
        });
    }
    if ("singleplayer".includes(tipo)&&req.session.user) {
        res.render("jogo_competitivo", {
            user: req.session.user,
            loggedIn: "Logout",
            tipo: "singleplayer",
            codigoSala: "",
            jogadorNome: req.session.user.username
        });

    }
};

const encontrarSala = (req, res) => {
    const modo = req.query.modo === "classico" ? "classico" : "competitivo";

    const sala = encontrarSalaDisponivel({
        privacidade: "publica",
        modo
    });

    if (!sala) {
        return res.redirect("/jogar/multiplayer?erro=sem_salas");    }

    res.redirect(`/jogar/multiplayer/sala/${sala.codigo}`);
};
const postCriarSala = async (req, res) => {
    const codigoSala = Math.random().toString(36).substring(2, 8).toUpperCase();
    await obterSala(codigoSala, {
        privacidade: req.body.privacidade,
        modo: req.body.modo,
        maxJogadores: req.body.maxJogadores,
        dificuldade: req.body.dificuldade,
        numeroRondas: req.body.numeroRondas
    });
    res.redirect(`/jogar/multiplayer/sala/${codigoSala}`);
};
const multiplayerMode = (req, res) => {
    if (req.session.user) {
        res.render("tipoSala", {
            user: req.session.user,loggedIn:"Logout"
        });
    }};
const CompetitiveOFF = (req, res) => {
    if (req.session.user) {
        res.render("jogo_competitivo", {
            user: req.session.user,loggedIn:"Logout"
        });
    }};

const CriarSala = (req, res) => {
    if (req.session.user) {
        res.render("criarSala", {
            user: req.session.user,loggedIn:"Logout"
        });
    }};
const getTreinar = (req, res) => {
    if (req.session.user) {
        res.render("treinar", {
            user: req.session.user,loggedIn:"Logout"
        });
    }};
const SalaPrivadaGet = (req, res) => {
    const codigo = req.params.codigo;
    res.render("jogo_competitivo", {
        user: req.session.user,
        loggedIn: "Logout",
        tipo: "multiplayer",
        codigoSala: req.params.codigo.toUpperCase(),
        jogadorNome: req.session.user.username,
        codigo:codigo
    });
}
const SalaPrivadaPost = (req, res) => {
    const codigoSala = (req.body.codigoSala || "").trim().toUpperCase();

    if (!codigoSala) {
        return res.redirect("/jogar/multiplayer/?erro=codigo_vazio");
    }

    const sala = procurarSala(codigoSala);

    if (!sala) {
        return res.redirect("/jogar/multiplayer/?erro=sala_inexistente");
    }

    if (sala.privacidade !== "privada") {
        return res.redirect("/jogar/multiplayer/?erro=sala_invalida");
    }

    // Respeitar a config: utilizador desligou entrada em salas privadas
    if (req.session.user.configuracoes
        && req.session.user.configuracoes.entradaSalasPrivadas === false) {
        return res.redirect("/jogar/multiplayer/?erro=entrada_desativada");
    }

    if (sala.jogadores.length >= sala.maxJogadores) {
        return res.redirect("/jogar/multiplayer/?erro=sala_cheia");
    }

    return res.redirect(`/jogar/multiplayer/sala/${codigoSala}`);

}
module.exports = {SalaPrivadaPost,SalaPrivadaGet,postCriarSala,encontrarSala,getTreinar,CriarSala,multiplayerMode,OffOnGame,CompetitiveOFF};