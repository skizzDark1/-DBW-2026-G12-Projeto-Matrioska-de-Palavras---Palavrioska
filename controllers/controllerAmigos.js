const User = require("../models/Users");

// Paleta para colorir o ícone de cada amigo de forma estável (mesma cor sempre)
const PALETA = ["#A014F6", "#E01E1E", "#E148A8", "#2448D8", "#1AAB54", "#E07A1E", "#7A1ED8", "#1E9EE0"];

function corPorUsername(username) {
    let h = 0;
    for (let i = 0; i < username.length; i++) {
        h = (h * 31 + username.charCodeAt(i)) >>> 0;
    }
    return PALETA[h % PALETA.length];
}

function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const amigosGet = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const pesquisa = (req.query.q || "").trim();

        // Carregar o user com a lista de amigos populada
        const me = await User.findById(userId)
            .populate("amigos", "username avatar")
            .lean();

        if (!me) {
            return res.redirect("/login");
        }

        const amigos = (me.amigos || []).map(a => ({
            id: a._id.toString(),
            nome: a.username,
            username: a.username,
            avatar: a.avatar || "/img/profile_vector.png",
            cor: corPorUsername(a.username)
        }));

        // Set com os IDs já-amigos + o próprio (para excluir da pesquisa)
        const excluir = new Set([userId.toString(), ...amigos.map(a => a.id)]);

        // Pesquisa: só se foi indicada (não mostramos a base de utilizadores toda)
        let resultados = [];
        if (pesquisa) {
            const regex = new RegExp(escapeRegex(pesquisa), "i");
            const encontrados = await User.find({
                username: regex,
                _id: { $nin: Array.from(excluir) },
                // Esconder users que desligaram a opção de multijogador
                $or: [
                    { "configuracoes.permitirMultijogador": { $ne: false } },
                    { "configuracoes.permitirMultijogador": { $exists: false } }
                ]
            })
                .select("username avatar")
                .limit(20)
                .lean();

            resultados = encontrados.map(u => ({
                id: u._id.toString(),
                nome: u.username,
                username: u.username,
                avatar: u.avatar || "/img/profile_vector.png",
                cor: corPorUsername(u.username)
            }));
        }

        res.render("amigos", {
            amigos,
            resultados,
            pesquisa,
            loggedIn: "Logout"
        });
    } catch (err) {
        console.error("Erro em amigosGet:", err);
        res.status(500).send("Erro ao carregar amigos");
    }
};

const amigosAdicionar = async (req, res) => {
    try {
        const meuId = req.session.user.id;
        const alvoId = (req.body.userId || "").trim();

        if (!alvoId || alvoId === meuId.toString()) {
            return res.redirect("/perfil/amigos");
        }

        // Confirmar que o alvo existe
        const alvo = await User.findById(alvoId).select("_id");
        if (!alvo) {
            return res.redirect("/perfil/amigos");
        }

        // $addToSet → idempotente, não duplica se já existe
        await User.updateOne({ _id: meuId }, { $addToSet: { amigos: alvoId } });
        await User.updateOne({ _id: alvoId }, { $addToSet: { amigos: meuId } });

        res.redirect("/perfil/amigos");
    } catch (err) {
        console.error("Erro em amigosAdicionar:", err);
        res.redirect("/perfil/amigos");
    }
};

const amigosRemover = async (req, res) => {
    try {
        const meuId = req.session.user.id;
        const alvoId = (req.body.userId || "").trim();

        if (!alvoId) {
            return res.redirect("/perfil/amigos");
        }

        await User.updateOne({ _id: meuId }, { $pull: { amigos: alvoId } });
        await User.updateOne({ _id: alvoId }, { $pull: { amigos: meuId } });

        res.redirect("/perfil/amigos");
    } catch (err) {
        console.error("Erro em amigosRemover:", err);
        res.redirect("/perfil/amigos");
    }
};

module.exports = { amigosGet, amigosAdicionar, amigosRemover };