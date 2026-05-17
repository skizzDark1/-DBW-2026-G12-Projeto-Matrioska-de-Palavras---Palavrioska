// controllers/configController.js
const bcrypt = require("bcrypt");
const User = require("../models/Users");

const DEFAULTS = {
    musicaJogo: true,
    corFavoritaAtiva: false,
    corFavorita: "#f5ec31",
    entradaSalasPrivadas: true,
    perfilPublico: true,
    permitirMultijogador: true,
    mostrarEstatisticas: true
};

function getConfigGet(req, res) {
    User.findById(req.session.user.id).lean()
        .then((user) => {
            const cfg = (user && user.configuracoes) || {};
            res.render("configuracoes", {
                loggedIn: "Logout",
                user: req.session.user,
                configuracoes: { ...DEFAULTS, ...cfg },
                mensagem: req.query.msg || null,
                erro: req.query.erro || null
            });
        })
        .catch((err) => {
            console.error("Erro ao carregar configurações:", err);
            res.status(500).send("Erro ao carregar configurações");
        });
}

// Roteador de ações — o form principal envia campo `acao=...`
const configPost = async (req, res) => {
    const acao = req.body.acao || "guardar";

    try {
        if (acao === "guardar") {
            return await guardarConfig(req, res);
        }
        if (acao === "credenciais") {
            return await alterarCredenciais(req, res);
        }
        if (acao === "eliminar") {
            return await eliminarConta(req, res);
        }
        return res.redirect("/configuracoes");
    } catch (err) {
        console.error(`Erro na ação ${acao}:`, err);
        res.redirect("/configuracoes?erro=erro_geral");
    }
};

async function guardarConfig(req, res) {
    const userId = req.session.user.id;

    const novas = {
        musicaJogo: !!req.body.musicaJogo,
        corFavoritaAtiva: !!req.body.corFavoritaAtiva,
        corFavorita: validarHexCor(req.body.corFavorita) ? req.body.corFavorita : DEFAULTS.corFavorita,
        entradaSalasPrivadas: !!req.body.entradaSalasPrivadas,
        perfilPublico: !!req.body.perfilPublico,
        permitirMultijogador: !!req.body.permitirMultijogador,
        mostrarEstatisticas: !!req.body.mostrarEstatisticas
    };

    await User.findByIdAndUpdate(userId, {
        $set: Object.fromEntries(
            Object.entries(novas).map(([k, v]) => [`configuracoes.${k}`, v])
        )
    });

    // Atualizar a sessão para que outras páginas (jogo, perfil) vejam logo as mudanças
    req.session.user.configuracoes = {
        ...(req.session.user.configuracoes || {}),
        ...novas
    };

    res.redirect("/configuracoes?msg=guardado");
}

async function alterarCredenciais(req, res) {
    const userId = req.session.user.id;
    const { emailAtual, novoEmail, novoUsername, passwordAtual, novaPassword } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.redirect("/login");

    // Para qualquer alteração, exigir password atual
    if (!passwordAtual) {
        return res.redirect("/configuracoes?erro=password_obrigatoria");
    }
    const passwordOk = await bcrypt.compare(passwordAtual, user.passwordHash);
    if (!passwordOk) {
        return res.redirect("/configuracoes?erro=password_errada");
    }

    // Validações para cada alteração pedida
    if (novoEmail && novoEmail.trim()) {
        if (emailAtual && emailAtual.trim().toLowerCase() !== user.email) {
            return res.redirect("/configuracoes?erro=email_atual_errado");
        }
        const emailLimpo = novoEmail.trim().toLowerCase();
        const jaExiste = await User.findOne({ email: emailLimpo, _id: { $ne: userId } });
        if (jaExiste) {
            return res.redirect("/configuracoes?erro=email_em_uso");
        }
        user.email = emailLimpo;
    }

    if (novoUsername && novoUsername.trim()) {
        const usernameLimpo = novoUsername.trim();
        if (usernameLimpo.length < 3) {
            return res.redirect("/configuracoes?erro=username_curto");
        }
        const jaExiste = await User.findOne({ username: usernameLimpo, _id: { $ne: userId } });
        if (jaExiste) {
            return res.redirect("/configuracoes?erro=username_em_uso");
        }
        user.username = usernameLimpo;
    }

    if (novaPassword && novaPassword.trim()) {
        if (novaPassword.length < 4) {
            return res.redirect("/configuracoes?erro=password_curta");
        }
        user.passwordHash = await bcrypt.hash(novaPassword, 10);
    }

    await user.save();

    // Refletir mudanças na sessão para o topbar/perfil atualizarem
    req.session.user.username = user.username;
    req.session.user.email = user.email;

    res.redirect("/configuracoes?msg=credenciais_alteradas");
}

async function eliminarConta(req, res) {
    const userId = req.session.user.id;

    // Remove o user da lista de amigos de qualquer outro
    await User.updateMany(
        { amigos: userId },
        { $pull: { amigos: userId } }
    );

    await User.findByIdAndDelete(userId);

    req.session.destroy(() => {
        res.redirect("/login");
    });
}

function validarHexCor(s) {
    return typeof s === "string" && /^#[0-9a-fA-F]{6}$/.test(s.trim());
}

module.exports = { configGet: getConfigGet, configPost };